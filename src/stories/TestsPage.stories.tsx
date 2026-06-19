import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import TestsPage from '@/app/tests/page';

const meta: Meta<typeof TestsPage> = {
  title: 'Pages/Tests',
  component: TestsPage,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof TestsPage>;

export const Empty: Story = {
  args: { initialResults: [] },
};

export const WithResults: Story = {
  args: {
    initialResults: [
      {
        question: 'Что означает PS0029 alarm на Fanuc 0i?',
        answer:
          'PS0029 — ошибка программирования: попытка задать подачу 0 при включённом режиме G94/G95. Необходимо указать значение F (F100, F0.3 и т.д.) перед выполнением движения.',
        elapsed: 4.2,
        status: 'ok',
      },
      {
        question: 'Что делает параметр 1023 на Fanuc?',
        answer: 'Параметр 1023 задаёт серво-ось для каждой управляемой оси ЧПУ.',
        elapsed: 3.1,
        status: 'ok',
      },
      {
        question: 'Siemens 828D параметры',
        error: 'Документация по Siemens 828D отсутствует в KB',
        elapsed: 8.5,
        status: 'error',
      },
    ],
  },
};

export const Pending: Story = {
  args: {
    initialResults: [
      {
        question: 'Как работает цикл G76 на Fanuc?',
        status: 'pending',
      },
    ],
  },
};
