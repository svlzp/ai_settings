import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import PageHeader from './PageHeader';
import Button from './Button';

const meta: Meta<typeof PageHeader> = {
  title: 'UI/PageHeader',
  component: PageHeader,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof PageHeader>;

export const Default: Story = {
  args: { title: 'KB Manager', subtitle: 'Локальная структура + загрузка в OWUI' },
};

export const WithAction: Story = {
  args: {
    title: 'Пробелы Knowledge Base',
    subtitle: 'Покрытие CNC систем · данные напрямую из ChromaDB',
    action: (
      <>
        <Button variant="secondary">Обновить (кэш)</Button>
        <Button variant="secondary" className="text-cyan-500">Пересчитать ChromaDB</Button>
      </>
    ),
  },
};
