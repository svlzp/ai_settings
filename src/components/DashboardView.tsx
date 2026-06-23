import Link from 'next/link';
import Card from './ui/Card';
import Badge from './ui/Badge';
import Banner from './ui/Banner';
import PageHeader from './ui/PageHeader';
import ProgressBar from './ui/ProgressBar';
import StatusDot from './ui/StatusDot';
import ResponsiveTable, { type ResponsiveTableColumn } from './ui/ResponsiveTable';

interface KbSection {
  name: string;
  count: number;
  label: string;
}

export interface DashboardViewProps {
  localTotal: number;
  localKbPath: string;
  chromaChunks: number;
  chromaFiles: number;
  sections: KbSection[];
  systemPrompt: string;
  profile: string;
  owuiBase: string;
  kbId: string;
  error?: string;
}

const NAV_CARDS = [
  { href: '/kb', icon: '🗂', label: 'KB Manager', desc: 'Локальная структура + загрузка в OWUI', color: 'hover:border-cyan-600 group-hover:text-cyan-400' },
  { href: '/prompt', icon: '✏️', label: 'Редактор промпта', desc: 'Системный промпт cnc-expert / vision', color: 'hover:border-purple-600 group-hover:text-purple-400' },
  { href: '/gaps', icon: '📋', label: 'Пробелы KB', desc: 'Coverage matrix по брендам в реальном времени', color: 'hover:border-yellow-600 group-hover:text-yellow-400' },
  { href: '/draft', icon: '🤖', label: 'Генерация', desc: 'Создать черновик документа через AI', color: 'hover:border-green-600 group-hover:text-green-400' },
  { href: '/upload', icon: '📄', label: 'Загрузка', desc: 'Добавить PDF или MD файл в KB', color: 'hover:border-blue-600 group-hover:text-blue-400' },
  { href: '/tests', icon: '🧪', label: 'Тесты', desc: 'Задать вопрос cnc-expert и проверить ответ', color: 'hover:border-red-600 group-hover:text-red-400' },
];

export default function DashboardView({ localTotal, localKbPath, chromaChunks, chromaFiles, sections, systemPrompt, profile, owuiBase, kbId, error }: DashboardViewProps) {
  const maxCount = sections[0]?.count ?? 1;
  const isServer = profile === 'server';

  const cards = [
    {
      title: 'Документов в локальной КБ',
      value: localTotal > 0 ? localTotal.toLocaleString('ru') : '—',
      sub: localTotal > 0 ? `${sections.length} брендов · ${localKbPath}` : 'LOCAL_KB_PATH не задан',
      color: localTotal > 0 ? 'text-cyan-400' : 'text-gray-500',
    },
    {
      title: 'В ChromaDB (векторная база)',
      value: chromaChunks > 0 ? chromaChunks.toLocaleString('ru') : '0',
      sub: chromaFiles > 0 ? `чанков · ${chromaFiles} файлов проиндексировано` : 'пусто — загрузи файлы через KB Manager',
      color: chromaChunks > 0 ? 'text-green-400' : 'text-red-400',
    },
    {
      title: 'Профиль',
      value: isServer ? 'Server' : 'Local',
      sub: owuiBase || 'Open WebUI',
      color: isServer ? 'text-orange-400' : 'text-purple-400',
    },
    {
      title: 'KB ID',
      value: kbId ? kbId.slice(0, 8) + '…' : '—',
      sub: kbId ? kbId.slice(8) : 'не задан',
      color: 'text-yellow-400',
    },
  ];

  const sectionColumns: ResponsiveTableColumn<KbSection>[] = [
    { key: 'label', header: 'Бренд', isRowTitle: true, render: (s) => s.label },
    {
      key: 'count',
      header: 'Локально',
      align: 'right',
      render: (s) => (
        <div className="space-y-1">
          <div className="text-cyan-400 font-bold text-right">{s.count.toLocaleString('ru')}</div>
          <ProgressBar percent={maxCount > 0 ? Math.round((s.count / maxCount) * 100) : 0} height="thin" />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Дашборд"
        subtitle="CNC Knowledge Base · Open WebUI + Ollama"
        action={
          <Link href="/settings">
            <Badge
              tone="custom"
              pill
              className={isServer
                ? 'bg-transparent border-orange-700 text-orange-400 hover:border-orange-500'
                : 'bg-transparent border-gray-700 text-gray-400 hover:border-gray-500'}
            >
              {isServer ? '🖥 Server' : '💻 Local'}
            </Badge>
          </Link>
        }
      />

      {error && <Banner variant="error">{error}</Banner>}

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Card key={c.title}>
            <div className={`text-2xl font-bold ${c.color}`}>{c.value}</div>
            <div className="text-gray-300 text-sm font-medium mt-1">{c.title}</div>
            <div className="text-gray-500 text-xs mt-0.5 truncate">{c.sub}</div>
          </Card>
        ))}
      </div>

      {/* ChromaDB status */}
      {chromaChunks > 0 && (
        <Card className="flex items-center gap-4">
          <StatusDot status="active" size="md" />
          <div className="flex-1 min-w-0">
            <span className="text-green-400 font-semibold">{chromaChunks.toLocaleString('ru')} чанков</span>
            <span className="text-gray-400 text-sm"> · {chromaFiles} файлов в ChromaDB · RAG активен</span>
          </div>
          <Link href="/kb" className="text-xs text-cyan-500 hover:text-cyan-300 shrink-0">KB Manager →</Link>
        </Card>
      )}
      {chromaChunks === 0 && localTotal > 0 && (
        <Banner variant="warning">
          ChromaDB пуст — RAG не работает. <Link href="/kb" className="text-cyan-400 hover:text-cyan-300">KB Manager</Link> → выбери категорию → Загрузить в OWUI
        </Banner>
      )}

      {/* Nav cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {NAV_CARDS.map((c) => (
          <Link key={c.href} href={c.href} className={`bg-gray-900 border border-gray-800 rounded-lg p-4 transition-colors group ${c.color}`}>
            <div className="text-2xl mb-2">{c.icon}</div>
            <div className={`font-semibold text-gray-100 text-sm transition-colors ${c.color.split(' ')[1]}`}>{c.label}</div>
            <div className="text-gray-500 text-xs mt-0.5">{c.desc}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Local KB brand breakdown */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-200">Локальная KB · по брендам</h2>
            <Link href="/kb" className="text-xs text-cyan-500 hover:text-cyan-300 transition-colors">Управление →</Link>
          </div>
          {sections.length === 0 ? (
            <Card className="text-gray-500 text-sm">
              {localTotal === 0
                ? 'LOCAL_KB_PATH не задан в .env.local'
                : 'Нет данных по брендам'}
            </Card>
          ) : (
            <ResponsiveTable columns={sectionColumns} rows={sections} rowKey={(s) => s.name} />
          )}
        </div>

        {/* System prompt preview */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-200">Системный промпт · cnc-expert</h2>
            <Link href="/prompt" className="text-xs text-cyan-500 hover:text-cyan-300 transition-colors">Редактировать →</Link>
          </div>
          <Card className="h-full min-h-[180px]">
            {systemPrompt ? (
              <>
                <pre className="text-gray-300 text-xs font-mono whitespace-pre-wrap leading-relaxed line-clamp-[12] overflow-hidden">
                  {systemPrompt}
                </pre>
                {systemPrompt.length > 400 && (
                  <div className="mt-2 text-gray-600 text-xs">
                    {systemPrompt.length.toLocaleString()} символов ·{' '}
                    <Link href="/prompt" className="text-cyan-600 hover:text-cyan-400">показать всё</Link>
                  </div>
                )}
              </>
            ) : (
              <div className="text-gray-600 text-sm flex flex-col gap-2 items-start justify-center h-full">
                <span>Промпт не загружен</span>
                <Link href="/prompt" className="text-cyan-600 hover:text-cyan-400 text-xs">Открыть редактор →</Link>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
