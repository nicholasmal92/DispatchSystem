import { Platform } from 'react-native';

export const Palette = {
  night: '#020617',
  slate: '#0f172a',
  panel: 'rgba(15, 23, 42, 0.78)',
  border: 'rgba(96, 165, 250, 0.18)',
  accent: '#60a5fa',
  accentStrong: '#22d3ee',
  success: '#34d399',
  warning: '#facc15',
  danger: '#f87171',
  textPrimary: '#f8fafc',
  textMuted: 'rgba(226, 232, 240, 0.72)',
};

export const Colors = {
  light: {
    text: Palette.textPrimary,
    background: Palette.night,
    surface: Palette.panel,
    tint: Palette.accent,
    icon: Palette.textMuted,
    tabIconDefault: Palette.textMuted,
    tabIconSelected: Palette.accent,
  },
  dark: {
    text: Palette.textPrimary,
    background: Palette.night,
    surface: Palette.panel,
    tint: Palette.accentStrong,
    icon: Palette.textMuted,
    tabIconDefault: Palette.textMuted,
    tabIconSelected: Palette.accentStrong,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "'Inter', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

const API_URL = "http://localhost:7000/api"; // Change if deploying (updated from 4000)

export async function getJobs() {
  const res = await fetch(`${API_URL}/jobs`);
  return res.json();
}

export async function createJob(job: any) {
  const res = await fetch(`${API_URL}/jobs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(job),
  });
  return res.json();
}

// Add similar functions for customers, drivers, trucks, etc.
