import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import LoadingState from './LoadingState';

const meta: Meta<typeof LoadingState> = {
  title: 'UI/LoadingState',
  component: LoadingState,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof LoadingState>;

export const Default: Story = {};
export const CustomMessage: Story = { args: { message: 'Анализирую KB...' } };
