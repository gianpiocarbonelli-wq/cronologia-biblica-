export type BibleTestament = 'Ebraiche' | 'Greche';

export interface BibleBookSpec {
  index: number; // 1 (Genesi) .. 66 (Rivelazione)
  name: string;
  abbr: string;
  testament: BibleTestament;
  chapters: number;
}

export type BibbiaMediaLinkType = 'adorazione_mattutina' | 'video' | 'link';

export type BibbiaMediaFilterType =
  | 'ALL'
  | 'adorazione_mattutina'
  | 'video'
  | 'multi_link';

export interface BibbiaTopicTag {
  id: string;
  label: string;
  color: string;
}

export interface BibbiaMediaLinkItem {
  id: string;
  type: BibbiaMediaLinkType;
  url: string;
  sourceDate?: string;
  title?: string;
  mainTheme?: string;
  keywords?: string;
  publicationRef?: string;
  duration?: string;
  speaker?: string;
}

export interface BibbiaMediaEntry {
  id: string;
  bookIndex: number; // 1..66
  bookName: string;
  chapter: number;
  verseStart: number;
  verseEnd?: number;
  referenceLabel: string;
  entryTitle?: string;
  sourceDate?: string;
  publicationRef?: string;
  duration?: string;
  speaker?: string;
  topicTags?: BibbiaTopicTag[];
  linkedVerses?: string;
  mainTheme?: string;
  keywords?: string;
  personalNotes?: string;
  links: BibbiaMediaLinkItem[];
  createdAt: string;
  updatedAt: string;
}
