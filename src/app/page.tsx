import DashboardView from '@/components/DashboardView';
import { owuiFetch, getActiveKbId, getActiveProfile } from '@/lib/owui';
import { getLocalStructure, getLocalKbPath } from '@/lib/local-kb';
import { PROFILES, CNC_MODEL } from '@/lib/config';
import { getChromaStats as getChromaStatsShared } from '@/lib/chroma-stats';

export const dynamic = 'force-dynamic';

async function getChromaStats(kbId: string): Promise<{ chunks: number; files: number }> {
  const s = await getChromaStatsShared(kbId);
  return { chunks: s.chunks, files: s.files_count };
}

async function getDashboardData() {
  try {
    const profile = await getActiveProfile();
    const kbId = await getActiveKbId(profile);
    const profileCfg = PROFILES[profile];

    // Local KB structure (filesystem, cached 1 min)
    const local = getLocalStructure();

    // Group local docs by brand
    const brandCount: Record<string, number> = {};
    for (const f of local.folders) {
      const count = f.mdCount + f.pdfCount;
      if (count > 0) brandCount[f.brand] = (brandCount[f.brand] ?? 0) + count;
    }
    const sections = Object.entries(brandCount)
      .map(([name, count]) => ({ name, count, label: name }))
      .sort((a, b) => b.count - a.count);

    // Parallel: ChromaDB stats + system prompt
    const [chromaResult, modelRes] = await Promise.allSettled([
      getChromaStats(kbId),
      owuiFetch(`/api/v1/models/model?id=${encodeURIComponent(CNC_MODEL)}`, undefined, profile),
    ]);

    const chroma = chromaResult.status === 'fulfilled' ? chromaResult.value : { chunks: 0, files: 0 };

    let systemPrompt = '';
    if (modelRes.status === 'fulfilled' && modelRes.value.ok) {
      const m = await modelRes.value.json() as { params?: { system?: string } };
      systemPrompt = m?.params?.system ?? '';
    }

    return {
      localTotal: local.total,
      localKbPath: getLocalKbPath(),
      sections,
      chromaChunks: chroma.chunks,
      chromaFiles: chroma.files,
      systemPrompt,
      profile,
      owuiBase: profileCfg.base,
      kbId,
      error: '',
    };
  } catch (e) {
    return {
      localTotal: 0,
      localKbPath: getLocalKbPath(),
      sections: [],
      chromaChunks: 0,
      chromaFiles: 0,
      systemPrompt: '',
      profile: 'local' as const,
      owuiBase: '',
      kbId: '',
      error: String(e),
    };
  }
}

export default async function DashboardPage() {
  const data = await getDashboardData();
  return <DashboardView {...data} />;
}
