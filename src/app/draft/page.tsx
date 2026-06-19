'use client';

import { useState } from 'react';
import type { Brand, DocType } from '@/lib/kb-classify';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import Banner from '@/components/ui/Banner';
import Card from '@/components/ui/Card';

const BRANDS: Brand[] = ['Fanuc', 'Mazak', 'Siemens', 'Haas', 'Heidenhain', 'Mitsubishi', 'Okuma', 'DMG Mori', 'Doosan', 'Brother'];
const DOCTYPES: { key: DocType; label: string; desc: string }[] = [
  { key: 'alarms', label: 'Коды аварий', desc: 'Справочник ошибок и методы устранения' },
  { key: 'params', label: 'Параметры', desc: 'Ключевые параметры настройки ЧПУ' },
  { key: 'prog', label: 'Программирование', desc: 'G-коды, M-коды, циклы, макросы' },
  { key: 'maint', label: 'Обслуживание', desc: 'Регламент ТО и диагностика' },
  { key: 'manual', label: 'Оператор. мануал', desc: 'Панель управления, ручные режимы, смена инструмента' },
];

export default function DraftPage() {
  const [brand, setBrand] = useState<Brand>('Fanuc');
  const [docType, setDocType] = useState<DocType>('alarms');
  const [generating, setGenerating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [content, setContent] = useState('');
  const [filename, setFilename] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function generate() {
    setGenerating(true);
    setError('');
    setSuccess('');
    setContent('');
    try {
      const r = await fetch('/api/generate-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brand, docType }),
      });
      const d = await r.json();
      if (d.error) throw new Error(d.error);
      setContent(d.content);
      setFilename(d.filename);
    } catch (e) {
      setError(String(e));
    } finally {
      setGenerating(false);
    }
  }

  async function uploadToKb() {
    if (!content || !filename) return;
    setUploading(true);
    setError('');
    setSuccess('');
    try {
      const blob = new Blob([content], { type: 'text/markdown' });
      const form = new FormData();
      form.append('file', blob, filename);

      const r = await fetch('/api/upload-doc', { method: 'POST', body: form });
      const d = await r.json();
      if (d.error) throw new Error(d.error);
      setSuccess(`Загружено в KB: ${filename}`);
    } catch (e) {
      setError(String(e));
    } finally {
      setUploading(false);
    }
  }

  function download() {
    if (!content) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: 'text/markdown' }));
    a.download = filename;
    a.click();
  }

  const selectedDocType = DOCTYPES.find(d => d.key === docType);

  return (
    <div className="space-y-6">
      <PageHeader title="Генерация документов" subtitle="Создание черновиков для заполнения пробелов KB" />

      {/* Controls */}
      <Card padding="lg" className="space-y-5">
        {/* Brand */}
        <div>
          <label className="text-sm text-gray-400 block mb-2">Бренд / Система</label>
          <div className="flex flex-wrap gap-2">
            {BRANDS.map(b => (
              <button
                key={b}
                onClick={() => setBrand(b)}
                className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                  brand === b
                    ? 'bg-cyan-900/40 border-cyan-600 text-cyan-300'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-200'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* Doc type */}
        <div>
          <label className="text-sm text-gray-400 block mb-2">Тип документа</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {DOCTYPES.map(d => (
              <button
                key={d.key}
                onClick={() => setDocType(d.key)}
                className={`text-left px-3 py-2 rounded-lg border transition-colors ${
                  docType === d.key
                    ? 'bg-cyan-900/40 border-cyan-600'
                    : 'bg-gray-800 border-gray-700 hover:border-gray-500'
                }`}
              >
                <div className={`text-sm font-medium ${docType === d.key ? 'text-cyan-300' : 'text-gray-300'}`}>{d.label}</div>
                <div className="text-gray-500 text-xs mt-0.5">{d.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <Button variant="primary" size="md" onClick={generate} disabled={generating}>
            {generating ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Генерирую...
              </span>
            ) : 'Сгенерировать черновик'}
          </Button>
          {generating && (
            <span className="text-gray-500 text-xs">
              {brand} · {selectedDocType?.label} · это займёт 15-30 сек
            </span>
          )}
        </div>
      </Card>

      {error && <Banner variant="error">{error}</Banner>}
      {success && <Banner variant="success">{success}</Banner>}

      {/* Preview */}
      {content && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <span className="text-gray-200 font-medium">{filename}</span>
              <span className="text-gray-500 text-xs ml-2">{content.length.toLocaleString()} символов</span>
            </div>
            <div className="flex gap-2">
              <Button onClick={download}>Скачать .md</Button>
              <Button variant="success" onClick={uploadToKb} disabled={uploading}>
                {uploading ? 'Загружаю...' : 'Загрузить в KB'}
              </Button>
            </div>
          </div>

          <div className="bg-gray-950 border border-gray-800 rounded-lg overflow-hidden">
            <div className="border-b border-gray-800 px-4 py-2 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/60" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/60" />
              <span className="w-3 h-3 rounded-full bg-green-500/60" />
              <span className="text-gray-600 text-xs ml-2">{filename}</span>
            </div>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              rows={28}
              spellCheck={false}
              className="w-full bg-gray-950 px-4 py-3 text-sm text-gray-200 font-mono leading-relaxed focus:outline-none resize-y"
            />
          </div>
          <p className="text-gray-600 text-xs">Текст можно отредактировать перед загрузкой в KB</p>
        </div>
      )}
    </div>
  );
}
