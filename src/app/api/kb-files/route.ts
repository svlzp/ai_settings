import { NextRequest, NextResponse } from 'next/server';
import { owuiFetch, getActiveKbId, getActiveProfile } from '@/lib/owui';
import { parseKbFiles } from '@/lib/kb-classify';

export async function GET(req: NextRequest) {
  try {
    const profile = await getActiveProfile();
    const kbId = await getActiveKbId(profile);
    const showAll = req.nextUrl.searchParams.get('all') === '1';

    if (showAll) {
      // Return ALL files from OWUI with linked-to-KB flag
      const [kbRes, allRes] = await Promise.all([
        owuiFetch(`/api/v1/knowledge/${kbId}`, undefined, profile),
        owuiFetch('/api/v1/files/', undefined, profile),
      ]);

      const kb = kbRes.ok ? await kbRes.json() : { files: [] };
      const kbFileIds = new Set<string>((kb.files ?? []).map((f: { id: string }) => f.id));

      const allData = allRes.ok ? await allRes.json() : { items: [] };
      const allFiles: Record<string, unknown>[] = Array.isArray(allData)
        ? allData
        : (allData.items ?? allData.data ?? []);

      const files = parseKbFiles(allFiles).map(f => ({ ...f, linkedToKb: kbFileIds.has(f.id) }));
      return NextResponse.json({ files, total: files.length, kbLinked: kbFileIds.size, profile });
    }

    // Default: only KB-linked files
    const res = await owuiFetch(`/api/v1/knowledge/${kbId}`, undefined, profile);
    if (!res.ok) throw new Error(`OWUI ${res.status}: ${await res.text()}`);
    const kb = await res.json();
    const files = parseKbFiles(kb.files ?? []);
    return NextResponse.json({ files, total: files.length, profile });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { fileId } = await req.json();
    if (!fileId) return NextResponse.json({ error: 'fileId required' }, { status: 400 });

    const profile = await getActiveProfile();
    const kbId = await getActiveKbId(profile);

    const res = await owuiFetch(`/api/v1/knowledge/${kbId}/file/remove`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file_id: fileId }),
    }, profile);

    if (!res.ok) throw new Error(`Remove failed: ${await res.text()}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
