'use client';

import { useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';

interface TestResult {
  question: string;
  answer?: string;
  error?: string;
  elapsed?: number;
  status: 'pending' | 'ok' | 'error';
}

const PRESET_QUESTIONS = [
  { label: 'PS0029', q: 'Что означает PS0029 alarm на Fanuc 0i?' },
  { label: 'Param 6001', q: 'Что делает параметр 6001 на Fanuc?' },
  { label: 'Param 1023', q: 'Что делает параметр 1023 на Fanuc?' },
  { label: 'G76 Fanuc', q: 'Как работает цикл G76 на Fanuc?' },
  { label: 'Servo Alarm 414', q: 'Что означает servo alarm 414 на Fanuc?' },
  { label: 'Mazak Alarm EX', q: 'Что означает аварийный сигнал EX на Mazak?' },
  { label: 'Siemens 840D P25000', q: 'Что такое параметр P25000 на Siemens 840D?' },
  { label: 'Haas Macro', q: 'Как написать макрос для автоматической коррекции инструмента на Haas?' },
];

const STATUS_BORDER: Record<TestResult['status'], string> = {
  pending: 'border-yellow-700', ok: 'border-green-800', error: 'border-red-800',
};

export interface TestsPageProps {
  initialResults?: TestResult[];
}

export default function TestsPage({ initialResults = [] }: TestsPageProps) {
  const [question, setQuestion] = useState('');
  const [timeout, setTimeout2] = useState(180);
  const [results, setResults] = useState<TestResult[]>(initialResults);
  const [running, setRunning] = useState(false);

  async function runTest(q: string) {
    if (!q.trim() || running) return;
    setRunning(true);
    const entry: TestResult = { question: q, status: 'pending' };
    setResults((prev) => [entry, ...prev]);

    try {
      const res = await fetch('/api/run-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, timeout }),
      });
      const data = await res.json();
      setResults((prev) =>
        prev.map((r) =>
          r === entry
            ? {
                ...r,
                answer: data.answer,
                error: data.error,
                elapsed: data.elapsed,
                status: data.error ? 'error' : 'ok',
              }
            : r
        )
      );
    } catch (e) {
      setResults((prev) =>
        prev.map((r) =>
          r === entry ? { ...r, error: String(e), status: 'error' } : r
        )
      );
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Тест KB"
        subtitle={<>Задайте вопрос модели <code className="text-cyan-400">cnc-expert</code> через Open WebUI API</>}
      />

      {/* Input form */}
      <Card className="space-y-3">
        <Textarea
          rows={3}
          placeholder="Введите вопрос на русском или английском..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) runTest(question);
          }}
          className="resize-none"
        />
        <div className="flex items-center gap-3">
          <label className="text-gray-400 text-sm">Таймаут:</label>
          <Select className="w-auto py-1" value={timeout} onChange={(e) => setTimeout2(Number(e.target.value))}>
            <option value={60}>60 с</option>
            <option value={120}>120 с</option>
            <option value={180}>180 с</option>
            <option value={300}>300 с</option>
          </Select>
          <Button
            variant="primary"
            className="ml-auto"
            onClick={() => runTest(question)}
            disabled={running || !question.trim()}
          >
            {running ? '⏳ Отправляю...' : 'Отправить (Ctrl+Enter)'}
          </Button>
        </div>
      </Card>

      {/* Preset questions */}
      <div>
        <div className="text-gray-400 text-xs mb-2">Быстрые вопросы:</div>
        <div className="flex flex-wrap gap-2">
          {PRESET_QUESTIONS.map((p) => (
            <button
              key={p.label}
              onClick={() => { setQuestion(p.q); }}
              className="bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 text-xs px-3 py-1 rounded-full transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-200">Результаты</h2>
            <button
              onClick={() => setResults([])}
              className="text-gray-500 hover:text-red-400 text-xs transition-colors"
            >
              Очистить
            </button>
          </div>
          {results.map((r, i) => (
            <Card key={i} className={`space-y-3 ${STATUS_BORDER[r.status]}`}>
              <div className="flex items-start gap-2">
                <span className="text-lg">
                  {r.status === 'pending' ? '⏳' : r.status === 'ok' ? '✅' : '❌'}
                </span>
                <div className="flex-1">
                  <div className="text-gray-300 text-sm font-medium">{r.question}</div>
                  {r.elapsed !== undefined && (
                    <div className="text-gray-500 text-xs mt-0.5">{r.elapsed}с</div>
                  )}
                </div>
              </div>
              {r.status === 'pending' && (
                <div className="text-yellow-400 text-sm animate-pulse">Ожидание ответа...</div>
              )}
              {r.answer && (
                <div className="bg-gray-800 rounded p-3 text-gray-200 text-sm whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                  {r.answer}
                </div>
              )}
              {r.error && (
                <div className="text-red-400 text-sm bg-red-900/20 rounded p-2">{r.error}</div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
