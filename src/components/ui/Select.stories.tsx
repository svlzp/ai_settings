import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Select from './Select';

const meta: Meta<typeof Select> = {
  title: 'UI/Select',
  component: Select,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Select>;

export const Default: Story = {
  args: {
    label: 'Таймаут',
    children: (
      <>
        <option value="30">30 сек</option>
        <option value="60">60 сек</option>
        <option value="120">120 сек</option>
      </>
    ),
  },
};
