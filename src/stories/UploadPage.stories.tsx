import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import UploadPage from '@/app/upload/page';

const meta: Meta<typeof UploadPage> = {
  title: 'Pages/Upload',
  component: UploadPage,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof UploadPage>;

export const Empty: Story = {
  args: { initialResults: [] },
};

export const DragOver: Story = {
  args: {
    initialResults: [],
    initialDragging: true,
  },
};

export const WithResults: Story = {
  args: {
    initialResults: [
      {
        fileName: 'Siemens_840D_Parameter_Manual.pdf',
        fileId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        size: 4718592,
        status: 'ok',
      },
      {
        fileName: 'Fanuc_0iF_Maintenance.md',
        status: 'uploading',
      },
      {
        fileName: 'broken_file.docx',
        error: 'Unsupported file format',
        status: 'error',
      },
    ],
  },
};
