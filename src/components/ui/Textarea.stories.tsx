import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Textarea from './Textarea';

const meta: Meta<typeof Textarea> = {
  title: 'UI/Textarea',
  component: Textarea,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Textarea>;

export const Default: Story = { args: { label: 'Вопрос', rows: 4, placeholder: 'Введите вопрос для cnc-expert...' } };
export const Mono: Story = { args: { label: 'Содержимое', rows: 8, className: 'font-mono text-xs' } };
