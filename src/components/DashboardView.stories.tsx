import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import DashboardView from './DashboardView';

const meta: Meta<typeof DashboardView> = {
  title: 'Pages/Dashboard',
  component: DashboardView,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof DashboardView>;

const mockSections = [
  { name: 'fanuc', label: 'Fanuc', count: 45 },
  { name: 'siemens', label: 'Siemens', count: 18 },
  { name: 'mazak', label: 'Mazak', count: 82 },
  { name: 'haas', label: 'Haas', count: 28 },
  { name: 'heidenhain', label: 'Heidenhain', count: 3 },
];

export const WithData: Story = {
  args: {
    localTotal: 2739,
    chromaChunks: 541194,
    chromaFiles: 70,
    sections: mockSections,
  },
};

export const Empty: Story = {
  args: {
    localTotal: 0,
    chromaChunks: 0,
    chromaFiles: 0,
    sections: [],
    error: 'KB путь недоступен — запустите приложение локально',
  },
};
