import { NextRequest, NextResponse } from 'next/server';
import { owuiFetch, getActiveKbId, getActiveProfile } from '@/lib/owui';
import { CNC_MODEL } from '@/lib/config';

export async function POST(req: NextRequest) {
  const { question, timeout = 120 } = await req.json();

  if (!question || typeof question !== 'string') {
    return NextResponse.json({ error: 'question required' }, { status: 400 });
  }

  const start = Date.now();

  try {
    const profile = await getActiveProfile();
    const kbId = await getActiveKbId(profile);

    const res = await owuiFetch('/api/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: CNC_MODEL,
        messages: [{ role: 'user', content: question }],
        files: [{ type: 'collection', id: kbId }],
        stream: false,
      }),
      signal: AbortSignal.timeout(timeout * 1000),
    }, profile);

    const elapsed = Math.round((Date.now() - start) / 1000);

    if (!res.ok) {
      return NextResponse.json(
        { error: `OWUI error ${res.status}: ${await res.text()}`, elapsed },
        { status: 502 }
      );
    }

    const data = await res.json();
    const answer = data?.choices?.[0]?.message?.content ?? '(no answer)';

    return NextResponse.json({ answer, elapsed, model: CNC_MODEL });
  } catch (err: unknown) {
    const elapsed = Math.round((Date.now() - start) / 1000);
    if (err instanceof Error && err.name === 'TimeoutError') {
      return NextResponse.json({ error: `Timeout after ${timeout}s`, elapsed }, { status: 504 });
    }
    return NextResponse.json({ error: String(err), elapsed }, { status: 500 });
  }
}
