import { NextRequest, NextResponse } from 'next/server';
import { owuiFetch, getActiveProfile } from '@/lib/owui';
import { CNC_MODEL, CNC_VISION_MODEL } from '@/lib/config';

const MODEL_IDS = [CNC_MODEL, CNC_VISION_MODEL];

interface ModelRecord {
  id: string;
  base_model_id?: string;
  name?: string;
  params?: { system?: string; num_ctx?: number };
  meta?: Record<string, unknown>;
  access_grants?: unknown[];
  is_active?: boolean;
}

async function getModelRecord(modelId: string, profile: Awaited<ReturnType<typeof getActiveProfile>>): Promise<ModelRecord | null> {
  const res = await owuiFetch(`/api/v1/models/model?id=${encodeURIComponent(modelId)}`, undefined, profile);
  if (!res.ok) return null;
  return res.json() as Promise<ModelRecord>;
}

export async function GET() {
  try {
    const profile = await getActiveProfile();

    const results = await Promise.all(MODEL_IDS.map(async id => {
      const m = await getModelRecord(id, profile);
      return [id, {
        system: m?.params?.system ?? '',
        description: (m?.meta?.description as string) ?? '',
        found: !!m,
      }];
    }));

    const prompts = Object.fromEntries(results);
    return NextResponse.json({ prompts, profile });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { modelId, system } = await req.json() as { modelId: string; system: string };

    if (!modelId || !MODEL_IDS.includes(modelId)) {
      return NextResponse.json({ error: 'Invalid modelId' }, { status: 400 });
    }

    const profile = await getActiveProfile();
    const model = await getModelRecord(modelId, profile);
    if (!model) {
      return NextResponse.json({ error: `Model ${modelId} not found` }, { status: 404 });
    }

    const res = await owuiFetch(
      `/api/v1/models/model/update?id=${encodeURIComponent(modelId)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: modelId,
          base_model_id: model.base_model_id ?? '',
          name: model.name ?? modelId,
          meta: model.meta ?? {},
          params: {
            ...(model.params ?? {}),
            system,
          },
        }),
      },
      profile,
    );

    if (!res.ok) throw new Error(`Update failed ${res.status}: ${await res.text()}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
