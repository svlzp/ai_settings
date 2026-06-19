'use client';

import { useState, useEffect } from 'react';
import type { CoverageRow } from '@/app/api/kb-coverage/route';
import { getCatalogFor, type CatalogEntry } from '@/lib/missing-docs-catalog';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import Banner from '@/components/ui/Banner';
import Card from '@/components/ui/Card';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import LoadingState from '@/components/ui/LoadingState';
import ResponsiveTable, { type ResponsiveTableColumn } from '@/components/ui/ResponsiveTable';

type CoverageLevel = 'ok' | 'partial' | 'missing';

const statusTone: Record<CoverageLevel, BadgeTone> = { ok: 'success', partial: 'warning', missing: 'danger' };
const statusLabel: Record<CoverageLevel, string> = { ok: '✓', partial: '~', missing: '✗' };

const priorityTone: Record<string, BadgeTone> = { high: 'danger', medium: 'warning', low: 'success' };
const priorityLabel: Record<string, string> = { high: 'HIGH', medium: 'MED', low: 'LOW' };

const catalogStatusSymbol: Record<CatalogEntry['status'], string> = { have: '✓', partial: '~', missing: '✗' };
const catalogStatusColor: Record<CatalogEntry['status'], string> = { have: 'text-green-400', partial: 'text-yellow-400', missing: 'text-red-400' };

interface CoverageData {
  rows: CoverageRow[];
  missingBrands: string[];
  totalFiles: number;
  highCount: number;
  mediumCount: number;
  profile: string;
  updatedAt: number;
}

const DOCTYPES = [
  { key: 'alarms', label: 'Аварии' },
  { key: 'params', label: 'Параметры' },
  { key: 'prog', label: 'Програм.' },
  { key: 'maint', label: 'Обслуж.' },
  { key: 'manual', label: 'Мануал' },
] as const;

const DOCTYPE_LABEL: Record<string, string> = {
  alarms: 'Коды аварий', params: 'Параметры', prog: 'Программирование',
  maint: 'Обслуживание', manual: 'Оператор. мануал', other: 'Тема',
};

// catalog entries sorted so the most actionable (missing, high priority) show first
function sortCatalog(entries: CatalogEntry[]): CatalogEntry[] {
  const statusOrder = { missing: 0, partial: 1, have: 2 };
  const prioOrder = { high: 0, medium: 1, low: 2 };
  return [...entries].sort((a, b) =>
    statusOrder[a.status] - statusOrder[b.status] || prioOrder[a.priority] - prioOrder[b.priority]
  );
}

export default function GapsPage() {
  const [data, setData] = useState<CoverageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  async function load(bust = false) {
    setLoading(true);
    setError('');
    try {
      const r = await fetch(bust ? '/api/kb-coverage?bust=1' : '/api/kb-coverage');
      const d = await r.json();
      if (d.error) throw new Error(d.error);
      setData(d);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const columns: ResponsiveTableColumn<CoverageRow>[] = [
    { key: 'brand', header: 'Система', isRowTitle: true, render: (row) => <span className="text-gray-200 font-medium">{row.brand}</span> },
    { key: 'docs', header: 'Доки', align: 'right', render: (row) => <span className="text-cyan-400">{row.docs}</span> },
    ...DOCTYPES.map((d) => ({
      key: d.key,
      header: d.label,
      align: 'center' as const,
      render: (row: CoverageRow) => <Badge tone={statusTone[row[d.key]]}>{statusLabel[row[d.key]]}</Badge>,
    })),
    { key: 'priority', header: 'Приоритет', align: 'center', render: (row) => <Badge tone={priorityTone[row.priority]}>{priorityLabel[row.priority]}</Badge> },
  ];

  const gaps = data
    ? data.rows.flatMap(row => {
        const catalog = getCatalogFor(row.brand);
        return (['alarms', 'params', 'prog', 'maint', 'manual'] as const)
          .filter(dt => row[dt] === 'missing' || row[dt] === 'partial')
          .flatMap(dt => {
            const matches = catalog.filter(c => c.docType === dt && c.status !== 'have');
            if (matches.length > 0) {
              return matches.map(c => ({
                brand: row.brand, docType: dt, status: row[dt], priority: c.priority,
                title: c.title, docNumber: c.docNumber, series: c.series,
              }));
            }
            return [{ brand: row.brand, docType: dt, status: row[dt], priority: row.priority } as {
              brand: string; docType: typeof dt; status: CoverageLevel; priority: 'high' | 'medium' | 'low';
              title?: string; docNumber?: string; series?: string;
            }];
          });
      }).sort((a, b) => {
        const po = { high: 0, medium: 1, low: 2 };
        const so = { missing: 0, partial: 1 };
        return po[a.priority] - po[b.priority] || so[a.status as 'missing' | 'partial'] - so[b.status as 'missing' | 'partial'];
      })
    : [];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Пробелы Knowledge Base"
        subtitle={
          <>
            Покрытие CNC систем · данные напрямую из ChromaDB
            {data && (
              <span className="ml-2 text-gray-600">
                · обновлено {new Date(data.updatedAt).toLocaleTimeString('ru')}
              </span>
            )}
          </>
        }
        action={
          <>
            <Button onClick={() => load(false)} disabled={loading}>{loading ? 'Загрузка...' : 'Обновить (кэш)'}</Button>
            <Button onClick={() => load(true)} disabled={loading} title="Пересчитать из ChromaDB напрямую (медленно)" className="text-cyan-500">
              Пересчитать ChromaDB
            </Button>
          </>
        }
      />

      {error && <Banner variant="error">{error}</Banner>}

      {loading && <LoadingState message="Анализирую KB..." className="py-16" />}

      {data && !loading && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Файлов в KB', value: data.totalFiles, color: 'text-cyan-400' },
              { label: 'Систем покрыто', value: data.rows.length, color: 'text-gray-300' },
              { label: 'Приоритет HIGH', value: data.highCount, color: 'text-red-400' },
              { label: 'Приоритет MED', value: data.mediumCount, color: 'text-yellow-400' },
            ].map(c => (
              <Card key={c.label}>
                <div className={`text-2xl font-bold ${c.color}`}>{c.value}</div>
                <div className="text-gray-400 text-xs mt-1">{c.label}</div>
              </Card>
            ))}
          </div>

          {/* Coverage matrix */}
          <div>
            <h2 className="text-lg font-semibold text-gray-200 mb-3">Матрица покрытия</h2>
            <p className="text-gray-600 text-xs mb-2">Кликните строку, чтобы увидеть разбивку по сериям/версиям с номерами документов.</p>
            <ResponsiveTable
              columns={columns}
              rows={data.rows}
              rowKey={(row) => row.brand}
              expandedKey={expanded}
              onToggle={(row) => setExpanded(expanded === row.brand ? null : row.brand)}
              renderExpanded={(row) => {
                const catalog = sortCatalog(getCatalogFor(row.brand));
                if (catalog.length === 0) {
                  return <div className="text-gray-600 text-[11px] py-1">Нет детальных данных по версиям для этого бренда — есть только агрегат по типам документов выше.</div>;
                }
                return (
                  <div className="space-y-1.5 py-1">
                    {catalog.map((c, i) => (
                      <div key={i} className="flex items-start gap-2 text-[11px] flex-wrap">
                        <span className={`shrink-0 font-mono ${catalogStatusColor[c.status]}`}>{catalogStatusSymbol[c.status]}</span>
                        {c.series && <Badge tone="neutral" className="shrink-0">{c.series}</Badge>}
                        <Badge tone="neutral" className="shrink-0">{DOCTYPE_LABEL[c.docType]}</Badge>
                        <span className="flex-1 min-w-[180px] text-gray-300">
                          {c.title}
                          {c.docNumber && <span className="text-gray-500 font-mono ml-1">{c.docNumber}</span>}
                          {c.note && <span className="text-gray-600 ml-1">— {c.note}</span>}
                        </span>
                        {c.status !== 'have' && <Badge tone={priorityTone[c.priority]}>{priorityLabel[c.priority]}</Badge>}
                      </div>
                    ))}
                  </div>
                );
              }}
            />
          </div>

          {/* Completely missing brands */}
          {data.missingBrands.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-200 mb-3">Нет документов совсем</h2>
              <div className="flex flex-wrap gap-2">
                {data.missingBrands.map(b => (
                  <Badge key={b} tone="danger" pill className="text-sm px-3 py-1">{b}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* What to add — derived from missing cells, enriched with catalog doc numbers where known */}
          {gaps.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-200 mb-3">Что нужно добавить</h2>
              <div className="space-y-1.5">
                {gaps.slice(0, 40).map((g, i) => (
                  <Card key={i} padding="none" className="px-4 py-2.5 flex items-center gap-3 flex-wrap">
                    <span className="text-base">{g.status === 'missing' ? '🔴' : '🟡'}</span>
                    <span className="text-gray-200 text-sm font-medium w-32 flex-shrink-0">
                      {g.brand}{g.series ? ` (${g.series})` : ''}
                    </span>
                    <span className="text-gray-400 text-sm flex-1">
                      {g.title ?? DOCTYPE_LABEL[g.docType]}
                      {g.docNumber && <span className="text-gray-600 font-mono text-xs ml-2">{g.docNumber}</span>}
                    </span>
                    <Badge tone={priorityTone[g.priority]}>{priorityLabel[g.priority]}</Badge>
                  </Card>
                ))}
                {gaps.length > 40 && (
                  <div className="text-gray-600 text-xs text-center py-2">...ещё {gaps.length - 40} позиций</div>
                )}
              </div>
            </div>
          )}

          <div className="text-xs text-gray-600 border-t border-gray-800 pt-4">
            Данные из KB профиля «{data.profile}» · ok = 3+ доков, ~ = 1-2, ✗ = нет · разбивка по сериям — из ручного анализа (см. карточку бренда)
          </div>
        </>
      )}
    </div>
  );
}
