import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { spawn, exec } from 'child_process';
import { promisify } from 'util';
import { owuiFetch, getActiveKbId, getActiveProfile, getOwuiUserId } from '@/lib/owui';
import { getFolderFiles, getLocalKbPath, FOLDER_META, type LocalFile } from '@/lib/local-kb';
import { getChromaStats } from '@/lib/chroma-stats';

const execAsync = promisify(exec);
const CONTAINER = process.env.OWUI_CONTAINER ?? 'open-webui';

// .md/.txt go straight into ChromaDB ourselves — OWUI's /knowledge/file/add endpoint
// has proven unreliable (fails with 400 even on plain non-empty markdown files).
// PDFs still go through OWUI, since it does its own text extraction that we don't replicate.
function buildImportScript(opts: { kbId: string; userId: string; importDir: string; brand: string; folder: string }): string {
  return `import chromadb, requests, os, hashlib, uuid, json, time

CHROMA_PATH = '/app/backend/data/vector_db'
KB_ID = '${opts.kbId}'
USER_ID = '${opts.userId}'
IMPORT_DIR = '${opts.importDir}'
OLLAMA_URL = 'http://host.docker.internal:11434'
EMBED_MODEL = 'nomic-embed-text'
CHUNK_SIZE = 1200
CHUNK_OVERLAP = 150
BRAND = ${JSON.stringify(opts.brand)}
FOLDER = ${JSON.stringify(opts.folder)}

def embed(text, retries=5):
    for attempt in range(retries):
        try:
            r = requests.post(f'{OLLAMA_URL}/api/embeddings', json={'model': EMBED_MODEL, 'prompt': text}, timeout=60)
            r.raise_for_status()
            return r.json()['embedding']
        except Exception as e:
            if attempt == retries - 1: raise
            time.sleep(2 ** attempt)

def chunk(text):
    parts, start = [], 0
    while start < len(text):
        end = min(start + CHUNK_SIZE, len(text))
        parts.append({'text': text[start:end], 'start': start})
        if end >= len(text): break
        start += CHUNK_SIZE - CHUNK_OVERLAP
    return parts

client = chromadb.PersistentClient(path=CHROMA_PATH)
col = client.get_or_create_collection(KB_ID)

uploaded = errors = skipped = 0
for root, dirs, files in os.walk(IMPORT_DIR):
    dirs[:] = [d for d in dirs if d != 'images']
    for fname in sorted(files):
        if not fname.lower().endswith(('.md', '.txt')): continue
        fpath = os.path.join(root, fname)
        try:
            existing = col.get(where={'name': fname}, limit=1, include=[])
            if existing['ids']:
                skipped += 1
                print(json.dumps({'skip': fname}), flush=True)
                continue
            with open(fpath, 'r', encoding='utf-8', errors='replace') as f:
                content = f.read()
            if not content.strip():
                skipped += 1
                print(json.dumps({'error': fname + ': пустой файл'}), flush=True)
                continue
            file_id = str(uuid.uuid4())
            file_hash = hashlib.sha256(content.encode()).hexdigest()
            chunks = chunk(content)
            ids, docs, metas, embs = [], [], [], []
            for i, c in enumerate(chunks):
                ids.append(f'file-{file_id}-chunk-{i}')
                docs.append(c['text'])
                metas.append({
                    'file_id': file_id, 'name': fname, 'source': fname,
                    'hash': file_hash, 'start_index': c['start'], 'size': len(c['text']),
                    'created_by': USER_ID, 'collection_name': KB_ID,
                    'content_type': 'text/markdown', 'data': '{}',
                    'brand': BRAND, 'folder': FOLDER,
                    'embedding_config': json.dumps({'engine': 'ollama', 'model': EMBED_MODEL}),
                })
                embs.append(embed(c['text']))
            col.add(ids=ids, documents=docs, metadatas=metas, embeddings=embs)
            uploaded += 1
            print(json.dumps({'uploaded': True, 'name': fname}), flush=True)
        except Exception as e:
            errors += 1
            print(json.dumps({'error': fname + ': ' + str(e)}), flush=True)

print(json.dumps({'done': True, 'uploaded': uploaded, 'errors': errors, 'skipped': skipped}), flush=True)
`;
}

async function runImportScript(script: string): Promise<{ uploaded: string[]; errors: string[]; skipped: number }> {
  return new Promise((resolve) => {
    const encoded = Buffer.from(script).toString('base64');
    const child = spawn('docker', ['exec', CONTAINER, 'sh', '-c', `echo '${encoded}' | base64 -d | python3 -u`]);
    const uploaded: string[] = [];
    const errors: string[] = [];
    let skipped = 0;
    let buf = '';

    child.stdout.on('data', (data: Buffer) => {
      buf += data.toString();
      const lines = buf.split('\n');
      buf = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const obj = JSON.parse(line) as { uploaded?: boolean; name?: string; error?: string; skip?: string };
          if (obj.uploaded && obj.name) uploaded.push(obj.name);
          else if (obj.error) errors.push(obj.error);
          else if (obj.skip) skipped++;
        } catch { /* ignore non-JSON / summary lines */ }
      }
    });
    child.on('close', () => resolve({ uploaded, errors, skipped }));
    child.on('error', (e) => { errors.push(String(e)); resolve({ uploaded, errors, skipped }); });
  });
}

export async function POST(req: NextRequest) {
  const { folder, subfolder } = await req.json() as { folder: string; subfolder?: string };

  if (!getLocalKbPath()) {
    return NextResponse.json({ error: 'LOCAL_KB_PATH не задан' }, { status: 503 });
  }
  if (!folder) {
    return NextResponse.json({ error: 'folder required' }, { status: 400 });
  }

  const profile = await getActiveProfile();
  const kbId = await getActiveKbId(profile);
  const brand = FOLDER_META[folder]?.brand ?? 'Other';
  const folderMeta = subfolder ? `${folder}/${subfolder}` : folder;

  const stats = await getChromaStats(kbId);
  const kbFilenames = new Set(stats.files.map(f => f.name.toLowerCase()));

  const localFiles = getFolderFiles(folder, subfolder);
  const toUpload = localFiles.filter(f => !kbFilenames.has(f.name.toLowerCase()));
  const alreadyDone = localFiles.length - toUpload.length;
  const mdFiles = toUpload.filter(f => f.ext === 'md' || f.ext === 'txt');
  const pdfFiles = toUpload.filter(f => f.ext === 'pdf');
  const mdByName = new Map<string, LocalFile>(mdFiles.map(f => [f.name, f]));

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: object) => {
        try { controller.enqueue(encoder.encode(JSON.stringify(obj) + '\n')); } catch {}
      };

      send({ total: toUpload.length, alreadyInKb: alreadyDone, localTotal: localFiles.length });

      let uploaded = 0, errors = 0, skipped = 0;

      if (mdFiles.length > 0) {
        const stagingDir = path.join(os.tmpdir(), `cnc-ai-upload-${crypto.randomUUID()}`);
        const containerDir = `/tmp/cnc-ai-upload-${crypto.randomUUID()}`;
        try {
          for (const f of mdFiles) {
            const destDir = path.join(stagingDir, f.subfolder ?? '');
            fs.mkdirSync(destDir, { recursive: true });
            fs.copyFileSync(f.fullPath, path.join(destDir, f.name));
          }

          await execAsync(`docker cp "${stagingDir}\\." "${CONTAINER}:${containerDir}"`);

          const userId = await getOwuiUserId(profile);
          const script = buildImportScript({ kbId, userId, importDir: containerDir, brand, folder: folderMeta });
          const result = await runImportScript(script);

          for (const name of result.uploaded) {
            uploaded++;
            send({ uploaded, total: toUpload.length, name, subfolder: mdByName.get(name)?.subfolder ?? null });
          }
          for (const err of result.errors) {
            errors++;
            send({ error: err });
          }
          skipped += result.skipped;
        } catch (e) {
          errors += mdFiles.length;
          send({ error: `Прямой импорт не удался: ${String(e)}` });
        } finally {
          fs.rmSync(stagingDir, { recursive: true, force: true });
          execAsync(`docker exec ${CONTAINER} rm -rf ${containerDir}`).catch(() => {});
        }
      }

      // PDFs: OWUI does its own text extraction, so this still goes through its API.
      // Scanned PDFs without a text layer will fail here (400, "content is empty") —
      // that's a content problem, not something this route can fix.
      for (const f of pdfFiles) {
        try {
          const fileBytes = fs.readFileSync(f.fullPath);
          const formData = new FormData();
          formData.append('file', new Blob([fileBytes], { type: 'application/pdf' }), f.name);

          // process_in_background=false: without it, OWUI extracts text async and
          // returns immediately — the very next file/add call below can then race
          // ahead of extraction and see empty content, especially on large PDFs.
          const uploadRes = await owuiFetch('/api/v1/files/?process_in_background=false', { method: 'POST', body: formData }, profile);
          if (!uploadRes.ok) {
            errors++;
            send({ error: `Загрузка ${f.name}: ${uploadRes.status} ${await uploadRes.text()}` });
            continue;
          }
          const { id: fileId } = await uploadRes.json() as { id: string };

          const addRes = await owuiFetch(`/api/v1/knowledge/${kbId}/file/add`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ file_id: fileId }),
          }, profile);

          if (addRes.ok) {
            await owuiFetch(`/api/v1/knowledge/${kbId}/file/update`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ file_id: fileId }),
            }, profile);
            uploaded++;
            send({ uploaded, total: toUpload.length, name: f.name, subfolder: f.subfolder });
          } else {
            errors++;
            send({ error: `KB add ${f.name}: ${addRes.status} (PDF без текстового слоя? нужен OCR)` });
          }
        } catch (e) {
          errors++;
          send({ error: `${f.name}: ${String(e)}` });
        }
      }

      send({ done: true, uploaded, errors, skipped: alreadyDone + skipped });
      controller.close();
    },
  });

  return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson' } });
}
