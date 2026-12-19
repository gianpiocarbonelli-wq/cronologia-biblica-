export type EraType = 'PRE_CREATION' | 'AEV' | 'EV' | 'FUTURE';

export type MacroEpoch =
  | 'Creazione e Antidiluviano'
  | 'Patriarchi e Legge'
  | 'Regni ed Esilio'
  | 'Era Messianica e Moderna'
  | 'Compimento Profetico';

export type MediaType = 'video' | 'image' | 'map' | 'link';

export interface MediaItem {
  id: string;
  type: MediaType;
  url: string;
  title: string;
}

export interface TagItem {
  id: string;
  label: string;
  color: string;
}

export type CardColorKey =
  | 'gold'
  | 'lapis'
  | 'bronze'
  | 'terracotta'
  | 'forest'
  | 'slate';

export interface TimelineEvent {
  id: string;
  title: string;
  era: EraType;
  year: number | null;
  endYear?: number | null;
  displayDateOverride?: string;
  isApproximate?: boolean;
  macroEpoch: MacroEpoch;
  customIntervalNote?: string;
  shortDescription: string;
  detailedDescription: string;
  scriptureRefs?: string;
  parallelInfo: string;
  charactersRoles?: string;
  placesItineraries?: string;
  calculationDetails?: string;
  worldCivilization?: string;
  worldHistoryContext?: string;
  archaeologyEvidence?: string;
  personalNotes: string;
  color: CardColorKey;
  tags: TagItem[];
  media: MediaItem[];
  isDefault?: boolean;
}

export type TimelineEditableDetailsPatch = Partial<
  Pick<
    TimelineEvent,
    | 'charactersRoles'
    | 'placesItineraries'
    | 'parallelInfo'
    | 'calculationDetails'
    | 'personalNotes'
  >
>;

export interface ComputedTimelineEvent extends TimelineEvent {
  sortKey: number;
  displayDate: string;
  yearsFromPrevious: number | null;
  previousEventTitle: string | null;
  yearsFromAdam: number | null;
}

export type ViewLayout = 'vertical' | 'horizontal';
export type ActiveMode =
  | 'timeline'
  | 'parallel'
  | 'quiz'
  | 'print'
  | 'media'
  | 'ricerche';

export interface AppPreferences {
  theme: 'light' | 'dark';
  layout: ViewLayout;
}
