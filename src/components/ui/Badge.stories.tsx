import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Badge from './Badge';

const meta: Meta<typeof Badge> = {
  title: 'UI/Badge',
  component: Badge,
  parameters: { layout: 'centered' },
  argTypes: {
    tone: { control: 'select', options: ['neutral', 'success', 'warning', 'danger', 'info', 'custom'] },
  },
};

export default meta;
type Story = StoryObj<typeof Badge>;

export const Neutral: Story = { args: { children: 'Fanuc: 12' } };
export const Success: Story = { args: { tone: 'success', children: '✓' } };
export const Warning: Story = { args: { tone: 'warning', children: 'medium' } };
export const Danger: Story = { args: { tone: 'danger', children: 'high' } };
export const Pill: Story = { args: { tone: 'info', pill: true, children: 'активный' } };
export const CustomBrandColor: Story = {
  args: { tone: 'custom', className: 'bg-gray-800 border-gray-700 text-yellow-400', children: 'Fanuc' },
};
