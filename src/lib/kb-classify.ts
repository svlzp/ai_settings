export type Brand =
  | 'Fanuc' | 'Mazak' | 'Siemens' | 'Haas' | 'Heidenhain'
  | 'Mitsubishi' | 'Okuma' | 'DMG Mori' | 'Doosan' | 'Brother' | 'Other';

export type DocType = 'alarms' | 'params' | 'prog' | 'maint' | 'manual' | 'other';

const BRAND_PATTERNS: [RegExp, Brand][] = [
  [/mazak|mazatrol|smooth[- ]?[gx]/i, 'Mazak'],
  [/siemens|sinumerik|840d|828d|808d/i, 'Siemens'],
  [/haas/i, 'Haas'],
  [/heidenhain|itnc|tnc[ _]?[0-9]/i, 'Heidenhain'],
  [/mitsubishi|m700|m800|m80[^0]|melfa/i, 'Mitsubishi'],
  [/okuma|osp/i, 'Okuma'],
  [/dmg|mori.seiki|dmg-mori/i, 'DMG Mori'],
  [/doosan|puma|mynx/i, 'Doosan'],
  [/brother|tc-s|speedio/i, 'Brother'],
  [/fanuc|b-6[0-9]{4}|macro.?b|oi-[fdc]|series.?0|series.?3[012]/i, 'Fanuc'],
];

const DOCTYPE_PATTERNS: [RegExp, DocType][] = [
  [/alarm|error|fault|ps[ _]?0|warning|sp[ _]?alarm|авари|ошибк|сигнализац/i, 'alarms'],
  [/param|parameter|параметр/i, 'params'],
  [/program|gcode|g-code|macro|cycle|canned|programming|программ|макрос|цикл/i, 'prog'],
  [/mainten|service|maint|overhaul|обслуж|ремонт/i, 'maint'],
  [/operator|manual|guide|handbook|эксплуатац|руководств|инструкци|оператор/i, 'manual'],
];

export function classifyBrand(filename: string): Brand {
  for (const [re, brand] of BRAND_PATTERNS) {
    if (re.test(filename)) return brand;
  }
  return 'Other';
}

export function classifyDocTypes(filename: string): DocType[] {
  const types = DOCTYPE_PATTERNS
    .filter(([re]) => re.test(filename))
    .map(([, t]) => t);
  return types.length ? types : ['other'];
}

export interface KbFile {
  id: string;
  name: string;
  size: number;
  hash: string | null;
  brand: Brand;
  docTypes: DocType[];
  createdAt: number;
}

export function parseKbFiles(rawFiles: Record<string, unknown>[]): KbFile[] {
  return rawFiles.map((f) => {
    const meta = (f.meta ?? {}) as Record<string, unknown>;
    const name = (meta.name as string) ?? (f.filename as string) ?? '';
    return {
      id: f.id as string,
      name,
      size: (meta.size as number) ?? 0,
      hash: (f.hash as string | null) ?? null,
      brand: classifyBrand(name),
      docTypes: classifyDocTypes(name),
      createdAt: (f.created_at as number) ?? 0,
    };
  });
}
