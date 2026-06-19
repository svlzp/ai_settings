export type ProfileKey = 'local' | 'server';

export interface OwuiProfile {
  base: string;
  email: string;
  password: string;
  kbId: string;
  label: string;
}

export const PROFILES: Record<ProfileKey, OwuiProfile> = {
  local: {
    base: process.env.OWUI_BASE_LOCAL ?? 'http://localhost:3000',
    email: process.env.OWUI_EMAIL ?? '',
    password: process.env.OWUI_PASSWORD ?? '',
    kbId: process.env.KB_ID ?? '',
    label: 'Local',
  },
  server: {
    base: process.env.OWUI_BASE_SERVER ?? 'http://89.39.121.224:8080',
    email: process.env.OWUI_EMAIL_SERVER ?? process.env.OWUI_EMAIL ?? '',
    password: process.env.OWUI_PASSWORD_SERVER ?? process.env.OWUI_PASSWORD ?? '',
    kbId: process.env.KB_ID_SERVER ?? process.env.KB_ID ?? '',
    label: 'Server (89.39.121.224)',
  },
};

export const PROFILE_COOKIE = 'owui_profile';
export const CNC_MODEL = process.env.CNC_MODEL ?? 'cnc-expert';
export const CNC_VISION_MODEL = 'cnc-expert-vision';
