import { NextResponse } from 'next/server';
import { owuiFetch, getActiveKbId, getActiveProfile } from '@/lib/owui';
import { PROFILES } from '@/lib/config';
import { classifyBrand } from '@/lib/kb-classify';

export async function GET() {
  try {
    const profile = await getActiveProfile();
    const kbId = await getActiveKbId(profile);
    const res = await owuiFetch(`/api/v1/knowledge/${kbId}`, undefined, profile);
    if (!res.ok) throw new Error(`OWUI ${res.status}`);

    const kb = await res.json();
    const files: Array<{ meta?: { name?: string } }> = kb.files ?? [];

    const brandCount: Record<string, number> = {};
    for (const f of files) {
      const name = f.meta?.name ?? '';
      const brand = classifyBrand(name);
      brandCount[brand] = (brandCount[brand] ?? 0) + 1;
    }

    const sections = Object.entries(brandCount)
      .map(([name, count]) => ({ name, count, label: name }))
      .sort((a, b) => b.count - a.count);

    return NextResponse.json({
      total: files.length,
      sections,
      profile,
      owuiBase: PROFILES[profile].base,
    });
  } catch (err) {
    return NextResponse.json({ error: String(err), sections: [], total: 0 }, { status: 500 });
  }
}
