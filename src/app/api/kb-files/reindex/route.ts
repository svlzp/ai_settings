import { NextRequest, NextResponse } from 'next/server';
import { owuiFetch, getActiveKbId, getActiveProfile } from '@/lib/owui';

export async function POST(req: NextRequest) {
  try {
    const { fileId } = await req.json();
    if (!fileId) return NextResponse.json({ error: 'fileId required' }, { status: 400 });

    const profile = await getActiveProfile();
    const kbId = await getActiveKbId(profile);

    const res = await owuiFetch(`/api/v1/knowledge/${kbId}/file/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file_id: fileId }),
    }, profile);

    if (!res.ok) throw new Error(`Reindex failed: ${await res.text()}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
