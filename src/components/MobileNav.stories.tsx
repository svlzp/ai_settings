import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import MobileNav from './MobileNav';

const navLinks = [
  { href: '/', label: 'Дашборд' },
  { href: '/kb', label: 'KB Manager' },
  { href: '/prompt', label: 'Промпт' },
  { href: '/gaps', label: 'Пробелы' },
  { href: '/draft', label: 'Генерация' },
  { href: '/upload', label: 'Загрузка' },
  { href: '/tests', label: 'Тесты' },
];

const meta: Meta<typeof MobileNav> = {
  title: 'Components/MobileNav',
  component: MobileNav,
  parameters: { layout: 'fullscreen' },
  args: { navLinks, profileLabel: 'Local', isServer: false },
};

export default meta;
type Story = StoryObj<typeof MobileNav>;

export const Closed: Story = {};

export const Open: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByLabelText('Открыть меню');
    await userEvent.click(toggle);
    await expect(canvas.getByText('KB Manager')).toBeVisible();
  },
};

export const OpenServerProfile: Story = {
  args: { isServer: true, profileLabel: 'Server (89.39.121.224)' },
  play: Open.play,
};
