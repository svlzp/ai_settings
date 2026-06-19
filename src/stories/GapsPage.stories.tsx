import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import GapsPage from '@/app/gaps/page';

const meta: Meta<typeof GapsPage> = {
  title: 'Pages/Gaps',
  component: GapsPage,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof GapsPage>;

export const Default: Story = {};
