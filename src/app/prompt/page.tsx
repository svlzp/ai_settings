'use client';

import { useState, useEffect, useCallback } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import Banner from '@/components/ui/Banner';
import Card from '@/components/ui/Card';
import Textarea from '@/components/ui/Textarea';
import LoadingState from '@/components/ui/LoadingState';

const MODELS = [
  { id: 'cnc-expert', label: 'CNC Expert (основная)' },
  { id: 'cnc-expert-vision', label: 'CNC Expert Vision' },
];

const HISTORY_KEY = 'prompt_history';
const MAX_HISTORY = 5;

interface HistoryEntry {
  modelId: string;
  system: string;
  savedAt: number;
}

function loadHistory(): HistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function saveHistory(entry: HistoryEntry) {
  const existing = loadHistory().filter(h => h.modelId === entry.modelId);
  const updated = [entry, ...existing].slice(0, MAX_HISTORY);
  const all = loadHistory().filter(h => h.modelId !== entry.modelId);
  localStorage.setItem(HISTORY_KEY, JSON.stringify([...updated, ...all]));
}

export default function PromptPage() {
  const [activeModel, setActiveModel] = useState(MODELS[0].id);
  const [prompts, setPrompts] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const refreshHistory = useCallback(() => {
    setHistory(loadHistory().filter(h => h.modelId === activeModel));
  }, [activeModel]);

  useEffect(() => { refreshHistory(); }, [refreshHistory]);

  useEffect(() => {
    setLoading(true);
    setError('');
    fetch('/api/prompt')
      .then(r => r.json())
      .then(d => {
        if (d.error) throw new Error(d.error);
        const map: Record<string, string> = {};
        for (const [id, val] of Object.entries(d.prompts as Record<string, { system: string }>)) {
          map[id] = val.system;
        }
        setPrompts(map);
        setDraft(map[activeModel] ?? '');
      })
      .catch(e => setError(String(e)))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function switchModel(id: string) {
    setPrompts(p => ({ ...p, [activeModel]: draft }));
    setActiveModel(id);
    setDraft(prompts[id] ?? '');
    setShowHistory(false);
    setError('');
    setSuccess('');
  }

  async function save() {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const r = await fetch('/api/prompt', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelId: activeModel, system: draft }),
      });
      const d = await r.json();
      if (d.error) throw new Error(d.error);
      saveHistory({ modelId: activeModel, system: draft, savedAt: Date.now() });
      setPrompts(p => ({ ...p, [activeModel]: draft }));
      refreshHistory();
      setSuccess('Сохранено');
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      setError(String(e));
    } finally {
      setSaving(false);
    }
  }

  function restoreHistory(entry: HistoryEntry) {
    setDraft(entry.system);
    setShowHistory(false);
  }

  const isDirty = draft !== (prompts[activeModel] ?? '');
  const charCount = draft.length;
  const wordCount = draft.trim() ? draft.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Prompt Editor"
        subtitle="Редактирование системных промптов моделей"
        action={
          <>
            <Button onClick={() => { setShowHistory(h => !h); refreshHistory(); }}>История ({history.length})</Button>
            <Button variant="primary" onClick={save} disabled={saving || !isDirty}>{saving ? 'Сохраняю...' : 'Сохранить'}</Button>
          </>
        }
      />

      {/* Model selector */}
      <div className="flex gap-2">
        {MODELS.map(m => (
          <button
            key={m.id}
            onClick={() => switchModel(m.id)}
            className={`text-sm px-4 py-2 rounded-lg border transition-colors ${
              activeModel === m.id
                ? 'bg-cyan-900/40 border-cyan-600 text-cyan-300'
                : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-200'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* History panel */}
      {showHistory && (
        <Card padding="sm" className="space-y-2">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Последние {MAX_HISTORY} версий</p>
          {history.length === 0 && <p className="text-gray-600 text-sm">Нет истории для этой модели</p>}
          {history.map((h, i) => (
            <div key={i} className="flex items-start gap-3 group">
              <div className="flex-1 min-w-0">
                <p className="text-gray-500 text-xs">{new Date(h.savedAt).toLocaleString('ru')}</p>
                <p className="text-gray-300 text-xs font-mono truncate">{h.system.slice(0, 100)}{h.system.length > 100 ? '…' : ''}</p>
              </div>
              <button
                onClick={() => restoreHistory(h)}
                className="text-xs text-cyan-500 hover:text-cyan-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
              >
                Восстановить
              </button>
            </div>
          ))}
        </Card>
      )}

      {error && <Banner variant="error">{error}</Banner>}
      {success && <Banner variant="success">{success}</Banner>}

      {loading ? (
        <LoadingState message="Загрузка промпта..." className="py-16" />
      ) : (
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-sm text-gray-400">
              Системный промпт
              {isDirty && <span className="ml-2 text-yellow-400 text-xs">● несохранённые изменения</span>}
            </label>
            <span className="text-xs text-gray-600">{wordCount} слов · {charCount} символов</span>
          </div>
          <Textarea
            value={draft}
            onChange={e => setDraft(e.target.value)}
            rows={22}
            spellCheck={false}
            className="font-mono leading-relaxed resize-y"
            placeholder="Введите системный промпт..."
          />
          <div className="flex justify-between items-center pt-1">
            <button
              onClick={() => setDraft(prompts[activeModel] ?? '')}
              disabled={!isDirty}
              className="text-xs text-gray-500 hover:text-gray-300 disabled:opacity-30 transition-colors"
            >
              Сбросить изменения
            </button>
            <Button variant="primary" size="md" className="text-sm px-6 py-2" onClick={save} disabled={saving || !isDirty}>
              {saving ? 'Сохраняю...' : 'Сохранить промпт'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
