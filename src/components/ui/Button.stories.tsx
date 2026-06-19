import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Button from './Button';

const meta: Meta<typeof Button> = {
  title: 'UI/Button',
  component: Button,
  parameters: { layout: 'centered' },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'success', 'danger', 'ghost'] },
    size: { control: 'select', options: ['sm', 'md'] },
  },
  args: { children: 'Кнопка' },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Secondary: Story = { args: { variant: 'secondary' } };
export const Primary: Story = { args: { variant: 'primary', size: 'md', children: 'Сгенерировать черновик' } };
export const Success: Story = { args: { variant: 'success', children: '↑ в OWUI' } };
export const Danger: Story = { args: { variant: 'danger', children: 'Удалить' } };
export const Ghost: Story = { args: { variant: 'ghost', children: '✕ закрыть' } };
export const Disabled: Story = { args: { variant: 'primary', size: 'md', disabled: true, children: 'Загрузка...' } };
