import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import LoginForm from './LoginForm';

const meta: Meta<typeof LoginForm> = {
  title: 'Components/LoginForm',
  component: LoginForm,
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    error: { control: 'text' },
    onSubmit: { action: 'submitted' },
  },
};

export default meta;
type Story = StoryObj<typeof LoginForm>;

export const Default: Story = {
  args: {
    onSubmit: async () => {},
  },
};

export const WithError: Story = {
  args: {
    onSubmit: async () => {},
    error: 'Неверный логин или пароль',
  },
};

export const Loading: Story = {
  args: {
    onSubmit: () => new Promise(() => {}), // never resolves — имитирует загрузку
  },
};
