import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import LogoutButton from './LogoutButton';

const meta: Meta<typeof LogoutButton> = {
  title: 'Components/LogoutButton',
  component: LogoutButton,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div className="bg-gray-900 border border-gray-800 rounded px-4 py-2 flex items-center gap-6">
        <span className="font-bold text-cyan-400">⚙ CNC AI</span>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof LogoutButton>;

export const Default: Story = {};
