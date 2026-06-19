import { NextResponse } from 'next/server';
import { getActiveKbId, getActiveProfile } from '@/lib/owui';
import { getChromaStats, bustChromaStats } from '@/lib/chroma-stats';

export async function GET(req: Request) {
  try {
    const profile = await getActiveProfile();
    const kbId = await getActiveKbId(profile);
    const { searchParams } = new URL(req.url);
    const bust = searchParams.get('bust') === '1';

    const data = bust ? await bustChromaStats(kbId) : await getChromaStats(kbId);
    return NextResponse.json({ ok: true, kbId, chunks: data.chunks, files_count: data.files_count, brands: data.brands });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e), chunks: 0, files_count: 0, brands: {} });
  }
}
