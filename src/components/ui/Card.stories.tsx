import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Card from './Card';

const meta: Meta<typeof Card> = {
  title: 'UI/Card',
  component: Card,
  parameters: { layout: 'padded' },
  argTypes: {
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  args: { children: 'Содержимое карточки' },
};

export const Dark: Story = {
  args: { children: 'Тёмный вариант (для лог-консолей)', dark: true },
};

export const SmallPadding: Story = {
  args: { children: 'p-3', padding: 'sm' },
};
