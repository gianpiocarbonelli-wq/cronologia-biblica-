import type {
  ComputedTimelineEvent,
  EraType,
  MacroEpoch,
  MediaItem,
  MediaType,
  TimelineEvent,
} from '../types/timeline';

export const ADAM_CREATION_YEAR_AEV = 4026;
export const ADAM_CREATION_LINEAR = -ADAM_CREATION_YEAR_AEV + 1; // -4025

export const MACRO_EPOCHS: MacroEpoch[] = [
  'Creazione e Antidiluviano',
  'Patriarchi e Legge',
  'Regni ed Esilio',
  'Era Messianica e Moderna',
  'Compimento Profetico',
];

/**
 * Formats an integer with Italian thousands dot separator (e.g. 6014 -> "6.014").
 */
export function formatItalianNumber(value: number): string {
  const absInt = Math.round(Math.abs(value));
  const formatted = absInt.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return value < 0 ? `-${formatted}` : formatted;
}

/**
 * Converts a historical year and era to a continuous linear coordinate
 * WITHOUT Year Zero (1 a.E.V. -> 0, 1 E.V. -> 1).
 */
export function toLinearYear(era: EraType, year: number | null): number {
  if (era === 'PRE_CREATION') {
    return Number.NEGATIVE_INFINITY;
  }
  if (era === 'FUTURE') {
    return Number.POSITIVE_INFINITY;
  }
  const safeYear =
    year != null && Number.isFinite(year) ? Math.max(1, Math.round(year)) : 1;
  if (era === 'AEV') {
    return -safeYear + 1;
  }
  return safeYear;
}

/**
 * Extracts a numeric starting year from an explicit a.E.V. / E.V. display string
 * (e.g. "ca. 100 E.V.", "1497-1499 E.V.", "1818/1819 E.V.", "1895 (nel file 1985) E.V.")
 * while keeping non-era strings like "25 iyyar" strictly undated (null).
 */
export function parseYearFromDisplayDate(
  era: EraType,
  displayDateOverride?: string
): number | null {
  if ((era !== 'AEV' && era !== 'EV') || !displayDateOverride) {
    return null;
  }
  const trimmed = displayDateOverride.trim();
  if (!/(?:a\.)?E\.V\./i.test(trimmed)) {
    return null;
  }
  const match = trimmed.match(/(?:ca\.|a\.|d\.)?\s*(\d{1,5})/i);
  if (!match) {
    return null;
  }
  const parsed = Number(match[1]);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }
  return Math.round(parsed);
}

/**
 * Formats the display date string for an event.
 */
export function formatEventDate(
  era: EraType,
  year: number | null,
  endYear?: number | null,
  isApproximate?: boolean,
  displayDateOverride?: string
): string {
  if (displayDateOverride && displayDateOverride.trim()) {
    return displayDateOverride.trim();
  }
  if (era === 'PRE_CREATION') {
    return 'Pre-4026 a.E.V.';
  }
  if (era === 'FUTURE') {
    return 'Futuro / Compimento';
  }
  const eraSuffix = era === 'AEV' ? 'a.E.V.' : 'E.V.';
  const safeYear = Math.max(1, Math.round(year ?? 1));
  const approx = isApproximate ? ' ca.' : '';

  if (endYear != null && endYear > 0 && endYear !== safeYear) {
    return `${safeYear} – ${Math.round(endYear)} ${eraSuffix}${approx}`;
  }
  return `${safeYear} ${eraSuffix}${approx}`;
}

function getEffectiveNumericYear(ev: TimelineEvent): number | null {
  if (ev.era === 'PRE_CREATION' || ev.era === 'FUTURE') {
    return null;
  }
  if (ev.year != null && Number.isFinite(ev.year) && ev.year > 0) {
    return Math.round(ev.year);
  }
  return parseYearFromDisplayDate(ev.era, ev.displayDateOverride);
}

function getChronologicalSortKey(ev: TimelineEvent): number {
  if (ev.era === 'PRE_CREATION') {
    return Number.NEGATIVE_INFINITY;
  }
  if (ev.era === 'FUTURE') {
    return Number.POSITIVE_INFINITY;
  }
  const effectiveYear = getEffectiveNumericYear(ev);
  if (effectiveYear == null) {
    return Number.MAX_SAFE_INTEGER;
  }
  return toLinearYear(ev.era, effectiveYear);
}

function getDatePrefixRank(displayDateOverride?: string): number {
  const trimmed = (displayDateOverride ?? '').trim();
  if (/^a\.\s*/i.test(trimmed)) return -1;
  if (/^d\.\s*/i.test(trimmed)) return 1;
  return 0;
}

/**
 * Sorts events strictly in chronological order (Pre-creation -> descending a.E.V. -> ascending E.V. -> undated -> Future)
 * and dynamically recalculates elapsed years from the preceding dated event
 * and from the Creation of Adam (4026 a.E.V.).
 */
export function sortAndComputeTimeline(
  events: TimelineEvent[]
): ComputedTimelineEvent[] {
  const sorted = [...events].sort((a, b) => {
    const keyA = getChronologicalSortKey(a);
    const keyB = getChronologicalSortKey(b);
    if (keyA !== keyB) {
      return keyA - keyB;
    }
    const endA =
      a.endYear != null && Number.isFinite(a.endYear) && a.endYear > 0
        ? toLinearYear(a.era, a.endYear)
        : keyA;
    const endB =
      b.endYear != null && Number.isFinite(b.endYear) && b.endYear > 0
        ? toLinearYear(b.era, b.endYear)
        : keyB;
    if (endA !== endB) {
      return endA - endB;
    }
    const prefixRankA = getDatePrefixRank(a.displayDateOverride);
    const prefixRankB = getDatePrefixRank(b.displayDateOverride);
    if (prefixRankA !== prefixRankB) {
      return prefixRankA - prefixRankB;
    }
    return a.title.localeCompare(b.title, 'it');
  });

  const adamEvent = sorted.find((ev) => ev.id === 'adam-creation');
  const adamLinear =
    adamEvent &&
    (adamEvent.era === 'AEV' || adamEvent.era === 'EV') &&
    adamEvent.year != null &&
    Number.isFinite(adamEvent.year)
      ? toLinearYear(adamEvent.era, adamEvent.year)
      : ADAM_CREATION_LINEAR;

  let lastDatedLinear: number | null = null;
  let lastDatedTitle: string | null = null;

  return sorted.map((ev) => {
    const effectiveYear = getEffectiveNumericYear(ev);
    const isFinitePoint =
      (ev.era === 'AEV' || ev.era === 'EV') &&
      effectiveYear != null &&
      Number.isFinite(effectiveYear) &&
      effectiveYear > 0;
    const sortKey = isFinitePoint
      ? toLinearYear(ev.era, effectiveYear)
      : ev.era === 'PRE_CREATION'
      ? Number.NEGATIVE_INFINITY
      : Number.POSITIVE_INFINITY;

    let yearsFromPrevious: number | null = null;
    let previousEventTitle: string | null = null;
    let yearsFromAdam: number | null = null;

    if (isFinitePoint) {
      if (lastDatedLinear !== null) {
        yearsFromPrevious = sortKey - lastDatedLinear;
        previousEventTitle = lastDatedTitle;
      }
      yearsFromAdam = sortKey - adamLinear;
      lastDatedLinear = sortKey;
      lastDatedTitle = ev.title;
    }

    return {
      ...ev,
      sortKey,
      displayDate: formatEventDate(
        ev.era,
        ev.year,
        ev.endYear,
        ev.isApproximate,
        ev.displayDateOverride
      ),
      yearsFromPrevious,
      previousEventTitle,
      yearsFromAdam,
    };
  });
}

/**
 * Filters computed timeline events by search query, selected macro-epoch, and selected tag labels.
 */
export function filterTimelineEvents(
  events: ComputedTimelineEvent[],
  options: {
    query: string;
    macroEpoch: MacroEpoch | 'ALL';
    tagLabel: string | 'ALL';
  }
): ComputedTimelineEvent[] {
  const q = options.query.trim().toLowerCase();

  return events.filter((ev) => {
    if (options.macroEpoch !== 'ALL' && ev.macroEpoch !== options.macroEpoch) {
      return false;
    }
    if (
      options.tagLabel !== 'ALL' &&
      !ev.tags.some(
        (t) => t.label.toLowerCase() === options.tagLabel.toLowerCase()
      )
    ) {
      return false;
    }
    if (!q) {
      return true;
    }

    const haystack = [
      ev.title,
      ev.displayDate,
      ev.macroEpoch,
      ev.customIntervalNote ?? '',
      ev.shortDescription,
      ev.detailedDescription,
      ev.scriptureRefs ?? '',
      ev.parallelInfo,
      ev.charactersRoles ?? '',
      ev.placesItineraries ?? '',
      ev.calculationDetails ?? '',
      ev.worldCivilization ?? '',
      ev.worldHistoryContext ?? '',
      ev.archaeologyEvidence ?? '',
      ev.personalNotes,
      ...ev.tags.map((t) => t.label),
      ...ev.media.map((m) => m.title),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });
}

/**
 * Provides synchronized world-history context even for user-added custom events.
 */
export function inferWorldHistoryForEvent(event: ComputedTimelineEvent): {
  civilization: string;
  worldContext: string;
  archaeology: string;
} {
  if (
    event.worldCivilization &&
    event.worldHistoryContext &&
    event.archaeologyEvidence
  ) {
    return {
      civilization: event.worldCivilization,
      worldContext: event.worldHistoryContext,
      archaeology: event.archaeologyEvidence,
    };
  }

  if (event.era === 'PRE_CREATION') {
    return {
      civilization: 'Origini / Pre-Storico',
      worldContext:
        event.parallelInfo ||
        'Fase preparatoria antecedente alla storia documentata umana.',
      archaeology: 'Reperti stratigrafici e geologici primordiali.',
    };
  }

  if (event.era === 'FUTURE') {
    return {
      civilization: 'Orizzonte Profetico Futuro',
      worldContext:
        event.parallelInfo ||
        'Eventi futuri collocati oltre la cronologia storica presente.',
      archaeology: 'Fonti testuali profetiche del canone biblico.',
    };
  }

  const y = event.year ?? 1;
  if (event.era === 'AEV') {
    if (y >= 2400) {
      return {
        civilization: 'Periodo Antidiluviano / Mesopotamia Primitiva',
        worldContext:
          event.parallelInfo ||
          'Contesto mesopotamico precedente o contemporaneo alle prime città sumeriche.',
        archaeology:
          event.archaeologyEvidence ||
          'Liste reali sumeriche e scavi della bassa Mesopotamia.',
      };
    }
    if (y >= 1600) {
      return {
        civilization: 'Medio Regno Egizio & Mesopotamia (Ur / Babilonia)',
        worldContext:
          event.parallelInfo ||
          'Epoca dei regni amorrei in Mesopotamia, della XII Dinastia egizia e delle città-stato cananee del Bronzo Medio.',
        archaeology:
          event.archaeologyEvidence ||
          'Archivi di Mari, Nuzi e rotte carovaniere della Mezzaluna Fertile.',
      };
    }
    if (y >= 1100) {
      return {
        civilization: 'Nuovo Regno Egizio & Impero Ittita',
        worldContext:
          event.parallelInfo ||
          'Equilibrio tra Egitto (XVIII–XIX Dinastia), Impero Ittita e città del Levante.',
        archaeology:
          event.archaeologyEvidence ||
          'Lettere di Amarna e Stele di Merneptah.',
      };
    }
    if (y >= 612) {
      return {
        civilization: 'Impero Neo-Assiro & Egitto Tardivo',
        worldContext:
          event.parallelInfo ||
          'Espansione imperiale assira (Assurnasirpal II, Tiglatpileser III, Sennacherib) nel Levante.',
        archaeology:
          event.archaeologyEvidence ||
          'Prismi assiri, Stele di Tel Dan e rilievi di Ninive.',
      };
    }
    if (y >= 539) {
      return {
        civilization: 'Impero Neo-Babilonese',
        worldContext:
          event.parallelInfo ||
          'Egemonia caldea di Nabucodonosor II e Nabonedo dalla Mesopotamia al Mediterraneo.',
        archaeology:
          event.archaeologyEvidence ||
          'Cronache babilonesi, Porta di Ishtar e Lettere di Lachis.',
      };
    }
    if (y >= 331) {
      return {
        civilization: 'Impero Medo-Persiano (Achemenidi)',
        worldContext:
          event.parallelInfo ||
          'Amministrazione provinciale persiana da Ciro il Grande a Dario e Artaserse I.',
        archaeology:
          event.archaeologyEvidence ||
          'Cilindro di Ciro, Papiri di Elefantina e tavolette di Persepoli.',
      };
    }
    return {
      civilization: 'Periodo Ellenistico (Grecia / Tolomei / Seleucidi)',
      worldContext:
        event.parallelInfo ||
        'Diffusione della lingua greca koinè dopo Alessandro Magno.',
      archaeology:
        event.archaeologyEvidence ||
        'Iscrizioni ellenistiche e papiri della Settanta.',
    };
  }

  // E.V.
  if (y <= 476) {
    return {
      civilization: 'Impero Romano',
      worldContext:
        event.parallelInfo ||
        'Dominio romano nel Mediterraneo orientale tra Augusto, Tiberio, Domiziano e il tardo Impero.',
      archaeology:
        event.archaeologyEvidence ||
        'Epigrafi romane in Giudea, iscrizione di Pilato e papiri greci del Nuovo Testamento.',
    };
  }

  return {
    civilization: 'Età Post-Antica / Moderna',
    worldContext:
      event.parallelInfo ||
      'Contesto storico moderno e trasmissione documentale delle Scritture.',
    archaeology:
      event.archaeologyEvidence ||
      'Archivi manoscritti (Rotoli del Mar Morto, Codici biblici e studi cronologici).',
  };
}

/**
 * Extracts a YouTube video ID from standard watch, short, embed, or shorts URLs.
 */
export function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return id || null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        return parsed.searchParams.get('v');
      }
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (
        (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') &&
        parts[1]
      ) {
        return parts[1];
      }
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Extracts a Vimeo video ID from standard or player Vimeo URLs.
 */
export function extractVimeoId(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = parsed.pathname.match(/\/(?:video\/)?(\d+)/);
      return match ? match[1] : null;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Validates an imported JSON payload and normalizes it into TimelineEvent[].
 */
export function validateImportedTimelineJson(raw: unknown): {
  ok: true;
  events: TimelineEvent[];
} | {
  ok: false;
  error: string;
} {
  let candidate: unknown = raw;
  if (
    raw &&
    typeof raw === 'object' &&
    !Array.isArray(raw) &&
    'events' in raw &&
    Array.isArray((raw as { events: unknown }).events)
  ) {
    candidate = (raw as { events: unknown[] }).events;
  }

  if (!Array.isArray(candidate) || candidate.length === 0) {
    return {
      ok: false,
      error:
        'Il file JSON deve contenere una lista non vuota di eventi cronologici.',
    };
  }

  const validEras: EraType[] = ['PRE_CREATION', 'AEV', 'EV', 'FUTURE'];
  const validColors = ['gold', 'lapis', 'bronze', 'terracotta', 'forest', 'slate'];

  const normalized: TimelineEvent[] = [];

  for (let i = 0; i < candidate.length; i++) {
    const item = candidate[i];
    if (!item || typeof item !== 'object') {
      return {
        ok: false,
        error: `Elemento #${i + 1} non valido nel file JSON.`,
      };
    }
    const obj = item as Record<string, unknown>;
    if (typeof obj.title !== 'string' || !obj.title.trim()) {
      return {
        ok: false,
        error: `L'evento #${i + 1} non contiene un titolo valido.`,
      };
    }
    const era = validEras.includes(obj.era as EraType)
      ? (obj.era as EraType)
      : 'AEV';
    const year =
      era === 'PRE_CREATION' || era === 'FUTURE'
        ? null
        : typeof obj.year === 'number' && Number.isFinite(obj.year) && obj.year > 0
        ? Math.round(obj.year)
        : null;

    const hasDisplayOverride =
      typeof obj.displayDateOverride === 'string' &&
      obj.displayDateOverride.trim().length > 0;

    if ((era === 'AEV' || era === 'EV') && year === null && !hasDisplayOverride) {
      return {
        ok: false,
        error: `L'evento "${obj.title}" richiede un anno numerico positivo.`,
      };
    }

    const macroEpoch = MACRO_EPOCHS.includes(obj.macroEpoch as MacroEpoch)
      ? (obj.macroEpoch as MacroEpoch)
      : 'Patriarchi e Legge';

    const color = validColors.includes(obj.color as string)
      ? (obj.color as TimelineEvent['color'])
      : 'lapis';

    const tags = Array.isArray(obj.tags)
      ? obj.tags
          .filter(
            (t): t is { id?: string; label: string; color?: string } =>
              Boolean(
                t &&
                  typeof t === 'object' &&
                  typeof (t as { label?: unknown }).label === 'string'
              )
          )
          .map((t, idx) => ({
            id: typeof t.id === 'string' && t.id ? t.id : `tag-${i}-${idx}`,
            label: t.label.trim(),
            color: typeof t.color === 'string' && t.color ? t.color : '#1E3A8A',
          }))
      : [];

    const media: MediaItem[] = Array.isArray(obj.media)
      ? obj.media
          .filter(
            (m): m is { id?: string; type?: string; url: string; title?: string } =>
              Boolean(
                m &&
                  typeof m === 'object' &&
                  typeof (m as { url?: unknown }).url === 'string'
              )
          )
          .map((m, idx): MediaItem => {
            const resolvedType: MediaType =
              m.type === 'video' ||
              m.type === 'image' ||
              m.type === 'map' ||
              m.type === 'link'
                ? m.type
                : 'link';
            return {
              id: typeof m.id === 'string' && m.id ? m.id : `media-${i}-${idx}`,
              type: resolvedType,
              url: m.url.trim(),
              title:
                typeof m.title === 'string' && m.title.trim()
                  ? m.title.trim()
                  : m.url.trim(),
            };
          })
      : [];

    normalized.push({
      id:
        typeof obj.id === 'string' && obj.id.trim()
          ? obj.id.trim()
          : `imported-${Date.now()}-${i}`,
      title: obj.title.trim(),
      era,
      year,
      endYear:
        typeof obj.endYear === 'number' && Number.isFinite(obj.endYear) && obj.endYear > 0
          ? Math.round(obj.endYear)
          : null,
      displayDateOverride:
        typeof obj.displayDateOverride === 'string' && obj.displayDateOverride.trim()
          ? obj.displayDateOverride.trim()
          : undefined,
      isApproximate: Boolean(obj.isApproximate),
      macroEpoch,
      customIntervalNote:
        typeof obj.customIntervalNote === 'string'
          ? obj.customIntervalNote
          : undefined,
      shortDescription:
        typeof obj.shortDescription === 'string' ? obj.shortDescription : '',
      detailedDescription:
        typeof obj.detailedDescription === 'string' ? obj.detailedDescription : '',
      scriptureRefs:
        typeof obj.scriptureRefs === 'string' ? obj.scriptureRefs : undefined,
      parallelInfo:
        typeof obj.parallelInfo === 'string' ? obj.parallelInfo : '',
      charactersRoles:
        typeof obj.charactersRoles === 'string' ? obj.charactersRoles : undefined,
      placesItineraries:
        typeof obj.placesItineraries === 'string'
          ? obj.placesItineraries
          : undefined,
      calculationDetails:
        typeof obj.calculationDetails === 'string'
          ? obj.calculationDetails
          : undefined,
      worldCivilization:
        typeof obj.worldCivilization === 'string'
          ? obj.worldCivilization
          : undefined,
      worldHistoryContext:
        typeof obj.worldHistoryContext === 'string'
          ? obj.worldHistoryContext
          : undefined,
      archaeologyEvidence:
        typeof obj.archaeologyEvidence === 'string'
          ? obj.archaeologyEvidence
          : undefined,
      personalNotes:
        typeof obj.personalNotes === 'string' ? obj.personalNotes : '',
      color,
      tags,
      media,
      isDefault: Boolean(obj.isDefault),
    });
  }

  return { ok: true, events: normalized };
}
