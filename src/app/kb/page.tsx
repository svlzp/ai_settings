'use client';

import { useState, useEffect, type MouseEvent } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import Banner from '@/components/ui/Banner';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import ProgressBar from '@/components/ui/ProgressBar';
import StatusDot from '@/components/ui/StatusDot';
import LogConsole from '@/components/ui/LogConsole';
import LoadingState from '@/components/ui/LoadingState';
import ResponsiveTable, { type ResponsiveTableColumn } from '@/components/ui/ResponsiveTable';

interface LocalFolder {
  name: string;
  label: string;
  brand: string;
  mdCount: number;
  pdfCount: number;
  inChromaCount: number;
  subfolders: { name: string; mdCount: number; pdfCount: number }[];
}

const BRAND_COLOR: Record<string, string> = {
  Fanuc: 'text-yellow-400', Mazak: 'text-cyan-400', Siemens: 'text-blue-400',
  Haas: 'text-green-400', Heidenhain: 'text-purple-400', Mitsubishi: 'text-red-400',
  Okuma: 'text-orange-400', 'DMG Mori': 'text-pink-400', Doosan: 'text-teal-400',
  Custom: 'text-lime-400', General: 'text-gray-300', Other: 'text-gray-400',
};

interface UploadLog { folder: string; log: string[] }

interface ChromaStats {
  chunks: number;
  files_count: number;
  brands: Record<string, number>;
}

export default function KbPage() {
  const [folders, setFolders] = useState<LocalFolder[]>([]);
  const [localTotal, setLocalTotal] = useState(0);
  const [chroma, setChroma] = useState<ChromaStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [uploadState, setUploadState] = useState<UploadLog | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { loadAll(); }, []);

  async function loadAll(bust = false) {
    setLoading(true);
    setError('');
    try {
      const [localRes, chromaRes] = await Promise.all([
        fetch('/api/local-kb'),
        fetch(bust ? '/api/chroma-stats?bust=1' : '/api/chroma-stats'),
      ]);
      const localData = await localRes.json() as { folders: LocalFolder[]; total: number; error?: string };
      const chromaData = await chromaRes.json() as ChromaStats & { ok?: boolean; error?: string };

      if (localData.error) throw new Error(localData.error);
      setFolders(localData.folders ?? []);
      setLocalTotal(localData.total ?? 0);
      if (chromaData.ok !== false) setChroma(chromaData);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  async function uploadFolder(folderName: string, subfolder?: string) {
    const label = subfolder ? `${folderName}/${subfolder}` : folderName;
    if (!confirm(`Загрузить все файлы из «${label}» в OWUI KB?\nЭто может занять несколько минут.`)) return;

    setUploading(true);
    setUploadState({ folder: label, log: ['Запуск...'] });

    try {
      const res = await fetch('/api/local-kb/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: folderName, subfolder }),
      });

      const reader = res.body?.getReader();
      const dec = new TextDecoder();
      if (!reader) throw new Error('No stream');

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = dec.decode(value).split('\n').filter(Boolean);
        for (const line of lines) {
          try {
            const obj = JSON.parse(line) as Record<string, unknown>;
            if (obj.done) {
              setUploadState(s => s && ({
                ...s,
                log: [...s.log, `✓ Готово: загружено ${obj.uploaded}, пропущено ${obj.skipped}, ошибок ${obj.errors}`]
              }));
              await loadAll();
            } else if (obj.error) {
              setUploadState(s => s && ({ ...s, log: [...s.log, `✗ ${obj.error}`] }));
            } else if (obj.total !== undefined && obj.uploaded === undefined) {
              setUploadState(s => s && ({
                ...s,
                log: [...s.log, `Файлов: ${obj.localTotal} локально, ${obj.alreadyInKb} уже в KB, ${obj.total} к загрузке`]
              }));
            } else if (obj.name) {
              const subLabel = obj.subfolder ? `[${obj.subfolder}] ` : '';
              setUploadState(s => s && ({
                ...s,
                log: [...s.log.slice(-30), `[${obj.uploaded}/${obj.total}] ${subLabel}${obj.name}`]
              }));
            }
          } catch { /* skip */ }
        }
      }
    } catch (e) {
      setUploadState(s => s && ({ ...s, log: [...(s?.log ?? []), `Ошибка: ${String(e)}`] }));
    } finally {
      setUploading(false);
    }
  }

  const chromaTotal = chroma?.files_count ?? 0;
  const indexedPct = localTotal > 0 ? Math.round((chromaTotal / localTotal) * 100) : 0;

  const columns: ResponsiveTableColumn<LocalFolder>[] = [
    {
      key: 'label', header: 'Категория', isRowTitle: true,
      render: (f) => (
        <span>
          <span className="text-gray-200 font-medium">{f.label}</span>{' '}
          <span className="text-gray-600 font-mono text-[10px]">{f.name}</span>
        </span>
      ),
    },
    {
      key: 'brand', header: 'Бренд', align: 'center',
      render: (f) => <span className={`font-medium ${BRAND_COLOR[f.brand] ?? 'text-gray-400'}`}>{f.brand}</span>,
    },
    {
      key: 'md', header: 'MD', align: 'right',
      render: (f) => <span className="text-cyan-400 font-bold">{f.mdCount > 0 ? f.mdCount.toLocaleString('ru') : '—'}</span>,
    },
    {
      key: 'pdf', header: 'PDF', align: 'right',
      render: (f) => <span className="text-blue-400">{f.pdfCount > 0 ? f.pdfCount : '—'}</span>,
    },
    {
      key: 'chroma', header: 'В ChromaDB', align: 'right',
      render: (f) =>
        f.inChromaCount > 0
          ? <span className="text-green-400 font-bold">{f.inChromaCount}</span>
          : <span className="text-red-500 text-[11px]">нет</span>,
    },
    {
      key: 'upload', header: '',
      render: (f) => {
        const total = f.mdCount + f.pdfCount;
        if (total === 0) return null;
        return (
          <Button
            variant="success"
            className="w-full"
            disabled={uploading}
            onClick={(e: MouseEvent) => { e.stopPropagation(); uploadFolder(f.name); }}
          >
            ↑ в OWUI ({total.toLocaleString('ru')})
          </Button>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="KB Manager"
        subtitle={localTotal > 0
          ? `${localTotal.toLocaleString('ru')} локальных документов · ${chromaTotal.toLocaleString('ru')} в ChromaDB (${indexedPct}%)`
          : 'Локальная KB не найдена'}
        action={
          <>
            <Button onClick={() => loadAll(false)} disabled={loading}>Обновить</Button>
            <Button onClick={() => loadAll(true)} disabled={loading} title="Пересчитать из ChromaDB (медленно)" className="text-cyan-500">↻ ChromaDB</Button>
          </>
        }
      />

      {error && <Banner variant="error">{error}</Banner>}

      {/* ChromaDB status bar */}
      {localTotal > 0 && (
        <Card padding="sm" className="space-y-2">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span className="flex items-center gap-1.5">
              <StatusDot status={chromaTotal > 0 ? 'active' : 'inactive'} />
              ChromaDB
              {chroma && chroma.chunks > 0 && (
                <span className="text-gray-600">· {chroma.chunks.toLocaleString('ru')} чанков</span>
              )}
            </span>
            <span>{chromaTotal.toLocaleString('ru')} / {localTotal.toLocaleString('ru')} файлов ({indexedPct}%)</span>
          </div>
          <ProgressBar percent={indexedPct} color={chromaTotal > 0 ? 'bg-green-500' : 'bg-gray-700'} />
          {chroma && Object.keys(chroma.brands).length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {Object.entries(chroma.brands)
                .sort((a, b) => b[1] - a[1])
                .map(([brand, count]) => (
                  <Badge key={brand} tone="custom" pill className={`bg-gray-800 border-gray-700 ${BRAND_COLOR[brand] ?? 'text-gray-400'}`}>
                    {brand}: {count}
                  </Badge>
                ))}
            </div>
          )}
        </Card>
      )}

      {/* Upload log */}
      {uploadState && (
        <LogConsole
          lines={uploadState.log}
          footer={(
            <div className="flex items-center justify-between">
              {uploading && <div className="text-cyan-400 animate-pulse">⏳ загружаю...</div>}
              {!uploading && (
                <button onClick={() => setUploadState(null)} className="text-gray-600 hover:text-gray-400 text-xs ml-auto">✕ закрыть</button>
              )}
            </div>
          )}
        />
      )}

      {/* Local KB structure table */}
      {loading ? (
        <LoadingState message="Сканирование локальной KB..." />
      ) : folders.length === 0 ? (
        <Card className="text-gray-500 text-sm">
          Локальная KB не найдена. Добавьте в <code className="text-cyan-400">.env.local</code>:<br />
          <code className="text-gray-300">LOCAL_KB_PATH=D:\backend\CNC-Knowledgebase</code>
        </Card>
      ) : (
        <ResponsiveTable
          columns={columns}
          rows={folders}
          rowKey={(f) => f.name}
          expandedKey={expanded}
          onToggle={(f) => setExpanded(expanded === f.name ? null : f.name)}
          renderExpanded={(f) =>
            f.subfolders.length === 0 ? (
              <div className="text-gray-600 text-[11px] py-1">Файлы в корне папки (нет подпапок)</div>
            ) : (
              <div className="space-y-1.5">
                {f.subfolders.map((s) => (
                  <div key={s.name} className="flex items-center justify-between gap-3 py-1 text-[11px] flex-wrap">
                    <span className="text-gray-400 font-mono">{s.name}/</span>
                    <span className="flex items-center gap-3">
                      <span className="text-cyan-500">{s.mdCount > 0 ? s.mdCount.toLocaleString('ru') : '—'} MD</span>
                      <span className="text-blue-500">{s.pdfCount > 0 ? s.pdfCount : '—'} PDF</span>
                      <Button
                        disabled={uploading}
                        className="hover:bg-green-900/40 hover:border-green-700 hover:text-green-300"
                        onClick={(e: MouseEvent) => { e.stopPropagation(); uploadFolder(f.name, s.name); }}
                      >
                        ↑ {(s.mdCount + s.pdfCount).toLocaleString('ru')}
                      </Button>
                    </span>
                  </div>
                ))}
              </div>
            )
          }
        />
      )}

      <div className="text-xs text-gray-600 border-t border-gray-800 pt-3">
        ChromaDB: {chroma?.chunks.toLocaleString('ru') ?? '—'} чанков · данные напрямую из векторной БД (не через OWUI API)
      </div>
    </div>
  );
}
