'use client';

import { ReactNode, useEffect, useRef } from 'react';

export interface LogConsoleProps {
  lines: string[];
  height?: string;
  footer?: ReactNode;
}

function lineClass(line: string): string {
  if (line.startsWith('✓')) return 'text-green-400';
  if (line.startsWith('✗')) return 'text-red-400';
  return '';
}

export default function LogConsole({ lines, height = 'max-h-40', footer }: LogConsoleProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [lines]);

  return (
    <div className="bg-gray-950 border border-gray-800 rounded-lg p-3">
      <div ref={ref} className={`font-mono text-xs text-gray-400 space-y-0.5 overflow-y-auto ${height}`}>
        {lines.map((l, i) => (
          <div key={i} className={lineClass(l)}>{l}</div>
        ))}
        {footer}
      </div>
    </div>
  );
}
