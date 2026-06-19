import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import os from 'os';
import path from 'path';

const execAsync = promisify(exec);
const CONTAINER = process.env.OWUI_CONTAINER ?? 'open-webui';
const STALE_MS = 5 * 60_000;
const CACHE_FILE = path.join(os.tmpdir(), 'cnc-ai-chroma-stats.json');

export interface ChromaFileInfo {
  name: string;
  brand: string;
  folder: string;
}

export interface ChromaStats {
  chunks: number;
  files_count: number;
  brands: Record<string, number>;
  files: ChromaFileInfo[];
}

interface CacheEntry { kbId: string; data: ChromaStats; ts: number }

function loadDiskCache(): CacheEntry | null {
  try {
    const entry = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')) as CacheEntry;
    if (!Array.isArray(entry?.data?.files)) return null; // stale schema from an older build
    return entry;
  } catch {
    return null;
  }
}

function saveDiskCache(entry: CacheEntry) {
  try { fs.writeFileSync(CACHE_FILE, JSON.stringify(entry)); } catch {}
}

let _mem: CacheEntry | null = loadDiskCache();
let _refreshing = false;

// Counting unique files requires walking every chunk's metadata. ChromaDB's
// SQLite-backed get() re-scans from the start on every offset page, so this
// scan is O(n^2) in collection size — at ~600k chunks it takes minutes, not
// seconds. Never await this directly from a page render; see getChromaStats.
async function scanChroma(kbId: string): Promise<ChromaStats> {
  const py = `import chromadb,json
BATCH=5000
c=chromadb.PersistentClient(path='/app/backend/data/vector_db')
col=c.get_collection('${kbId}')
t=col.count()
files={}
offset=0
while offset<t:
    batch=col.get(limit=BATCH,offset=offset,include=['metadatas'])
    for m in batch['metadatas']:
        fid=m.get('file_id','?')
        if fid not in files:
            files[fid]={'name':m.get('name','?'),'brand':m.get('brand',''),'folder':m.get('folder','')}
    offset+=BATCH
brands={}
for f in files.values():
    b=f['brand'] or 'Other'
    brands[b]=brands.get(b,0)+1
print(json.dumps({'chunks':t,'files_count':len(files),'brands':brands,'files':list(files.values())}))`;
  const encoded = Buffer.from(py).toString('base64');
  const { stdout } = await execAsync(
    `docker exec ${CONTAINER} sh -c "echo '${encoded}' | base64 -d | python3"`,
    { timeout: 600_000, maxBuffer: 1024 * 1024 * 256 }
  );
  return JSON.parse(stdout.trim()) as ChromaStats;
}

function refreshInBackground(kbId: string) {
  if (_refreshing) return;
  _refreshing = true;
  scanChroma(kbId)
    .then((data) => { _mem = { kbId, data, ts: Date.now() }; saveDiskCache(_mem); })
    .catch(() => {})
    .finally(() => { _refreshing = false; });
}

/**
 * Returns the last known stats instantly (disk-cached, survives restarts).
 * If the cache is stale, kicks off a background rescan and serves the stale
 * value in the meantime. Only blocks on a real scan when no cache exists at
 * all yet for this kbId (e.g. very first request after a fresh deploy).
 */
export async function getChromaStats(kbId: string): Promise<ChromaStats> {
  if (_mem && _mem.kbId === kbId) {
    if (Date.now() - _mem.ts >= STALE_MS) refreshInBackground(kbId);
    return _mem.data;
  }
  const data = await scanChroma(kbId);
  _mem = { kbId, data, ts: Date.now() };
  saveDiskCache(_mem);
  return data;
}

/** Forces a fresh blocking scan (explicit user-triggered refresh) and updates the cache. */
export async function bustChromaStats(kbId: string): Promise<ChromaStats> {
  const data = await scanChroma(kbId);
  _mem = { kbId, data, ts: Date.now() };
  saveDiskCache(_mem);
  return data;
}
