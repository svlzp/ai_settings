import { NextRequest, NextResponse } from 'next/server';
import { owuiFetch, getActiveKbId, getActiveProfile } from '@/lib/owui';

// POST /api/kb-files/link — add a file to KB then trigger reindex
export async function POST(req: NextRequest) {
  try {
    const { fileId } = await req.json() as { fileId: string };
    if (!fileId) return NextResponse.json({ error: 'fileId required' }, { status: 400 });

    const profile = await getActiveProfile();
    const kbId = await getActiveKbId(profile);

    // Step 1: add file to KB
    const addRes = await owuiFetch(`/api/v1/knowledge/${kbId}/file/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file_id: fileId }),
    }, profile);
    if (!addRes.ok) throw new Error(`Add failed: ${await addRes.text()}`);

    // Step 2: trigger vector indexing
    const updateRes = await owuiFetch(`/api/v1/knowledge/${kbId}/file/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file_id: fileId }),
    }, profile);
    if (!updateRes.ok) throw new Error(`Index failed: ${await updateRes.text()}`);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
