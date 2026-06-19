'use client';

import { useState, useRef, useEffect } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import Select from '@/components/ui/Select';

interface UploadResult {
  fileName: string;
  category: string;
  fileId?: string;
  size?: number;
  error?: string;
  status: 'uploading' | 'ok' | 'error';
}

interface KbFolder {
  name: string;
  label: string;
  brand: string;
}

const BRAND_COLOR: Record<string, string> = {
  Fanuc: 'text-yellow-400', Mazak: 'text-cyan-400', Siemens: 'text-blue-400',
  Haas: 'text-green-400', Heidenhain: 'text-purple-400', Mitsubishi: 'text-red-400',
  Okuma: 'text-orange-400', 'DMG Mori': 'text-pink-400', Doosan: 'text-teal-400',
  Custom: 'text-lime-400', General: 'text-gray-300', Other: 'text-gray-400',
};

const STATUS_BORDER: Record<UploadResult['status'], string> = {
  uploading: 'border-yellow-700', ok: 'border-green-800', error: 'border-red-800',
};

export default function UploadPage() {
  const [results, setResults] = useState<UploadResult[]>([]);
  const [dragging, setDragging] = useState(false);
  const [folders, setFolders] = useState<KbFolder[]>([]);
  const [selectedFolder, setSelectedFolder] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/api/local-kb')
      .then(r => r.json())
      .then((d: { folders?: KbFolder[] }) => {
        const list = d.folders ?? [];
        setFolders(list);
        if (list.length > 0) setSelectedFolder(list[0].name);
      })
      .catch(() => {});
  }, []);

  async function uploadFile(file: File) {
    const entry: UploadResult = { fileName: file.name, category: selectedFolder, status: 'uploading' };
    setResults(prev => [entry, ...prev]);

    const form = new FormData();
    form.append('file', file);
    if (selectedFolder) form.append('folder', selectedFolder);

    try {
      const res = await fetch('/api/upload-doc', { method: 'POST', body: form });
      const data = await res.json();
      setResults(prev =>
        prev.map(r =>
          r === entry
            ? { ...r, fileId: data.fileId, size: data.size, error: data.error, status: data.error ? 'error' : 'ok' }
            : r
        )
      );
    } catch (e) {
      setResults(prev =>
        prev.map(r => r === entry ? { ...r, error: String(e), status: 'error' } : r)
      );
    }
  }

  function handleFiles(files: FileList | null) {
    if (!files) return;
    for (const f of Array.from(files)) uploadFile(f);
  }

  const folderMeta = folders.find(f => f.name === selectedFolder);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Загрузка документов"
        subtitle={<>Загружает файлы в Open WebUI KB · индексирует через <code className="text-yellow-400 text-xs">nomic-embed-text</code></>}
      />

      {/* Category selector */}
      <Card className="space-y-3">
        <div className="text-sm font-medium text-gray-300">Категория KB</div>
        {folders.length > 0 ? (
          <div className="space-y-2">
            <Select value={selectedFolder} onChange={e => setSelectedFolder(e.target.value)} className="text-sm">
              {folders.map(f => (
                <option key={f.name} value={f.name}>{f.label} ({f.name})</option>
              ))}
            </Select>
            {folderMeta && (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>Бренд:</span>
                <span className={`font-medium ${BRAND_COLOR[folderMeta.brand] ?? 'text-gray-400'}`}>
                  {folderMeta.brand}
                </span>
                <span className="text-gray-700">· папка:</span>
                <code className="text-gray-600">{selectedFolder}/</code>
              </div>
            )}
          </div>
        ) : (
          <div className="text-gray-600 text-sm">Загрузка списка категорий...</div>
        )}
      </Card>

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
          dragging ? 'border-cyan-500 bg-cyan-900/20' : 'border-gray-700 hover:border-gray-600'
        }`}
      >
        <div className="text-4xl mb-3">📂</div>
        <div className="text-gray-300 font-medium">Перетащите файлы сюда</div>
        <div className="text-gray-500 text-sm mt-1">или кликните для выбора</div>
        {selectedFolder && (
          <div className="text-gray-600 text-xs mt-2">
            Категория: <span className="text-gray-400">{folderMeta?.label ?? selectedFolder}</span>
          </div>
        )}
        <div className="text-gray-700 text-xs mt-1">Поддерживается: PDF, MD, TXT, DOCX</div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.md,.txt,.docx"
          className="hidden"
          onChange={e => handleFiles(e.target.files)}
        />
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-200">Загрузки</h2>
            <button onClick={() => setResults([])}
              className="text-gray-500 hover:text-red-400 text-xs transition-colors">
              Очистить
            </button>
          </div>
          {results.map((r, i) => (
            <Card key={i} className={`flex items-center gap-3 ${STATUS_BORDER[r.status]}`}>
              <span className="text-xl shrink-0">
                {r.status === 'uploading' ? '⏳' : r.status === 'ok' ? '✅' : '❌'}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-gray-200 text-sm font-medium truncate">{r.fileName}</div>
                {r.status === 'uploading' && (
                  <div className="text-yellow-400 text-xs animate-pulse">Загружается в OWUI KB...</div>
                )}
                {r.status === 'ok' && (
                  <div className="text-green-400 text-xs space-y-0.5">
                    <div>Добавлен в KB · {r.size ? `${Math.round(r.size / 1024)} KB` : ''} · id: {r.fileId?.slice(0, 8)}…</div>
                    <div className="text-gray-600">
                      Категория: {folders.find(f => f.name === r.category)?.label ?? r.category} · OWUI индексирует через nomic-embed-text
                    </div>
                  </div>
                )}
                {r.error && <div className="text-red-400 text-xs">{r.error}</div>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card className="text-xs text-gray-500 space-y-1">
        <div className="text-gray-400 font-medium text-sm mb-2">Как это работает</div>
        <div>1. Файл отправляется на <code className="text-cyan-500">POST /api/v1/files/</code> в Open WebUI</div>
        <div>2. Полученный <code className="text-cyan-500">file_id</code> добавляется в KB через <code className="text-cyan-500">POST /api/v1/knowledge/&#123;KB_ID&#125;/file/add</code></div>
        <div>3. Open WebUI автоматически индексирует документ через <code className="text-cyan-500">nomic-embed-text</code> в ChromaDB</div>
        <div className="text-gray-600 pt-1">Для массовой загрузки используй KB Manager → кнопку «↑ в OWUI» для целой категории</div>
      </Card>
    </div>
  );
}
