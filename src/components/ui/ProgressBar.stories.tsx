import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import ProgressBar from './ProgressBar';

const meta: Meta<typeof ProgressBar> = {
  title: 'UI/ProgressBar',
  component: ProgressBar,
  parameters: { layout: 'padded' },
  argTypes: {
    percent: { control: { type: 'range', min: 0, max: 100 } },
    height: { control: 'select', options: ['thin', 'normal'] },
  },
};

export default meta;
type Story = StoryObj<typeof ProgressBar>;

export const Default: Story = { args: { percent: 65 } };
export const Thin: Story = { args: { percent: 40, height: 'thin' } };
export const Empty: Story = { args: { percent: 0 } };
export const Full: Story = { args: { percent: 100, color: 'bg-green-500' } };
