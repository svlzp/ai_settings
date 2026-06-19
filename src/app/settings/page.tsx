'use client';

import { useState, useEffect } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import StatusDot from '@/components/ui/StatusDot';

interface ProfileStatus {
  profile: 'local' | 'server';
  label: string;
  base: string;
  connected: boolean;
  error?: string;
  warning?: string;
}

export default function SettingsPage() {
  const [status, setStatus] = useState<ProfileStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState<'local' | 'server' | null>(null);
  const [message, setMessage] = useState('');

  async function loadStatus() {
    setLoading(true);
    try {
      const r = await fetch('/api/profile');
      const d = await r.json();
      setStatus(d);
    } catch (e) {
      setMessage(String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadStatus(); }, []);

  async function switchProfile(profile: 'local' | 'server') {
    setSwitching(profile);
    setMessage('');
    try {
      const r = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile }),
      });
      const d = await r.json();
      if (d.error) throw new Error(d.error);
      setStatus(d);
      if (d.warning) {
        setMessage(`⚠ ${d.warning}`);
      } else {
        setMessage(`Переключено на ${d.label}`);
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (e) {
      setMessage(String(e));
    } finally {
      setSwitching(null);
    }
  }

  const PROFILES = [
    {
      key: 'local' as const,
      label: 'Local',
      desc: 'Open WebUI на этом компьютере',
      url: 'http://localhost:3000',
      icon: '💻',
    },
    {
      key: 'server' as const,
      label: 'Server (89.39.121.224)',
      desc: 'Open WebUI на удалённом сервере',
      url: 'http://89.39.121.224:8080',
      icon: '🖥',
    },
  ];

  return (
    <div className="space-y-6 max-w-xl">
      <PageHeader title="Настройки" subtitle="Управление профилями Open WebUI" />

      {message && (
        <div className={`rounded p-3 text-sm border ${message.startsWith('⚠') || message.startsWith('Error') ? 'bg-yellow-900/20 border-yellow-800 text-yellow-300' : 'bg-green-900/20 border-green-800 text-green-300'}`}>
          {message}
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Профиль OWUI</h2>
        {PROFILES.map(p => {
          const isActive = status?.profile === p.key;
          const isSwitching = switching === p.key;
          return (
            <Card
              key={p.key}
              className={isActive ? 'border-cyan-600 bg-cyan-950/20' : ''}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl mt-0.5">{p.icon}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-100 font-medium">{p.label}</span>
                      {isActive && <Badge tone="info">активный</Badge>}
                    </div>
                    <div className="text-gray-400 text-xs mt-0.5">{p.desc}</div>
                    <div className="text-gray-600 font-mono text-xs mt-1">{p.url}</div>
                    {isActive && !loading && (
                      <div className="flex items-center gap-1.5 mt-2">
                        <StatusDot status={status?.connected ? 'active' : 'inactive'} />
                        <span className={`text-xs ${status?.connected ? 'text-green-400' : 'text-red-400'}`}>
                          {status?.connected ? 'Подключено' : `Нет связи: ${status?.error ?? ''}`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                {!isActive && (
                  <Button
                    className="flex-shrink-0 border-gray-600"
                    onClick={() => switchProfile(p.key)}
                    disabled={!!switching}
                  >
                    {isSwitching ? 'Переключаю...' : 'Выбрать'}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Connection test */}
      <Card className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Статус подключения</h2>
          <button
            onClick={loadStatus}
            disabled={loading}
            className="text-xs text-cyan-500 hover:text-cyan-300 disabled:opacity-40 transition-colors"
          >
            {loading ? 'Проверяю...' : 'Проверить'}
          </button>
        </div>
        {!loading && status && (
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Профиль</span>
              <span className="text-gray-200">{status.label}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">URL</span>
              <span className="text-gray-400 font-mono text-xs">{status.base}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">OWUI API</span>
              <span className={status.connected ? 'text-green-400' : 'text-red-400'}>
                {status.connected ? '✓ OK' : '✗ Недоступен'}
              </span>
            </div>
          </div>
        )}
      </Card>

      <div className="text-xs text-gray-600 border-t border-gray-800 pt-4">
        Активный профиль сохраняется в cookie <code className="text-gray-500">owui_profile</code> и применяется ко всем операциям KB, промпта и статистики.
      </div>
    </div>
  );
}
