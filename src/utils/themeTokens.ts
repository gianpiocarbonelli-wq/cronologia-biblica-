import type { CardColorKey } from '../types/timeline';

export interface NodeColorStyle {
  label: string;
  hex: string;
  nodeClass: string;
  dateTextClass: string;
  topAccentClass: string;
}

export const CARD_COLOR_MAP: Record<CardColorKey, NodeColorStyle> = {
  gold: {
    label: 'Oro Antico',
    hex: '#B45309',
    nodeClass: 'bg-[#B45309] ring-[#B45309]/20 dark:bg-[#D97706] dark:ring-[#D97706]/25',
    dateTextClass: 'text-[#92400E] dark:text-[#FBBF24]',
    topAccentClass: 'border-t-[#B45309] dark:border-t-[#D97706]',
  },
  lapis: {
    label: 'Blu Lapislazzuli',
    hex: '#1E3A8A',
    nodeClass: 'bg-[#1E3A8A] ring-[#1E3A8A]/20 dark:bg-[#3B82F6] dark:ring-[#3B82F6]/25',
    dateTextClass: 'text-[#1E3A8A] dark:text-[#93C5FD]',
    topAccentClass: 'border-t-[#1E3A8A] dark:border-t-[#3B82F6]',
  },
  bronze: {
    label: 'Bronzo Storico',
    hex: '#78350F',
    nodeClass: 'bg-[#78350F] ring-[#78350F]/20 dark:bg-[#B45309] dark:ring-[#B45309]/25',
    dateTextClass: 'text-[#78350F] dark:text-[#FCD34D]',
    topAccentClass: 'border-t-[#78350F] dark:border-t-[#B45309]',
  },
  terracotta: {
    label: 'Terracotta',
    hex: '#9A3412',
    nodeClass: 'bg-[#9A3412] ring-[#9A3412]/20 dark:bg-[#EA580C] dark:ring-[#EA580C]/25',
    dateTextClass: 'text-[#9A3412] dark:text-[#FDBA74]',
    topAccentClass: 'border-t-[#9A3412] dark:border-t-[#EA580C]',
  },
  forest: {
    label: 'Verde Cedro',
    hex: '#14532D',
    nodeClass: 'bg-[#14532D] ring-[#14532D]/20 dark:bg-[#22C55E] dark:ring-[#22C55E]/25',
    dateTextClass: 'text-[#14532D] dark:text-[#86EFAC]',
    topAccentClass: 'border-t-[#14532D] dark:border-t-[#22C55E]',
  },
  slate: {
    label: 'Ardesia',
    hex: '#475569',
    nodeClass: 'bg-[#475569] ring-[#475569]/20 dark:bg-[#94A3B8] dark:ring-[#94A3B8]/25',
    dateTextClass: 'text-[#334155] dark:text-[#CBD5E1]',
    topAccentClass: 'border-t-[#475569] dark:border-t-[#94A3B8]',
  },
};

export const TAG_COLOR_PRESETS = [
  { label: 'Oro', hex: '#B45309' },
  { label: 'Blu Scuro', hex: '#1E3A8A' },
  { label: 'Terracotta', hex: '#9A3412' },
  { label: 'Bronzo', hex: '#78350F' },
  { label: 'Verde', hex: '#14532D' },
  { label: 'Ardesia', hex: '#475569' },
  { label: 'Porpora', hex: '#6D28D9' },
];
