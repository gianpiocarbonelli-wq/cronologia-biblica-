export interface ArchivioVideoLink {
  id: string;
  url: string;
  label?: string;
}

export interface ArchivioTopicTag {
  id: string;
  label: string;
  color: string;
}

export interface ArchivioMediaCard {
  id: string;
  bookIndex: number; // 1..66
  bookName: string;
  chapter: number;
  verseStart: number;
  verseEnd?: number;
  referenceLabel: string;
  videoLinks: ArchivioVideoLink[];
  topicTags: ArchivioTopicTag[];
  fullDate?: string;
  title?: string;
  mainTheme?: string;
  keywords?: string;
  publicationRef?: string;
  duration?: string;
  speaker?: string;
  linkedVerses?: string;
  personalNote: string;
  createdAt: string;
  updatedAt: string;
}
