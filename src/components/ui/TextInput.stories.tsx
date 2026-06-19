import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import TextInput from './TextInput';

const meta: Meta<typeof TextInput> = {
  title: 'UI/TextInput',
  component: TextInput,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof TextInput>;

export const Default: Story = { args: { label: 'Email', placeholder: 'user@example.com', type: 'email' } };
export const WithError: Story = { args: { label: 'Email', error: 'Введите email' } };
