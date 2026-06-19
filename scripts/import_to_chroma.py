#!/usr/bin/env python3
"""Direct ChromaDB indexing from /tmp/kb_import with Ollama embeddings + brand metadata."""
import chromadb, requests, os, hashlib, uuid, json, time, re

CHROMA_PATH   = '/app/backend/data/vector_db'
KB_ID         = '62accf3a-4dc9-4a89-885a-0bcd909d06c7'
USER_ID       = 'da14e68c-947b-42f5-a8c0-551a5933f29a'
IMPORT_DIR    = '/tmp/kb_import'
OLLAMA_URL    = 'http://host.docker.internal:11434'
EMBED_MODEL   = 'nomic-embed-text'
CHUNK_SIZE    = 1200
CHUNK_OVERLAP = 150
BATCH_SIZE    = 5000

# Folder → brand mapping (top-level folder name under kb_import)
FOLDER_BRANDS = {
    '01_FANUC_BASICS': 'Fanuc', '01_GCODE': 'Fanuc',
    '02_FANUC_GCODE': 'Fanuc', '02_MCODE': 'Fanuc',
    '03_FANUC_MACRO_B': 'Fanuc', '04_SIEMENS_840D': 'Siemens',
    '05_HAAS': 'Haas', '06_YOUR_MACROS': 'Fanuc',
    '07_BEST_PRACTICES': 'Fanuc', '08_TUTORIAL': 'Fanuc',
    '09_FANUC_MANUALS': 'Fanuc', '10_MAZAK': 'Mazak',
    '11_MITSUBISHI': 'Mitsubishi', '12_OKUMA': 'Okuma',
    '13_HEIDENHAIN': 'Heidenhain', '14_DMG_MORI': 'DMG Mori',
    '15_DOOSAN': 'Doosan', '16_OTHER_CNC': 'Other',
    'fanuc_30i_params': 'Fanuc',
    # subfolders under 06_YOUR_MACROS (checked deepest-first, see classify_brand)
    'haas': 'Haas', 'mazak_variaxis': 'Mazak',
    'fanuc_18i': 'Fanuc', 'fanuc_310is': 'Fanuc',
    '11_06_nhx4000': 'Fanuc', '10_06': 'Fanuc',
    '12_6_dh_okk6': 'Other', 'renishaw': 'Other',
    'macros_common': 'Fanuc',
}

BRAND_RE = [
    (re.compile(r'mazak|mazatrol|smooth.?[gx]', re.I), 'Mazak'),
    (re.compile(r'siemens|sinumerik|840d|828d', re.I), 'Siemens'),
    (re.compile(r'haas', re.I), 'Haas'),
    (re.compile(r'heidenhain|itnc|tnc.?[0-9]', re.I), 'Heidenhain'),
    (re.compile(r'mitsubishi|m700|m80[^0]', re.I), 'Mitsubishi'),
    (re.compile(r'okuma|osp', re.I), 'Okuma'),
    (re.compile(r'dmg|mori.seiki', re.I), 'DMG Mori'),
    (re.compile(r'doosan|puma|mynx', re.I), 'Doosan'),
    (re.compile(r'brother|speedio', re.I), 'Brother'),
    (re.compile(r'fanuc|b-6\d{4}|macro.?b|oi-[fdc]|series.?[03]', re.I), 'Fanuc'),
]

def classify_brand(name, folder):
    if folder and folder in FOLDER_BRANDS:
        return FOLDER_BRANDS[folder]
    for pattern, brand in BRAND_RE:
        if pattern.search(name):
            return brand
    return 'Other'

def embed(text, retries=5):
    for attempt in range(retries):
        try:
            r = requests.post(f'{OLLAMA_URL}/api/embeddings',
                              json={'model': EMBED_MODEL, 'prompt': text}, timeout=60)
            r.raise_for_status()
            return r.json()['embedding']
        except Exception as e:
            if attempt == retries - 1:
                raise
            wait = 2 ** attempt
            print(f'  embed retry {attempt+1}/{retries} in {wait}s: {e}', flush=True)
            time.sleep(wait)

def chunk(text):
    parts, start = [], 0
    while start < len(text):
        end = min(start + CHUNK_SIZE, len(text))
        parts.append({'text': text[start:end], 'start': start})
        if end >= len(text): break
        start += CHUNK_SIZE - CHUNK_OVERLAP
    return parts

client = chromadb.PersistentClient(path=CHROMA_PATH)
col    = client.get_or_create_collection(KB_ID)

print('Reading existing index...', flush=True)
total_existing = col.count()
indexed_names  = set()
offset = 0
while offset < total_existing:
    batch = col.get(limit=BATCH_SIZE, offset=offset, include=['metadatas'])
    for m in batch['metadatas']:
        if m.get('name'): indexed_names.add(m['name'])
    offset += BATCH_SIZE
    print(f'  {min(offset, total_existing)}/{total_existing}...', flush=True)
print(f'Already indexed: {len(indexed_names)} unique files ({total_existing} chunks)', flush=True)

total_files = total_chunks = errors = skipped = 0
t0 = time.time()

for root, dirs, files in os.walk(IMPORT_DIR):
    dirs[:] = [d for d in dirs if d != 'images']
    for fname in sorted(files):
        if not fname.lower().endswith(('.md', '.txt', '.nc', '.eia', '.g176', '.m6', '.m58',
                                        '.m610', '.m620', '.m700', '.m701', '.m702', '.m703', '.m704')): continue
        fpath = os.path.join(root, fname)
        rel   = os.path.relpath(fpath, IMPORT_DIR)
        # Brand folder = deepest path component that has a known mapping,
        # else fall back to the top-level folder
        parts = rel.split(os.sep)[:-1]
        top_folder = next((p for p in reversed(parts) if p in FOLDER_BRANDS), parts[0] if parts else '')

        if fname in indexed_names:
            skipped += 1; continue

        try:
            with open(fpath, 'r', encoding='utf-8', errors='replace') as f:
                content = f.read()
            if not content.strip(): skipped += 1; continue

            file_id   = str(uuid.uuid4())
            file_hash = hashlib.sha256(content.encode()).hexdigest()
            brand     = classify_brand(fname, top_folder)
            chunks    = chunk(content)

            ids, docs, metas, embs = [], [], [], []
            for i, c in enumerate(chunks):
                ids.append(f'file-{file_id}-chunk-{i}')
                docs.append(c['text'])
                metas.append({
                    'file_id': file_id, 'name': fname, 'source': fname,
                    'hash': file_hash, 'start_index': c['start'], 'size': len(c['text']),
                    'created_by': USER_ID, 'collection_name': KB_ID,
                    'content_type': 'text/markdown', 'data': '{}',
                    'brand': brand, 'folder': top_folder,
                    'embedding_config': json.dumps({'engine': 'ollama', 'model': EMBED_MODEL}),
                })
                embs.append(embed(c['text']))

            col.add(ids=ids, documents=docs, metadatas=metas, embeddings=embs)
            total_chunks += len(chunks); total_files += 1
            elapsed = time.time() - t0
            rate = total_files / elapsed * 60 if elapsed > 0 else 0
            print(f'[{total_files}] {rel} [{brand}]: {len(chunks)} chunks ({elapsed:.0f}s, ~{rate:.0f}/min)', flush=True)
        except Exception as e:
            errors += 1; print(f'ERR {rel}: {e}', flush=True)

elapsed = time.time() - t0
print(f'\n=== Done {elapsed:.0f}s ({elapsed/60:.1f}min) ===')
print(f'Indexed: {total_files} files, {total_chunks} chunks | Skipped: {skipped} | Errors: {errors}')
print(f'KB total: {col.count()} chunks')
