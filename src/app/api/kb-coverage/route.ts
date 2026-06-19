import { NextResponse } from 'next/server';
import { getActiveKbId, getActiveProfile } from '@/lib/owui';
import { classifyBrand, classifyDocTypes, type Brand } from '@/lib/kb-classify';
import { FOLDER_META, getLocalStructure, getFolderFiles } from '@/lib/local-kb';
import { getChromaStats, bustChromaStats } from '@/lib/chroma-stats';

const CACHE_TTL = 5 * 60_000;

type CoverageCache = { profile: string; rows: CoverageRow[]; missingBrands: string[]; totalFiles: number; highCount: number; mediumCount: number };
let _cache: { data: CoverageCache; ts: number } | null = null;

const BRANDS: Brand[] = ['Fanuc', 'Mazak', 'Siemens', 'Haas', 'Heidenhain', 'Mitsubishi', 'Okuma', 'DMG Mori', 'Doosan', 'Brother'];

export interface CoverageRow {
  brand: Brand;
  docs: number;
  alarms: 'ok' | 'partial' | 'missing';
  params: 'ok' | 'partial' | 'missing';
  prog: 'ok' | 'partial' | 'missing';
  maint: 'ok' | 'partial' | 'missing';
  manual: 'ok' | 'partial' | 'missing';
  priority: 'high' | 'medium' | 'low';
}

function coverageLevel(count: number): 'ok' | 'partial' | 'missing' {
  if (count >= 3) return 'ok';
  if (count >= 1) return 'partial';
  return 'missing';
}

function priorityFor(row: Omit<CoverageRow, 'brand' | 'docs' | 'priority'>): 'high' | 'medium' | 'low' {
  const missing = Object.values(row).filter(v => v === 'missing').length;
  if (missing >= 3) return 'high';
  if (missing >= 1) return 'medium';
  return 'low';
}

let _localBrandMap: Map<string, string> | null = null;
function getLocalBrandMap(): Map<string, string> {
  if (_localBrandMap) return _localBrandMap;
  const map = new Map<string, string>();
  try {
    const { folders } = getLocalStructure();
    for (const folder of folders) {
      const meta = FOLDER_META[folder.name];
      if (!meta) continue;
      for (const file of getFolderFiles(folder.name)) {
        if (!map.has(file.name)) map.set(file.name, meta.brand);
      }
    }
  } catch {}
  _localBrandMap = map;
  return map;
}

function resolveBrand(name: string, metaBrand: string, metaFolder: string, localMap: Map<string, string>): Brand {
  if (metaBrand) return metaBrand as Brand;
  if (metaFolder && FOLDER_META[metaFolder]) return FOLDER_META[metaFolder].brand as Brand;
  const local = localMap.get(name);
  if (local) return local as Brand;
  return classifyBrand(name);
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const bust = searchParams.get('bust') === '1';

  if (!bust && _cache && Date.now() - _cache.ts < CACHE_TTL) {
    return NextResponse.json({ ..._cache.data, updatedAt: _cache.ts });
  }

  try {
    const profile = await getActiveProfile();
    const kbId = await getActiveKbId(profile);

    const stats = bust ? await bustChromaStats(kbId) : await getChromaStats(kbId);

    // Build coverage matrix: brand → docType → count
    const matrix: Record<string, Record<string, number>> = {};
    const brandDocCount: Record<string, number> = {};
    const localMap = getLocalBrandMap();

    for (const f of stats.files) {
      const brand = resolveBrand(f.name, f.brand, f.folder, localMap);
      if ((brand as string) === 'Other' || (brand as string) === 'General' || (brand as string) === 'Custom') continue;

      brandDocCount[brand] = (brandDocCount[brand] ?? 0) + 1;
      if (!matrix[brand]) matrix[brand] = {};

      const docTypes = classifyDocTypes(f.name);
      for (const dt of docTypes) {
        if (dt === 'other') continue;
        matrix[brand][dt] = (matrix[brand][dt] ?? 0) + 1;
      }
    }

    const rows: CoverageRow[] = BRANDS
      .filter(b => brandDocCount[b] || matrix[b])
      .map(b => {
        const m = matrix[b] ?? {};
        const cells = {
          alarms: coverageLevel(m['alarms'] ?? 0),
          params: coverageLevel(m['params'] ?? 0),
          prog:   coverageLevel(m['prog']   ?? 0),
          maint:  coverageLevel(m['maint']  ?? 0),
          manual: coverageLevel(m['manual'] ?? 0),
        };
        return { brand: b, docs: brandDocCount[b] ?? 0, ...cells, priority: priorityFor(cells) } as CoverageRow;
      })
      .sort((a, b) => {
        const order = { high: 0, medium: 1, low: 2 };
        return order[a.priority] - order[b.priority];
      });

    const missingBrands = BRANDS.filter(b => !brandDocCount[b] && !matrix[b]);

    const cacheData: CoverageCache = {
      rows,
      missingBrands,
      totalFiles: stats.files_count,
      highCount: rows.filter(r => r.priority === 'high').length,
      mediumCount: rows.filter(r => r.priority === 'medium').length,
      profile,
    };
    _cache = { data: cacheData, ts: Date.now() };

    return NextResponse.json({ ...cacheData, updatedAt: _cache.ts });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
