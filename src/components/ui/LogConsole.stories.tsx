import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import LogConsole from './LogConsole';

const meta: Meta<typeof LogConsole> = {
  title: 'UI/LogConsole',
  component: LogConsole,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof LogConsole>;

const sampleLines = [
  'Файлов: 36 локально, 0 уже в KB, 36 к загрузке',
  '✓ Готово: загружено 36, пропущено 0, ошибок 0',
  '[1/36] auto_correction.md',
  '✗ KB add part_template_1.md: 400',
];

export const Default: Story = { args: { lines: sampleLines } };

export const InProgress: Story = {
  args: {
    lines: sampleLines.slice(0, 2),
    footer: <div className="text-cyan-400 animate-pulse">⏳ загружаю...</div>,
  },
};
