import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import StatusDot from './StatusDot';

const meta: Meta<typeof StatusDot> = {
  title: 'UI/StatusDot',
  component: StatusDot,
  parameters: { layout: 'centered' },
  argTypes: {
    status: { control: 'select', options: ['active', 'inactive', 'warning'] },
    size: { control: 'select', options: ['sm', 'md'] },
  },
};

export default meta;
type Story = StoryObj<typeof StatusDot>;

export const Active: Story = { args: { status: 'active' } };
export const Inactive: Story = { args: { status: 'inactive' } };
export const Warning: Story = { args: { status: 'warning' } };
