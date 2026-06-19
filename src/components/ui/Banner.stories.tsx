import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Banner from './Banner';

const meta: Meta<typeof Banner> = {
  title: 'UI/Banner',
  component: Banner,
  parameters: { layout: 'padded' },
  argTypes: {
    variant: { control: 'select', options: ['error', 'success', 'warning', 'info'] },
  },
};

export default meta;
type Story = StoryObj<typeof Banner>;

export const Error: Story = { args: { variant: 'error', children: 'Ошибка входа' } };
export const Success: Story = { args: { variant: 'success', children: 'Промпт сохранён' } };
export const Warning: Story = { args: { variant: 'warning', children: 'ChromaDB пуст — RAG не работает' } };
export const Info: Story = { args: { variant: 'info', children: 'Подсказка по работе с разделом' } };
