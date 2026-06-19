import { NextResponse } from 'next/server';
import { owuiFetch, getActiveKbId, getActiveProfile } from '@/lib/owui';

// POST /api/kb-files/link-all
// Fetches all OWUI files, compares with KB, links missing ones
export async function POST() {
  const profile = await getActiveProfile();
  const kbId = await getActiveKbId(profile);

  // Get KB files (lightweight — no content)
  const kbRes = await owuiFetch(`/api/v1/knowledge/${kbId}`, undefined, profile);
  if (!kbRes.ok) return NextResponse.json({ error: `KB fetch failed: ${kbRes.status}` }, { status: 502 });
  const kb = await kbRes.json();
  const kbFileIds = new Set<string>((kb.files ?? []).map((f: { id: string }) => f.id));

  // Stream-safe: use ReadableStream to process link-all without timeout
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: object) => {
        controller.enqueue(encoder.encode(JSON.stringify(obj) + '\n'));
      };

      try {
        // Fetch all files — this may be large but we need IDs only
        const allRes = await owuiFetch('/api/v1/files/', undefined, profile);
        if (!allRes.ok) {
          send({ error: `Files fetch failed: ${allRes.status}` });
          controller.close();
          return;
        }

        const allData = await allRes.json();
        const allFiles: Array<{ id: string; filename?: string }> = Array.isArray(allData)
          ? allData
          : (allData.items ?? allData.data ?? []);

        const toLink = allFiles.filter(f => !kbFileIds.has(f.id));
        send({ total: toLink.length, alreadyLinked: kbFileIds.size });

        let linked = 0;
        let errors = 0;
        for (const f of toLink) {
          try {
            const addRes = await owuiFetch(`/api/v1/knowledge/${kbId}/file/add`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ file_id: f.id }),
            }, profile);

            if (addRes.ok) {
              await owuiFetch(`/api/v1/knowledge/${kbId}/file/update`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ file_id: f.id }),
              }, profile);
              linked++;
              send({ linked, total: toLink.length, name: f.filename });
            } else {
              errors++;
              send({ error: `Skip ${f.filename}: ${addRes.status}` });
            }
          } catch (e) {
            errors++;
            send({ error: `${f.filename}: ${String(e)}` });
          }
        }

        send({ done: true, linked, errors });
      } catch (e) {
        send({ error: String(e) });
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson',
      'Transfer-Encoding': 'chunked',
    },
  });
}
