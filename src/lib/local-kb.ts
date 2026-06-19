import fs from 'fs';
import path from 'path';

export function getLocalKbPath(): string {
  return process.env.LOCAL_KB_PATH ?? '';
}

export const FOLDER_META: Record<string, { brand: string; label: string }> = {
  '01_FANUC_BASICS':    { brand: 'Fanuc',      label: 'Fanuc — Основы' },
  '01_GCODE':           { brand: 'General',    label: 'G-Code Справочник' },
  '02_FANUC_GCODE':     { brand: 'Fanuc',      label: 'Fanuc G-Code' },
  '02_MCODE':           { brand: 'General',    label: 'M-Code Справочник' },
  '03_FANUC_MACRO_B':   { brand: 'Fanuc',      label: 'Fanuc Macro B' },
  '04_SIEMENS_840D':    { brand: 'Siemens',    label: 'Siemens 840D sl' },
  '05_HAAS':            { brand: 'Haas',       label: 'Haas (NGC/VF/ST)' },
  '06_YOUR_MACROS':     { brand: 'Custom',     label: 'Пользов. макросы' },
  '07_BEST_PRACTICES':  { brand: 'General',    label: 'Лучшие практики' },
  '08_TUTORIAL':        { brand: 'General',    label: 'Обучение' },
  '09_FANUC_MANUALS':   { brand: 'Fanuc',      label: 'Fanuc — Мануалы' },
  '10_MAZAK':           { brand: 'Mazak',      label: 'Mazak / Mazatrol' },
  '11_MITSUBISHI':      { brand: 'Mitsubishi', label: 'Mitsubishi M700/M80' },
  '12_OKUMA':           { brand: 'Okuma',      label: 'Okuma OSP' },
  '13_HEIDENHAIN':      { brand: 'Heidenhain', label: 'Heidenhain TNC' },
  '14_DMG_MORI':        { brand: 'DMG Mori',   label: 'DMG Mori' },
  '15_DOOSAN':          { brand: 'Doosan',     label: 'Doosan' },
  '16_OTHER_CNC':       { brand: 'Other',      label: 'Прочие системы ЧПУ' },
};

export interface LocalFolder {
  name: string;
  label: string;
  brand: string;
  mdCount: number;
  pdfCount: number;
  subfolders: { name: string; mdCount: number; pdfCount: number }[];
}

export interface LocalFile {
  name: string;
  size: number;
  ext: string;
  subfolder: string | null;
  fullPath: string;
}

function countDocs(dir: string): { md: number; pdf: number } {
  let md = 0, pdf = 0;
  try {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (e.name === 'images') continue;
        const sub = countDocs(path.join(dir, e.name));
        md += sub.md; pdf += sub.pdf;
      } else if (e.isFile()) {
        const n = e.name.toLowerCase();
        if (n.endsWith('.md')) md++;
        else if (n.endsWith('.pdf')) pdf++;
      }
    }
  } catch {}
  return { md, pdf };
}

let _cache: { data: { folders: LocalFolder[]; total: number }; ts: number } | null = null;

export function getLocalStructure(): { folders: LocalFolder[]; total: number } {
  if (_cache && Date.now() - _cache.ts < 60_000) return _cache.data;

  const kbPath = getLocalKbPath();
  if (!kbPath) return { folders: [], total: 0 };

  let total = 0;
  const folders: LocalFolder[] = [];

  try {
    const dirs = fs.readdirSync(kbPath, { withFileTypes: true })
      .filter(e => e.isDirectory())
      .map(e => e.name)
      .sort();

    for (const name of dirs) {
      const meta = FOLDER_META[name] ?? { brand: 'Other', label: name };
      const folderPath = path.join(kbPath, name);
      const counts = countDocs(folderPath);
      total += counts.md + counts.pdf;

      const subfolders: { name: string; mdCount: number; pdfCount: number }[] = [];
      try {
        for (const e of fs.readdirSync(folderPath, { withFileTypes: true })) {
          if (e.isDirectory() && e.name !== 'images') {
            const sub = countDocs(path.join(folderPath, e.name));
            if (sub.md + sub.pdf > 0) {
              subfolders.push({ name: e.name, mdCount: sub.md, pdfCount: sub.pdf });
            }
          }
        }
      } catch {}

      folders.push({ name, label: meta.label, brand: meta.brand, mdCount: counts.md, pdfCount: counts.pdf, subfolders });
    }
  } catch {}

  _cache = { data: { folders, total }, ts: Date.now() };
  return _cache.data;
}

export function getFolderFiles(folderName: string, subfolder?: string): LocalFile[] {
  const kbPath = getLocalKbPath();
  if (!kbPath) return [];

  const basePath = subfolder
    ? path.join(kbPath, folderName, subfolder)
    : path.join(kbPath, folderName);

  const files: LocalFile[] = [];

  function scan(dir: string, rel: string) {
    try {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, e.name);
        if (e.isDirectory()) {
          if (e.name === 'images') continue;
          scan(fullPath, rel ? `${rel}/${e.name}` : e.name);
        } else if (e.isFile()) {
          const ext = path.extname(e.name).slice(1).toLowerCase();
          if (ext === 'md' || ext === 'pdf') {
            try {
              const stat = fs.statSync(fullPath);
              files.push({ name: e.name, size: stat.size, ext, subfolder: rel || null, fullPath });
            } catch {}
          }
        }
      }
    } catch {}
  }

  scan(basePath, '');
  return files.sort((a, b) => (a.subfolder ?? '').localeCompare(b.subfolder ?? '') || a.name.localeCompare(b.name));
}
