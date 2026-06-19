import { NextRequest, NextResponse } from 'next/server';
import { owuiFetch, getActiveKbId, getActiveProfile } from '@/lib/owui';

async function sha256hex(data: ArrayBuffer): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  if (!file) return NextResponse.json({ error: 'file required' }, { status: 400 });

  const profile = await getActiveProfile();
  const kbId = await getActiveKbId(profile);

  // Check for duplicate by hash against KB files
  const fileBytes = await file.arrayBuffer();
  const fileHash = await sha256hex(fileBytes);

  const kbRes = await owuiFetch(`/api/v1/knowledge/${kbId}`, undefined, profile);
  if (kbRes.ok) {
    const kb = await kbRes.json();
    const existing = (kb.files ?? []) as Array<{ hash?: string; meta?: { name?: string } }>;
    const dupe = existing.find(f => f.hash === fileHash);
    if (dupe) {
      return NextResponse.json({
        error: `Дубликат: файл уже есть в KB как «${dupe.meta?.name ?? 'неизвестно'}»`,
        duplicate: true,
      }, { status: 409 });
    }
  }

  // 1. Upload file
  // process_in_background=false: without it, OWUI extracts text async and returns
  // immediately — the file/add call below can then race ahead of extraction and
  // see empty content, especially on large PDFs.
  const uploadForm = new FormData();
  uploadForm.append('file', new Blob([fileBytes], { type: file.type }), file.name);
  const uploadRes = await owuiFetch('/api/v1/files/?process_in_background=false', { method: 'POST', body: uploadForm }, profile);
  if (!uploadRes.ok) {
    return NextResponse.json({ error: `Upload failed: ${await uploadRes.text()}` }, { status: 502 });
  }
  const { id: fileId } = await uploadRes.json();

  // 2. Add to KB collection
  const addRes = await owuiFetch(`/api/v1/knowledge/${kbId}/file/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ file_id: fileId }),
  }, profile);
  if (!addRes.ok) {
    return NextResponse.json({ error: `Add to KB failed: ${await addRes.text()}`, fileId }, { status: 502 });
  }

  // 3. Trigger ChromaDB indexing
  await owuiFetch(`/api/v1/knowledge/${kbId}/file/update`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ file_id: fileId }),
  }, profile);

  return NextResponse.json({ success: true, fileId, fileName: file.name, size: file.size });
}
