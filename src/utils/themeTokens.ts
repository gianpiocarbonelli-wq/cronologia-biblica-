import type { CardColorKey, MacroEpoch } from '../types/timeline';

export interface NodeColorStyle {
  label: string;
  hex: string;
  nodeClass: string;
  dateTextClass: string;
  topAccentClass: string;
}

export interface EpochVisualStyle {
  dotHex: string;
  bandSurfaceClass: string;
  rowWashClass: string;
  topHairlineClass: string;
  activeFilterClass: string;
  idleFilterHoverClass: string;
}

export const EPOCH_THEME_MAP: Record<MacroEpoch, EpochVisualStyle> = {
  'Creazione e Antidiluviano': {
    dotHex: '#1E3A8A',
    bandSurfaceClass:
      'bg-gradient-to-r from-[#1E3A8A]/[0.08] via-[#FFFFFF]/95 to-[#1E3A8A]/[0.03] border-[#1E3A8A]/20 text-[#1C1917] dark:from-[#3B82F6]/[0.14] dark:via-[#161B22] dark:to-[#3B82F6]/[0.05] dark:border-[#60A5FA]/25 dark:text-[#F3F0E8]',
    rowWashClass:
      'bg-gradient-to-r from-[#1E3A8A]/[0.035] via-transparent to-[#1E3A8A]/[0.015] dark:from-[#3B82F6]/[0.055] dark:via-transparent dark:to-[#3B82F6]/[0.02]',
    topHairlineClass: 'border-t-2 border-t-[#1E3A8A]/80 dark:border-t-[#60A5FA]/80',
    activeFilterClass:
      'border-[#1E3A8A]/65 bg-[#1E3A8A]/10 text-[#1E3A8A] shadow-xs dark:border-[#60A5FA]/60 dark:bg-[#3B82F6]/15 dark:text-[#93C5FD]',
    idleFilterHoverClass:
      'hover:border-[#1E3A8A]/45 dark:hover:border-[#60A5FA]/45',
  },
  'Patriarchi e Legge': {
    dotHex: '#B45309',
    bandSurfaceClass:
      'bg-gradient-to-r from-[#B45309]/[0.08] via-[#FFFFFF]/95 to-[#B45309]/[0.03] border-[#B45309]/25 text-[#1C1917] dark:from-[#D97706]/[0.14] dark:via-[#161B22] dark:to-[#D97706]/[0.05] dark:border-[#FBBF24]/25 dark:text-[#F3F0E8]',
    rowWashClass:
      'bg-gradient-to-r from-[#B45309]/[0.04] via-transparent to-[#B45309]/[0.015] dark:from-[#D97706]/[0.055] dark:via-transparent dark:to-[#D97706]/[0.02]',
    topHairlineClass: 'border-t-2 border-t-[#B45309]/80 dark:border-t-[#FBBF24]/80',
    activeFilterClass:
      'border-[#B45309]/65 bg-[#B45309]/10 text-[#92400E] shadow-xs dark:border-[#FBBF24]/60 dark:bg-[#D97706]/15 dark:text-[#FCD34D]',
    idleFilterHoverClass:
      'hover:border-[#B45309]/45 dark:hover:border-[#FBBF24]/45',
  },
  'Regni ed Esilio': {
    dotHex: '#9A3412',
    bandSurfaceClass:
      'bg-gradient-to-r from-[#9A3412]/[0.08] via-[#FFFFFF]/95 to-[#9A3412]/[0.03] border-[#9A3412]/25 text-[#1C1917] dark:from-[#EA580C]/[0.14] dark:via-[#161B22] dark:to-[#EA580C]/[0.05] dark:border-[#FB923C]/25 dark:text-[#F3F0E8]',
    rowWashClass:
      'bg-gradient-to-r from-[#9A3412]/[0.035] via-transparent to-[#9A3412]/[0.015] dark:from-[#EA580C]/[0.055] dark:via-transparent dark:to-[#EA580C]/[0.02]',
    topHairlineClass: 'border-t-2 border-t-[#9A3412]/80 dark:border-t-[#FB923C]/80',
    activeFilterClass:
      'border-[#9A3412]/65 bg-[#9A3412]/10 text-[#9A3412] shadow-xs dark:border-[#FB923C]/60 dark:bg-[#EA580C]/15 dark:text-[#FDBA74]',
    idleFilterHoverClass:
      'hover:border-[#9A3412]/45 dark:hover:border-[#FB923C]/45',
  },
  'Era Messianica e Moderna': {
    dotHex: '#14532D',
    bandSurfaceClass:
      'bg-gradient-to-r from-[#14532D]/[0.08] via-[#FFFFFF]/95 to-[#14532D]/[0.03] border-[#14532D]/25 text-[#1C1917] dark:from-[#10B981]/[0.14] dark:via-[#161B22] dark:to-[#10B981]/[0.05] dark:border-[#34D399]/25 dark:text-[#F3F0E8]',
    rowWashClass:
      'bg-gradient-to-r from-[#14532D]/[0.035] via-transparent to-[#14532D]/[0.015] dark:from-[#10B981]/[0.05] dark:via-transparent dark:to-[#10B981]/[0.02]',
    topHairlineClass: 'border-t-2 border-t-[#14532D]/80 dark:border-t-[#34D399]/80',
    activeFilterClass:
      'border-[#14532D]/65 bg-[#14532D]/10 text-[#14532D] shadow-xs dark:border-[#34D399]/60 dark:bg-[#10B981]/15 dark:text-[#6EE7B7]',
    idleFilterHoverClass:
      'hover:border-[#14532D]/45 dark:hover:border-[#34D399]/45',
  },
  'Compimento Profetico': {
    dotHex: '#0F766E',
    bandSurfaceClass:
      'bg-gradient-to-r from-[#0F766E]/[0.08] via-[#FFFFFF]/95 to-[#0F766E]/[0.03] border-[#0F766E]/25 text-[#1C1917] dark:from-[#14B8A6]/[0.14] dark:via-[#161B22] dark:to-[#14B8A6]/[0.05] dark:border-[#2DD4BF]/25 dark:text-[#F3F0E8]',
    rowWashClass:
      'bg-gradient-to-r from-[#0F766E]/[0.035] via-transparent to-[#0F766E]/[0.015] dark:from-[#14B8A6]/[0.05] dark:via-transparent dark:to-[#14B8A6]/[0.02]',
    topHairlineClass: 'border-t-2 border-t-[#0F766E]/80 dark:border-t-[#2DD4BF]/80',
    activeFilterClass:
      'border-[#0F766E]/65 bg-[#0F766E]/10 text-[#0F766E] shadow-xs dark:border-[#2DD4BF]/60 dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]',
    idleFilterHoverClass:
      'hover:border-[#0F766E]/45 dark:hover:border-[#2DD4BF]/45',
  },
};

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
