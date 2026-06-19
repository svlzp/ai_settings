import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import ResponsiveTable, { type ResponsiveTableColumn } from './ResponsiveTable';
import Badge from './Badge';

interface CoverageRow {
  brand: string;
  docs: number;
  alarms: 'ok' | 'partial' | 'missing';
  priority: 'high' | 'medium' | 'low';
}

const rows: CoverageRow[] = [
  { brand: 'Fanuc', docs: 42, alarms: 'ok', priority: 'low' },
  { brand: 'Mazak', docs: 8, alarms: 'partial', priority: 'medium' },
  { brand: 'Haas', docs: 2, alarms: 'missing', priority: 'high' },
];

const CELL_TONE = { ok: 'success', partial: 'warning', missing: 'danger' } as const;
const CELL_LABEL = { ok: '✓', partial: '~', missing: '✗' } as const;

const columns: ResponsiveTableColumn<CoverageRow>[] = [
  { key: 'brand', header: 'Бренд', isRowTitle: true, render: (r) => r.brand },
  { key: 'docs', header: 'Документов', align: 'right', render: (r) => r.docs },
  { key: 'alarms', header: 'Алармы', align: 'center', render: (r) => <Badge tone={CELL_TONE[r.alarms]}>{CELL_LABEL[r.alarms]}</Badge> },
  { key: 'priority', header: 'Приоритет', render: (r) => <Badge tone={r.priority === 'high' ? 'danger' : r.priority === 'medium' ? 'warning' : 'neutral'}>{r.priority}</Badge> },
];

const meta: Meta<typeof ResponsiveTable> = {
  title: 'UI/ResponsiveTable',
  component: ResponsiveTable,
  parameters: {
    layout: 'padded',
    docs: { description: { component: 'Renders as a real `<table>` from `md:` up, and as one stacked card per row below `md`. Resize the preview to see it switch.' } },
  },
};

export default meta;
type Story = StoryObj<typeof ResponsiveTable<CoverageRow>>;

export const Default: Story = {
  args: { columns, rows, rowKey: (r: CoverageRow) => r.brand },
};

export const Empty: Story = {
  args: { columns, rows: [], rowKey: (r: CoverageRow) => r.brand, emptyMessage: 'Нет данных по покрытию' },
};

export const Expandable: Story = {
  args: {
    columns,
    rows,
    rowKey: (r: CoverageRow) => r.brand,
    expandedKey: 'Mazak',
    onToggle: () => {},
    renderExpanded: (r: CoverageRow) => (
      <div className="text-gray-500 text-[11px] py-1">Подпапки для «{r.brand}» — кликните строку ещё раз, чтобы свернуть.</div>
    ),
  },
};
