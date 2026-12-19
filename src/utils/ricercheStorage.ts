import type {
  ConceptMapData,
  ConceptMapNode,
  RicercheCategory,
  RicercheCategoryMeta,
  RicercheChartPoint,
  RicercheEntry,
  RicercheFilterCategory,
  RicercheImage,
  RicercheTag,
} from '../types/ricerche';

export const RICERCHE_STORAGE_KEY = 'cronologia_ricerche_db_v1';
export const RICERCHE_UNDO_SNAPSHOT_KEY = 'cronologia_ricerche_undo_v1';

export const RICERCHE_CATEGORIES: RicercheCategoryMeta[] = [
  {
    id: 'mappe',
    label: 'Mappe',
    shortDesc: 'Luoghi, rotte, confini ed epoche geografiche',
    emptyTitle: 'Nessuna mappa salvata',
    emptyHint:
      'Cataloga luoghi biblici, itinerari di viaggio, confini imperiali o link a mappe storiche.',
    accentHex: '#0F766E',
    topHairlineClass:
      'border-t-2 border-t-[#0F766E]/80 dark:border-t-[#2DD4BF]/80',
    activeTabClass:
      'border-[#0F766E]/60 bg-[#0F766E]/10 text-[#0F766E] dark:border-[#2DD4BF]/55 dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]',
    textAccentClass: 'text-[#0F766E] dark:text-[#5EEAD4]',
    washClass:
      'bg-gradient-to-r from-[#0F766E]/[0.05] via-transparent to-transparent dark:from-[#14B8A6]/[0.08]',
  },
  {
    id: 'personaggi',
    label: 'Personaggi',
    shortDesc: 'Schede biografiche, ruoli, epoche e relazioni',
    emptyTitle: 'Nessun personaggio salvato',
    emptyHint:
      'Crea profili biografici e cronologici collegati a riferimenti scritturali ed eventi della cronologia.',
    accentHex: '#1E3A8A',
    topHairlineClass:
      'border-t-2 border-t-[#1E3A8A]/80 dark:border-t-[#60A5FA]/80',
    activeTabClass:
      'border-[#1E3A8A]/60 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/55 dark:bg-[#3B82F6]/15 dark:text-[#93C5FD]',
    textAccentClass: 'text-[#1E3A8A] dark:text-[#93C5FD]',
    washClass:
      'bg-gradient-to-r from-[#1E3A8A]/[0.05] via-transparent to-transparent dark:from-[#3B82F6]/[0.08]',
  },
  {
    id: 'grafici',
    label: 'Grafici',
    shortDesc: 'Schemi, confronti temporali, proporzioni e diagrammi',
    emptyTitle: 'Nessun grafico salvato',
    emptyHint:
      'Aggiungi link/immagini di schemi oppure inserisci valori strutturati per visualizzare barre comparative.',
    accentHex: '#B45309',
    topHairlineClass:
      'border-t-2 border-t-[#B45309]/80 dark:border-t-[#FBBF24]/80',
    activeTabClass:
      'border-[#B45309]/60 bg-[#B45309]/10 text-[#92400E] dark:border-[#FBBF24]/55 dark:bg-[#D97706]/15 dark:text-[#FCD34D]',
    textAccentClass: 'text-[#92400E] dark:text-[#FCD34D]',
    washClass:
      'bg-gradient-to-r from-[#B45309]/[0.05] via-transparent to-transparent dark:from-[#D97706]/[0.08]',
  },
  {
    id: 'descrizioni',
    label: 'Descrizioni',
    shortDesc: 'Approfondimenti testuali, sintesi tematiche e glossari',
    emptyTitle: 'Nessuna descrizione salvata',
    emptyHint:
      'Raccogli appunti estesi, studi tematici, voci di glossario o sintesi esegetiche con parole chiave.',
    accentHex: '#9A3412',
    topHairlineClass:
      'border-t-2 border-t-[#9A3412]/80 dark:border-t-[#FB923C]/80',
    activeTabClass:
      'border-[#9A3412]/60 bg-[#9A3412]/10 text-[#9A3412] dark:border-[#FB923C]/55 dark:bg-[#EA580C]/15 dark:text-[#FDBA74]',
    textAccentClass: 'text-[#9A3412] dark:text-[#FDBA74]',
    washClass:
      'bg-gradient-to-r from-[#9A3412]/[0.05] via-transparent to-transparent dark:from-[#EA580C]/[0.08]',
  },
];

export const RICERCHE_CATEGORY_MAP: Record<
  RicercheCategory,
  RicercheCategoryMeta
> = {
  mappe: RICERCHE_CATEGORIES[0],
  personaggi: RICERCHE_CATEGORIES[1],
  grafici: RICERCHE_CATEGORIES[2],
  descrizioni: RICERCHE_CATEGORIES[3],
};

export const RICERCHE_TAG_COLORS = [
  { label: 'Blu Inchiostro', hex: '#1E3A8A' },
  { label: 'Ottanio', hex: '#0F766E' },
  { label: 'Ocra', hex: '#B45309' },
  { label: 'Terracotta', hex: '#9A3412' },
  { label: 'Salvia', hex: '#14532D' },
  { label: 'Ardesia', hex: '#475569' },
];

export function isValidRicercheCategory(
  value: unknown
): value is RicercheCategory {
  return (
    value === 'mappe' ||
    value === 'personaggi' ||
    value === 'grafici' ||
    value === 'descrizioni'
  );
}

export function isSafeExternalUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isLikelyImageUrl(value?: string): boolean {
  if (!value || !isSafeExternalUrl(value)) return false;
  try {
    const parsed = new URL(value.trim());
    return /\.(png|jpe?g|webp|gif|svg|avif)$/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

const SAFE_IMAGE_DATA_URL_RE =
  /^data:image\/(?:png|jpe?g|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/i;

export function isSafeImageDataUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  return SAFE_IMAGE_DATA_URL_RE.test(trimmed);
}

function sanitizeImages(raw: unknown): RicercheImage[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const collected: RicercheImage[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i] as Partial<RicercheImage> | null;
    if (!item || typeof item !== 'object') continue;
    const rawDataUrl = typeof item.dataUrl === 'string' ? item.dataUrl.trim() : '';
    if (!rawDataUrl || !isSafeImageDataUrl(rawDataUrl)) continue;
    const id = sanitizeOptionalString(item.id) ?? `rimg_${i}_${Date.now()}`;
    const name = sanitizeOptionalString(item.name) ?? `immagine-${i + 1}`;
    const caption = sanitizeOptionalString(item.caption);
    const rawOrder: unknown = item.order;
    const order =
      typeof rawOrder === 'number' && Number.isFinite(rawOrder) ? rawOrder : i;
    collected.push({
      id,
      dataUrl: rawDataUrl,
      name,
      ...(caption ? { caption } : {}),
      order,
    });
  }
  if (collected.length === 0) return undefined;
  collected.sort((a, b) => a.order - b.order);
  return collected.map((img, idx) => ({ ...img, order: idx }));
}

function sanitizeImageRef(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (isSafeImageDataUrl(trimmed) || isSafeExternalUrl(trimmed)) {
    return trimmed;
  }
  return undefined;
}

function clampCoord(raw: unknown, fallback: number, min = 4, max = 96): number {
  const num =
    typeof raw === 'number'
      ? raw
      : typeof raw === 'string' && raw.trim() !== ''
      ? Number(raw)
      : NaN;
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Number(num.toFixed(2))));
}

function sanitizeHexColor(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(trimmed) ? trimmed : undefined;
}

function sanitizeConceptMap(raw: unknown): ConceptMapData | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const rawNodes = Array.isArray(obj.nodes) ? obj.nodes : [];
  const nodes: ConceptMapNode[] = [];

  for (let i = 0; i < rawNodes.length; i++) {
    const item = rawNodes[i] as Partial<ConceptMapNode> | null;
    if (!item || typeof item !== 'object') continue;
    const id = sanitizeOptionalString(item.id) ?? `cmnode_${i}_${Date.now()}`;
    const title = typeof item.title === 'string' ? item.title : `Dettaglio ${i + 1}`;
    const description = typeof item.description === 'string' ? item.description : '';
    const secondaryImage = sanitizeImageRef(item.secondaryImage);
    const arrowColor = sanitizeHexColor(item.arrowColor);
    nodes.push({
      id,
      title,
      description,
      ...(secondaryImage ? { secondaryImage } : {}),
      x: clampCoord(item.x, 50, 4, 96),
      y: clampCoord(item.y, 50, 4, 96),
      targetX: clampCoord(item.targetX, 50, 4, 96),
      targetY: clampCoord(item.targetY, 50, 4, 96),
      ...(arrowColor ? { arrowColor } : {}),
    });
  }

  const centerImage = sanitizeImageRef(obj.centerImage);
  const centerImageName = sanitizeOptionalString(obj.centerImageName);
  const arrowColor = sanitizeHexColor(obj.arrowColor) ?? '#1E3A8A';
  const showArrows =
    typeof obj.showArrows === 'boolean' ? obj.showArrows : true;
  const centerScale = clampCoord(obj.centerScale, 100, 50, 180);
  const centerOffsetX = clampCoord(obj.centerOffsetX, 0, -40, 40);
  const centerOffsetY = clampCoord(obj.centerOffsetY, 0, -40, 40);

  if (!centerImage && nodes.length === 0) return undefined;

  return {
    ...(centerImage ? { centerImage } : {}),
    ...(centerImageName ? { centerImageName } : {}),
    centerScale,
    centerOffsetX,
    centerOffsetY,
    showArrows,
    arrowColor,
    nodes,
  };
}

function sanitizeOptionalString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function sanitizeTags(raw: unknown): RicercheTag[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: RicercheTag[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i] as Partial<RicercheTag> | null;
    if (!item || typeof item !== 'object') continue;
    const label = sanitizeOptionalString(item.label);
    if (!label) continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const color =
      typeof item.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(item.color.trim())
        ? item.color.trim()
        : '#475569';
    const id = sanitizeOptionalString(item.id) ?? `rtag_${i}_${key.replace(/\W+/g, '_')}`;
    result.push({ id, label, color });
  }
  return result;
}

function sanitizeChartPoints(raw: unknown): RicercheChartPoint[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const points: RicercheChartPoint[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i] as Partial<RicercheChartPoint> | null;
    if (!item || typeof item !== 'object') continue;
    const label = sanitizeOptionalString(item.label);
    const rawValue: unknown = item.value;
    const numericValue =
      typeof rawValue === 'number'
        ? rawValue
        : typeof rawValue === 'string' && rawValue.trim() !== ''
        ? Number(rawValue)
        : NaN;
    if (!label || !Number.isFinite(numericValue)) continue;
    const unit = sanitizeOptionalString(item.unit);
    const color =
      typeof item.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(item.color.trim())
        ? item.color.trim()
        : undefined;
    points.push({
      id: sanitizeOptionalString(item.id) ?? `cpt_${i}`,
      label,
      value: numericValue,
      ...(unit ? { unit } : {}),
      ...(color ? { color } : {}),
    });
  }
  return points.length > 0 ? points : undefined;
}

function sanitizeStringArray(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const cleaned = Array.from(
    new Set(
      raw
        .filter((item): item is string => typeof item === 'string')
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
  return cleaned.length > 0 ? cleaned : undefined;
}

export function normalizeRicercheEntry(
  raw: unknown,
  fallbackIndex = 0
): RicercheEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!isValidRicercheCategory(obj.category)) return null;
  const title = sanitizeOptionalString(obj.title);
  if (!title) return null;

  const nowIso = new Date().toISOString();
  const id =
    sanitizeOptionalString(obj.id) ?? `ricerca_${Date.now()}_${fallbackIndex}`;
  const rawUrl = sanitizeOptionalString(obj.mediaUrl);
  const mediaUrl = rawUrl && isSafeExternalUrl(rawUrl) ? rawUrl : undefined;

  const periodOrYear = sanitizeOptionalString(obj.periodOrYear);
  const scriptureRefs = sanitizeOptionalString(obj.scriptureRefs);
  const keywords = sanitizeOptionalString(obj.keywords);
  const mediaCaption = sanitizeOptionalString(obj.mediaCaption);
  const sourceRef = sanitizeOptionalString(obj.sourceRef);
  const routeOrRegion = sanitizeOptionalString(obj.routeOrRegion);
  const roleOrEpoch = sanitizeOptionalString(obj.roleOrEpoch);
  const relations = sanitizeOptionalString(obj.relations);
  const chartPoints = sanitizeChartPoints(obj.chartPoints);
  const bodyText = sanitizeOptionalString(obj.bodyText);
  const linkedEventIds = sanitizeStringArray(obj.linkedEventIds);
  const linkedEventsNote = sanitizeOptionalString(obj.linkedEventsNote);
  const images = sanitizeImages(obj.images);
  const conceptMap = sanitizeConceptMap(obj.conceptMap);

  return {
    id,
    category: obj.category,
    title,
    ...(periodOrYear ? { periodOrYear } : {}),
    ...(scriptureRefs ? { scriptureRefs } : {}),
    ...(keywords ? { keywords } : {}),
    ...(mediaUrl ? { mediaUrl } : {}),
    ...(mediaCaption ? { mediaCaption } : {}),
    ...(images ? { images } : {}),
    ...(conceptMap ? { conceptMap } : {}),
    ...(sourceRef ? { sourceRef } : {}),
    ...(routeOrRegion ? { routeOrRegion } : {}),
    ...(roleOrEpoch ? { roleOrEpoch } : {}),
    ...(relations ? { relations } : {}),
    ...(chartPoints ? { chartPoints } : {}),
    ...(bodyText ? { bodyText } : {}),
    ...(linkedEventIds ? { linkedEventIds } : {}),
    ...(linkedEventsNote ? { linkedEventsNote } : {}),
    personalNotes: typeof obj.personalNotes === 'string' ? obj.personalNotes : '',
    tags: sanitizeTags(obj.tags),
    createdAt: sanitizeOptionalString(obj.createdAt) ?? nowIso,
    updatedAt: sanitizeOptionalString(obj.updatedAt) ?? nowIso,
  };
}

export function loadRicercheEntries(): {
  entries: RicercheEntry[];
  error: string | null;
} {
  try {
    const raw = localStorage.getItem(RICERCHE_STORAGE_KEY);
    if (!raw) return { entries: [], error: null };
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray(parsed.entries)
      ? parsed.entries
      : null;
    if (!list) {
      return {
        entries: [],
        error:
          'I dati salvati di Ricerche non sono nel formato previsto. Nessun dato della Cronologia è stato modificato.',
      };
    }
    const entries: RicercheEntry[] = [];
    for (let i = 0; i < list.length; i++) {
      const normalized = normalizeRicercheEntry(list[i], i);
      if (normalized) entries.push(normalized);
    }
    return { entries, error: null };
  } catch {
    return {
      entries: [],
      error:
        'Impossibile leggere i dati locali della sezione Ricerche. Nessun dato della Cronologia è stato modificato.',
    };
  }
}

export function saveRicercheEntries(entries: RicercheEntry[]): {
  ok: boolean;
  error: string | null;
} {
  try {
    localStorage.setItem(RICERCHE_STORAGE_KEY, JSON.stringify(entries));
    return { ok: true, error: null };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    return {
      ok: false,
      error: isQuota
        ? 'Spazio di archiviazione del browser esaurito: scarica un backup JSON di Ricerche e rimuovi alcune immagini pesanti o schede superflue.'
        : 'Errore durante il salvataggio locale della sezione Ricerche.',
    };
  }
}

export function saveRicercheUndoSnapshot(entries: RicercheEntry[]): void {
  try {
    localStorage.setItem(RICERCHE_UNDO_SNAPSHOT_KEY, JSON.stringify(entries));
  } catch {
    // Ignore undo snapshot quota errors cleanly
  }
}

export function loadRicercheUndoSnapshot(): RicercheEntry[] | null {
  try {
    const raw = localStorage.getItem(RICERCHE_UNDO_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const result: RicercheEntry[] = [];
    for (let i = 0; i < parsed.length; i++) {
      const normalized = normalizeRicercheEntry(parsed[i], i);
      if (normalized) result.push(normalized);
    }
    return result;
  } catch {
    return null;
  }
}

export function clearRicercheUndoSnapshot(): void {
  try {
    localStorage.removeItem(RICERCHE_UNDO_SNAPSHOT_KEY);
  } catch {
    // Ignore safely
  }
}

export function validateImportedRicercheJson(
  payload: unknown
): { ok: true; entries: RicercheEntry[] } | { ok: false; error: string } {
  const rawList = Array.isArray(payload)
    ? payload
    : payload &&
      typeof payload === 'object' &&
      Array.isArray((payload as { entries?: unknown }).entries)
    ? (payload as { entries: unknown[] }).entries
    : null;

  if (!rawList) {
    return {
      ok: false,
      error:
        'Il file JSON deve essere un elenco di schede o un backup valido di Ricerche ({ entries: [...] }).',
    };
  }

  const entries: RicercheEntry[] = [];
  for (let i = 0; i < rawList.length; i++) {
    const normalized = normalizeRicercheEntry(rawList[i], i);
    if (!normalized) {
      return {
        ok: false,
        error: `La scheda #${i + 1} non è valida: controlla che abbia una categoria tra mappe, personaggi, grafici, descrizioni e un titolo.`,
      };
    }
    entries.push(normalized);
  }

  return { ok: true, entries };
}

export function filterRicercheEntries(
  entries: RicercheEntry[],
  options: {
    category: RicercheFilterCategory;
    query: string;
    tagLabel: string | 'ALL';
    eventTitleLookup?: Map<string, string>;
  }
): RicercheEntry[] {
  const q = options.query.trim().toLowerCase();
  const tagFilter =
    options.tagLabel !== 'ALL' ? options.tagLabel.trim().toLowerCase() : null;

  return entries
    .filter((entry) => {
      if (options.category !== 'ALL' && entry.category !== options.category) {
        return false;
      }
      if (
        tagFilter &&
        !entry.tags.some((t) => t.label.toLowerCase() === tagFilter)
      ) {
        return false;
      }
      if (!q) return true;

      const linkedTitles = (entry.linkedEventIds ?? [])
        .map((id) => options.eventTitleLookup?.get(id) ?? '')
        .join(' ');
      const chartText = (entry.chartPoints ?? [])
        .map((pt) => `${pt.label} ${pt.value} ${pt.unit ?? ''}`)
        .join(' ');
      const imagesText = (entry.images ?? [])
        .map((img) => `${img.name} ${img.caption ?? ''}`)
        .join(' ');
      const conceptMapText = entry.conceptMap
        ? [
            entry.conceptMap.centerImageName ?? '',
            ...entry.conceptMap.nodes.map(
              (node) => `${node.title} ${node.description}`
            ),
          ].join(' ')
        : '';
      const haystack = [
        RICERCHE_CATEGORY_MAP[entry.category].label,
        entry.title,
        entry.periodOrYear ?? '',
        entry.scriptureRefs ?? '',
        entry.keywords ?? '',
        entry.mediaUrl ?? '',
        entry.mediaCaption ?? '',
        imagesText,
        conceptMapText,
        entry.sourceRef ?? '',
        entry.routeOrRegion ?? '',
        entry.roleOrEpoch ?? '',
        entry.relations ?? '',
        entry.bodyText ?? '',
        entry.linkedEventsNote ?? '',
        linkedTitles,
        chartText,
        entry.personalNotes,
        entry.tags.map((t) => t.label).join(' '),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
