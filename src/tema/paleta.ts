export interface Palette {
  bg: string;
  surface: string;
  surface2: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  accentDoc: string;
  accentDocBg: string;
  accentPat: string;
  accentPatBg: string;
  success: string;
  danger: string;
  warning: string;
  warningBg: string;
}

export const LightPalette: Palette = {
  bg: '#FAFAFA',
  surface: '#FFFFFF',
  surface2: '#F3F3F1',
  border: '#E5E4E1',
  text: '#1C1C1A',
  textSecondary: '#5F5E5A',
  textMuted: '#9B9995',
  accentDoc: '#2F7DD1',
  accentDocBg: '#E6F1FB',
  accentPat: '#0F8F74',
  accentPatBg: '#E3F6F1',
  success: '#1F9D55',
  danger: '#D8373A',
  warning: '#C97A12',
  warningBg: '#FAECD9',
};

export const DarkPalette: Palette = {
  bg: '#17181A',
  surface: '#1F2023',
  surface2: '#26282B',
  border: '#34363A',
  text: '#F2F2F0',
  textSecondary: '#B7B6B2',
  textMuted: '#7C7B77',
  accentDoc: '#2F7DD1',
  accentDocBg: '#16324D',
  accentPat: '#0F8F74',
  accentPatBg: '#0E3329',
  success: '#1F9D55',
  danger: '#D8373A',
  warning: '#C97A12',
  warningBg: '#3A2C14',
};

export const ALARM_ICONS = ['🌸', '☀️', '⭐', '🌙', '💊', '❤️', '🔵', '🟣'] as const;

export const ALARM_COLORS = [
  '#E53935',
  '#1E88E5',
  '#43A047',
  '#8E24AA',
  '#FB8C00',
  '#D81B60',
  '#00ACC1',
  '#6D4C41',
] as const;
