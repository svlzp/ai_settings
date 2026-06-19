import { NextRequest, NextResponse } from 'next/server';
import { getLocalStructure, getFolderFiles, getLocalKbPath } from '@/lib/local-kb';
import { getActiveKbId, getActiveProfile } from '@/lib/owui';
import { getChromaStats } from '@/lib/chroma-stats';

export async function GET(req: NextRequest) {
  const folder = req.nextUrl.searchParams.get('folder') ?? '';
  const subfolder = req.nextUrl.searchParams.get('subfolder') ?? undefined;

  if (!getLocalKbPath()) {
    return NextResponse.json({ error: 'LOCAL_KB_PATH не задан в .env.local' }, { status: 503 });
  }

  if (folder) {
    const files = getFolderFiles(folder, subfolder);
    return NextResponse.json({ files, total: files.length });
  }

  const { folders, total } = getLocalStructure();

  // chroma.brands is a global aggregate, not per-folder — useless once multiple
  // local folders share a brand, or legacy chunks were indexed with no brand tag
  // at all. Cross-reference by actual filename instead, same as the upload dedup.
  let indexedNames = new Set<string>();
  try {
    const profile = await getActiveProfile();
    const kbId = await getActiveKbId(profile);
    const stats = await getChromaStats(kbId);
    indexedNames = new Set(stats.files.map(f => f.name.toLowerCase()));
  } catch { /* leave empty — folders just show 0 indexed */ }

  const foldersWithChroma = folders.map(f => ({
    ...f,
    inChromaCount: getFolderFiles(f.name).filter(file => indexedNames.has(file.name.toLowerCase())).length,
  }));

  return NextResponse.json({ folders: foldersWithChroma, total });
}
