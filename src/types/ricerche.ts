export type RicercheCategory =
  | 'mappe'
  | 'personaggi'
  | 'grafici'
  | 'descrizioni';

export type RicercheFilterCategory = RicercheCategory | 'ALL';

export interface RicercheTag {
  id: string;
  label: string;
  color: string;
}

export interface RicercheChartPoint {
  id: string;
  label: string;
  value: number;
  unit?: string;
  color?: string;
}

export interface RicercheImage {
  id: string;
  dataUrl: string;
  name: string;
  caption?: string;
  order: number;
}

export interface ConceptMapNode {
  id: string;
  title: string;
  description: string;
  /** Optional secondary image inside the annotation box (Base64 dataUrl or safe URL) */
  secondaryImage?: string;
  /** Card center position as percentage of canvas (0..100) */
  x: number;
  y: number;
  /** Arrow tip target position as percentage of canvas (0..100) */
  targetX: number;
  targetY: number;
  /** Optional per-node arrow color override (hex) */
  arrowColor?: string;
}

export interface ConceptMapData {
  /** Central main image (Base64 dataUrl or safe http/https URL) */
  centerImage?: string;
  centerImageName?: string;
  /** Scale percentage for the central image (50..180) */
  centerScale?: number;
  /** Horizontal pan offset percentage (-40..40) */
  centerOffsetX?: number;
  /** Vertical pan offset percentage (-40..40) */
  centerOffsetY?: number;
  /** Toggle interactive SVG arrows visibility */
  showArrows: boolean;
  /** Default hex color for arrows */
  arrowColor: string;
  /** Modular explanation boxes arranged around the central image */
  nodes: ConceptMapNode[];
}

export interface RicercheEntry {
  id: string;
  category: RicercheCategory;
  title: string;
  periodOrYear?: string;
  scriptureRefs?: string;
  keywords?: string;
  mediaUrl?: string;
  mediaCaption?: string;
  /** Immagini caricate direttamente in locale (compresse in data URL) */
  images?: RicercheImage[];
  /** Scheda Visuale con Mappa Concettuale e Annotazioni interattive */
  conceptMap?: ConceptMapData;
  sourceRef?: string;
  /** Mappe: regione, rotta o confini geografici */
  routeOrRegion?: string;
  /** Personaggi: ruolo principale o epoca di appartenenza */
  roleOrEpoch?: string;
  /** Personaggi: relazioni familiari, storiche o cronologiche */
  relations?: string;
  /** Grafici: serie di dati strutturati opzionali per diagramma a barre */
  chartPoints?: RicercheChartPoint[];
  /** Descrizioni: testo esteso, sintesi tematica, glossario o analisi */
  bodyText?: string;
  /** Collegamenti opzionali in sola lettura agli ID eventi della Cronologia */
  linkedEventIds?: string[];
  /** Nota libera sulle connessioni con eventi o periodi */
  linkedEventsNote?: string;
  personalNotes: string;
  tags: RicercheTag[];
  createdAt: string;
  updatedAt: string;
}

export interface RicercheCategoryMeta {
  id: RicercheCategory;
  label: string;
  shortDesc: string;
  emptyTitle: string;
  emptyHint: string;
  accentHex: string;
  topHairlineClass: string;
  activeTabClass: string;
  textAccentClass: string;
  washClass: string;
}
