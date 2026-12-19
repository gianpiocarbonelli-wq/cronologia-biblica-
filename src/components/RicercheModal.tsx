import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  BarChart3,
  BookText,
  Compass,
  Eye,
  Link2,
  Network,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type {
  ConceptMapData,
  RicercheCategory,
  RicercheChartPoint,
  RicercheEntry,
  RicercheImage,
  RicercheTag,
} from '../types/ricerche';
import type { ComputedTimelineEvent } from '../types/timeline';
import { createEmptyConceptMap } from '../utils/ricercheConceptMap';
import {
  RICERCHE_CATEGORIES,
  RICERCHE_CATEGORY_MAP,
  RICERCHE_TAG_COLORS,
  isSafeExternalUrl,
} from '../utils/ricercheStorage';
import { RicercheConceptMapModal } from './RicercheConceptMapModal';
import { RicercheMultiImageEditor } from './RicercheMultiImageEditor';

interface RicercheModalProps {
  isOpen: boolean;
  defaultCategory: RicercheCategory;
  editingEntry: RicercheEntry | null;
  existingTags: RicercheTag[];
  timelineEvents: ComputedTimelineEvent[];
  onSave: (entry: RicercheEntry) => void;
  onClose: () => void;
}

const CATEGORY_ICONS: Record<RicercheCategory, typeof Compass> = {
  mappe: Compass,
  personaggi: Users,
  grafici: BarChart3,
  descrizioni: BookText,
};

export function RicercheModal({
  isOpen,
  defaultCategory,
  editingEntry,
  existingTags,
  timelineEvents,
  onSave,
  onClose,
}: RicercheModalProps) {
  const [category, setCategory] = useState<RicercheCategory>(defaultCategory);
  const [title, setTitle] = useState('');
  const [periodOrYear, setPeriodOrYear] = useState('');
  const [scriptureRefs, setScriptureRefs] = useState('');
  const [keywords, setKeywords] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaCaption, setMediaCaption] = useState('');
  const [images, setImages] = useState<RicercheImage[]>([]);
  const [conceptMap, setConceptMap] = useState<ConceptMapData | null>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioMode, setStudioMode] = useState<'read' | 'edit'>('edit');
  const [sourceRef, setSourceRef] = useState('');
  const [routeOrRegion, setRouteOrRegion] = useState('');
  const [roleOrEpoch, setRoleOrEpoch] = useState('');
  const [relations, setRelations] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [linkedEventIds, setLinkedEventIds] = useState<string[]>([]);
  const [linkedEventsNote, setLinkedEventsNote] = useState('');
  const [eventPickerQuery, setEventPickerQuery] = useState('');
  const [chartPoints, setChartPoints] = useState<RicercheChartPoint[]>([]);
  const [personalNotes, setPersonalNotes] = useState('');
  const [tags, setTags] = useState<RicercheTag[]>([]);
  const [newTagLabel, setNewTagLabel] = useState('');
  const [newTagColor, setNewTagColor] = useState(RICERCHE_TAG_COLORS[0].hex);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingEntry) {
      setCategory(editingEntry.category);
      setTitle(editingEntry.title);
      setPeriodOrYear(editingEntry.periodOrYear ?? '');
      setScriptureRefs(editingEntry.scriptureRefs ?? '');
      setKeywords(editingEntry.keywords ?? '');
      setMediaUrl(editingEntry.mediaUrl ?? '');
      setMediaCaption(editingEntry.mediaCaption ?? '');
      setImages(
        editingEntry.images
          ? [...editingEntry.images]
              .sort((a, b) => a.order - b.order)
              .map((img, idx) => ({ ...img, order: idx }))
          : []
      );
      setConceptMap(editingEntry.conceptMap ?? null);
      setSourceRef(editingEntry.sourceRef ?? '');
      setRouteOrRegion(editingEntry.routeOrRegion ?? '');
      setRoleOrEpoch(editingEntry.roleOrEpoch ?? '');
      setRelations(editingEntry.relations ?? '');
      setBodyText(editingEntry.bodyText ?? '');
      setLinkedEventIds(editingEntry.linkedEventIds ?? []);
      setLinkedEventsNote(editingEntry.linkedEventsNote ?? '');
      setChartPoints(editingEntry.chartPoints ?? []);
      setPersonalNotes(editingEntry.personalNotes ?? '');
      setTags(editingEntry.tags ?? []);
    } else {
      setCategory(defaultCategory);
      setTitle('');
      setPeriodOrYear('');
      setScriptureRefs('');
      setKeywords('');
      setMediaUrl('');
      setMediaCaption('');
      setImages([]);
      setConceptMap(null);
      setSourceRef('');
      setRouteOrRegion('');
      setRoleOrEpoch('');
      setRelations('');
      setBodyText('');
      setLinkedEventIds([]);
      setLinkedEventsNote('');
      setChartPoints([]);
      setPersonalNotes('');
      setTags([]);
    }
    setStudioOpen(false);
    setEventPickerQuery('');
    setNewTagLabel('');
    setError(null);
  }, [isOpen, editingEntry, defaultCategory]);

  useEffect(() => {
    if (!isOpen || studioOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, studioOpen, onClose]);

  const matchingTimelineEvents = useMemo(() => {
    const q = eventPickerQuery.trim().toLowerCase();
    if (!q) return [];
    return timelineEvents
      .filter((ev) => {
        if (linkedEventIds.includes(ev.id)) return false;
        return (
          ev.title.toLowerCase().includes(q) ||
          ev.displayDate.toLowerCase().includes(q) ||
          (ev.scriptureRefs ?? '').toLowerCase().includes(q)
        );
      })
      .slice(0, 6);
  }, [eventPickerQuery, timelineEvents, linkedEventIds]);

  const linkedEventObjects = useMemo(() => {
    const byId = new Map(timelineEvents.map((ev) => [ev.id, ev]));
    return linkedEventIds
      .map((id) => ({ id, event: byId.get(id) ?? null }))
      .filter((item) => item.id);
  }, [linkedEventIds, timelineEvents]);

  if (!isOpen) return null;

  const activeMeta = RICERCHE_CATEGORY_MAP[category];

  const handleAddTag = (labelInput?: string, colorInput?: string) => {
    const label = (labelInput ?? newTagLabel).trim();
    if (!label) return;
    if (tags.some((t) => t.label.toLowerCase() === label.toLowerCase())) {
      setNewTagLabel('');
      return;
    }
    setTags((prev) => [
      ...prev,
      {
        id: `rtag_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        label,
        color: colorInput ?? newTagColor,
      },
    ]);
    setNewTagLabel('');
  };

  const handleAddChartPoint = () => {
    setChartPoints((prev) => [
      ...prev,
      {
        id: `cpt_${Date.now()}_${prev.length}`,
        label: '',
        value: 0,
        unit: 'anni',
        color: activeMeta.accentHex,
      },
    ]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError(
        category === 'personaggi'
          ? 'Inserisci il nome del personaggio.'
          : 'Inserisci un titolo per la scheda.'
      );
      return;
    }

    const cleanUrl = mediaUrl.trim();
    if (cleanUrl && !isSafeExternalUrl(cleanUrl)) {
      setError(
        'Il link inserito deve iniziare con http:// oppure https:// (formato URL non valido).'
      );
      return;
    }

    const cleanChartPoints = chartPoints
      .map((pt) => ({
        ...pt,
        label: pt.label.trim(),
        value: Number(pt.value),
        unit: pt.unit?.trim() || undefined,
      }))
      .filter((pt) => pt.label.length > 0 && Number.isFinite(pt.value));

    const cleanImages: RicercheImage[] = images.map((img, idx) => {
      const cap = img.caption?.trim();
      return {
        id: img.id,
        dataUrl: img.dataUrl,
        name: img.name,
        ...(cap ? { caption: cap } : {}),
        order: idx,
      };
    });

    const nowIso = new Date().toISOString();
    const entry: RicercheEntry = {
      id:
        editingEntry?.id ??
        `ric_${category}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      category,
      title: cleanTitle,
      ...(periodOrYear.trim() ? { periodOrYear: periodOrYear.trim() } : {}),
      ...(scriptureRefs.trim() ? { scriptureRefs: scriptureRefs.trim() } : {}),
      ...(keywords.trim() ? { keywords: keywords.trim() } : {}),
      ...(cleanUrl ? { mediaUrl: cleanUrl } : {}),
      ...(mediaCaption.trim() ? { mediaCaption: mediaCaption.trim() } : {}),
      ...(cleanImages.length > 0 ? { images: cleanImages } : {}),
      ...(conceptMap ? { conceptMap } : {}),
      ...(sourceRef.trim() ? { sourceRef: sourceRef.trim() } : {}),
      ...(routeOrRegion.trim() ? { routeOrRegion: routeOrRegion.trim() } : {}),
      ...(roleOrEpoch.trim() ? { roleOrEpoch: roleOrEpoch.trim() } : {}),
      ...(relations.trim() ? { relations: relations.trim() } : {}),
      ...(bodyText.trim() ? { bodyText: bodyText.trim() } : {}),
      ...(linkedEventIds.length > 0 ? { linkedEventIds } : {}),
      ...(linkedEventsNote.trim()
        ? { linkedEventsNote: linkedEventsNote.trim() }
        : {}),
      ...(cleanChartPoints.length > 0 ? { chartPoints: cleanChartPoints } : {}),
      personalNotes,
      tags,
      createdAt: editingEntry?.createdAt ?? nowIso,
      updatedAt: nowIso,
    };

    onSave(entry);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ricerche-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#E5DFD3] bg-[#FFFFFF] shadow-2xl dark:border-[#2A313C] dark:bg-[#161B22] ${activeMeta.topHairlineClass}`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EBE6DF] px-4 py-3.5 sm:px-6 dark:border-[#2A313C]">
          <div className="min-w-0">
            <h2
              id="ricerche-modal-title"
              className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
            >
              {editingEntry ? 'Modifica scheda di ricerca' : 'Nuova scheda di ricerca'}
            </h2>
            <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#9CA3AF]">
              Archivio autonomo salvato separatamente dalla Cronologia e da Bibbia Media.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi finestra Ricerche"
            className="inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-md border border-[#E5DFD3] text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:text-[#CBD5E1] dark:hover:bg-[#212834] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="timeline-scroll flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6"
        >
          {error && (
            <div
              role="alert"
              className="rounded-md border border-[#9A3412]/35 bg-[#9A3412]/10 px-3.5 py-2.5 text-xs font-medium text-[#9A3412] dark:border-[#EA580C]/40 dark:bg-[#EA580C]/15 dark:text-[#FDBA74]"
            >
              {error}
            </div>
          )}

          {/* Category Selector */}
          <fieldset>
            <legend className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E] dark:text-[#9CA3AF]">
              Sotto-sezione
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {RICERCHE_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.id];
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    aria-pressed={active}
                    className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                      active
                        ? cat.activeTabClass
                        : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Title & Period */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="ricerche-title"
                className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
              >
                {category === 'personaggi' ? 'Nome del personaggio *' : 'Titolo *'}
              </label>
              <input
                id="ricerche-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  category === 'mappe'
                    ? 'es. Itinerario dell’Esodo'
                    : category === 'personaggi'
                    ? 'es. Mosè'
                    : category === 'grafici'
                    ? 'es. Durata dei regni divisi'
                    : 'es. Significato del termine “patto”'
                }
                className="mt-1.5 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706]"
              />
            </div>

            <div>
              <label
                htmlFor="ricerche-period"
                className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
              >
                Periodo / Anno
              </label>
              <input
                id="ricerche-period"
                type="text"
                value={periodOrYear}
                onChange={(e) => setPeriodOrYear(e.target.value)}
                placeholder="es. 1513 a.E.V."
                className="mt-1.5 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706]"
              />
            </div>
          </div>

          {/* Sub-section specific fields */}
          {category === 'mappe' && (
            <div className="space-y-3 border-t border-[#EBE6DF] pt-4 dark:border-[#2A313C]">
              <div>
                <label
                  htmlFor="ricerche-route"
                  className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
                >
                  Luoghi, rotta o confini geografici
                </label>
                <input
                  id="ricerche-route"
                  type="text"
                  value={routeOrRegion}
                  onChange={(e) => setRouteOrRegion(e.target.value)}
                  placeholder="es. Ur → Haran → Sichem → Egitto"
                  className="mt-1.5 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                />
              </div>
            </div>
          )}

          {category === 'personaggi' && (
            <div className="grid grid-cols-1 gap-3 border-t border-[#EBE6DF] pt-4 sm:grid-cols-2 dark:border-[#2A313C]">
              <div>
                <label
                  htmlFor="ricerche-role"
                  className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
                >
                  Ruolo / Epoca
                </label>
                <input
                  id="ricerche-role"
                  type="text"
                  value={roleOrEpoch}
                  onChange={(e) => setRoleOrEpoch(e.target.value)}
                  placeholder="es. Profeta, giudice · Patriarchi e Legge"
                  className="mt-1.5 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                />
              </div>
              <div>
                <label
                  htmlFor="ricerche-relations"
                  className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
                >
                  Relazioni e legami
                </label>
                <input
                  id="ricerche-relations"
                  type="text"
                  value={relations}
                  onChange={(e) => setRelations(e.target.value)}
                  placeholder="es. Fratello di Aaronne e Miriam"
                  className="mt-1.5 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                />
              </div>
            </div>
          )}

          {category === 'grafici' && (
            <div className="space-y-3 border-t border-[#EBE6DF] pt-4 dark:border-[#2A313C]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                  Dati strutturati opzionali (diagramma comparativo)
                </span>
                <button
                  type="button"
                  onClick={handleAddChartPoint}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Aggiungi valore</span>
                </button>
              </div>

              {chartPoints.length > 0 && (
                <div className="space-y-2">
                  {chartPoints.map((pt, idx) => (
                    <div
                      key={pt.id}
                      className="grid grid-cols-12 items-center gap-2"
                    >
                      <input
                        type="text"
                        value={pt.label}
                        onChange={(e) =>
                          setChartPoints((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, label: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Etichetta (es. Regno di Giuda)"
                        aria-label={`Etichetta valore ${idx + 1}`}
                        className="col-span-6 sm:col-span-6 min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1.5 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                      />
                      <input
                        type="number"
                        step="any"
                        value={Number.isFinite(pt.value) ? pt.value : 0}
                        onChange={(e) =>
                          setChartPoints((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, value: Number(e.target.value) }
                                : item
                            )
                          )
                        }
                        placeholder="Valore"
                        aria-label={`Valore numerico ${idx + 1}`}
                        className="col-span-3 sm:col-span-3 min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1.5 font-mono text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                      />
                      <input
                        type="text"
                        value={pt.unit ?? ''}
                        onChange={(e) =>
                          setChartPoints((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, unit: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Unità"
                        aria-label={`Unità di misura ${idx + 1}`}
                        className="col-span-2 sm:col-span-2 min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2 py-1.5 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setChartPoints((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label={`Rimuovi valore ${idx + 1}`}
                        className="col-span-1 inline-flex min-h-[38px] items-center justify-center rounded-md text-[#9A3412] hover:bg-[#9A3412]/10 dark:text-[#FDBA74] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* References, Keywords, Body Text */}
          <div className="grid grid-cols-1 gap-3 border-t border-[#EBE6DF] pt-4 sm:grid-cols-2 dark:border-[#2A313C]">
            <div>
              <label
                htmlFor="ricerche-scriptures"
                className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
              >
                Riferimenti scritturali
              </label>
              <input
                id="ricerche-scriptures"
                type="text"
                value={scriptureRefs}
                onChange={(e) => setScriptureRefs(e.target.value)}
                placeholder="es. Eso 12:40; Gal 3:17"
                className="mt-1.5 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>

            <div>
              <label
                htmlFor="ricerche-keywords"
                className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
              >
                Parole chiave
              </label>
              <input
                id="ricerche-keywords"
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="es. esodo, Sinai, alleanza"
                className="mt-1.5 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>
          </div>

          {/* Extended description / text */}
          <div>
            <label
              htmlFor="ricerche-body"
              className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
            >
              {category === 'descrizioni'
                ? 'Testo / approfondimento esegetico o glossario'
                : 'Descrizione / sintesi'}
            </label>
            <textarea
              id="ricerche-body"
              rows={category === 'descrizioni' ? 5 : 3}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder="Inserisci la descrizione, il contesto storico o i dettagli chiave..."
              className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-3 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706]"
            />
          </div>

          {/* Direct Multi-Image Upload / Drag-Drop / Clipboard Paste */}
          <RicercheMultiImageEditor images={images} onChange={setImages} />

          {/* Interactive Concept Map & Annotations (All 4 Categories) */}
          <div
            className="rounded-lg border border-[#E5DFD3] bg-[#FBF9F5] p-3.5 dark:border-[#2A313C] dark:bg-[#0D1117]/75"
            data-testid="ricerche-concept-map-section"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex items-start gap-2.5">
                {conceptMap?.centerImage ? (
                  <img
                    src={conceptMap.centerImage}
                    alt="Anteprima immagine centrale"
                    className="h-11 w-14 shrink-0 rounded border border-[#D6CEBE] object-cover dark:border-[#2A313C]"
                  />
                ) : (
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-[#D97706]/20 dark:text-[#FCD34D]">
                    <Network className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                )}
                <div className="min-w-0">
                  <h3 className="text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                    Scheda Visuale con Mappa Concettuale / Annotazioni
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
                    {conceptMap
                      ? `${conceptMap.nodes.length} riquadri collegati · Frecce ${
                          conceptMap.showArrows ? 'visibili' : 'nascoste'
                        }${conceptMap.centerImage ? ' · Immagine centrale caricata' : ''}`
                      : 'Immagine centrale con 10 riquadri trascinabili, frecce SVG interattive e miniature opzionali.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {conceptMap ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setStudioMode('read');
                        setStudioOpen(true);
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Anteprima</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStudioMode('edit');
                        setStudioOpen(true);
                      }}
                      data-testid="ricerche-open-concept-editor-btn"
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-[#1E3A8A] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8] dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Modifica Mappa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConceptMap(null)}
                      aria-label="Rimuovi mappa concettuale"
                      className="inline-flex min-h-[34px] items-center rounded-md border border-[#E5DFD3] px-2 text-[#9A3412] hover:bg-[#9A3412]/10 dark:border-[#2A313C] dark:text-[#FDBA74] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const next = createEmptyConceptMap();
                      setConceptMap(next);
                      setStudioMode('edit');
                      setStudioOpen(true);
                    }}
                    data-testid="ricerche-create-concept-map-btn"
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#1E3A8A] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8] dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
                  >
                    <Network className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Crea Mappa Concettuale (10 riquadri)</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Media Link / Image + Caption + Source */}
          <div className="grid grid-cols-1 gap-3 border-t border-[#EBE6DF] pt-4 sm:grid-cols-2 dark:border-[#2A313C]">
            <div className="sm:col-span-2">
              <label
                htmlFor="ricerche-url"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
              >
                <Link2 className="h-3.5 w-3.5 text-[#57534E] dark:text-[#9CA3AF]" aria-hidden="true" />
                <span>Link esterno / immagine (mappa, schema o documento)</span>
              </label>
              <input
                id="ricerche-url"
                type="url"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1.5 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>

            <div>
              <label
                htmlFor="ricerche-caption"
                className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
              >
                Didascalia
              </label>
              <input
                id="ricerche-caption"
                type="text"
                value={mediaCaption}
                onChange={(e) => setMediaCaption(e.target.value)}
                placeholder="Breve didascalia della risorsa"
                className="mt-1.5 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>

            <div>
              <label
                htmlFor="ricerche-source"
                className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
              >
                Fonte / pubblicazione
              </label>
              <input
                id="ricerche-source"
                type="text"
                value={sourceRef}
                onChange={(e) => setSourceRef(e.target.value)}
                placeholder="es. Atlante storico, p. 14"
                className="mt-1.5 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>
          </div>

          {/* Read-only links to existing Cronologia events */}
          <div className="space-y-2.5 border-t border-[#EBE6DF] pt-4 dark:border-[#2A313C]">
            <label
              htmlFor="ricerche-event-picker"
              className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
            >
              Collegamenti con eventi della Cronologia (sola lettura)
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]"
                aria-hidden="true"
              />
              <input
                id="ricerche-event-picker"
                type="search"
                value={eventPickerQuery}
                onChange={(e) => setEventPickerQuery(e.target.value)}
                placeholder="Cerca un evento per titolo o anno (es. 1943, Esodo)..."
                className="w-full min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] py-1.5 pl-9 pr-3 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>

            {matchingTimelineEvents.length > 0 && (
              <ul className="divide-y divide-[#EBE6DF] rounded-md border border-[#E5DFD3] bg-[#FBF9F5] dark:divide-[#2A313C] dark:border-[#2A313C] dark:bg-[#0D1117]">
                {matchingTimelineEvents.map((ev) => (
                  <li key={ev.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setLinkedEventIds((prev) => [...prev, ev.id]);
                        setEventPickerQuery('');
                      }}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-[#F2EEE6] dark:hover:bg-[#161B22] cursor-pointer"
                    >
                      <span className="min-w-0 truncate font-medium text-[#1C1917] dark:text-[#F3F0E8]">
                        {ev.title}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#57534E] dark:text-[#9CA3AF]">
                        {ev.displayDate}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {linkedEventObjects.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {linkedEventObjects.map(({ id, event }) => (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1 text-xs text-[#1C1917] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#E5E7EB]"
                  >
                    <span className="max-w-[220px] truncate">
                      {event ? `${event.displayDate} · ${event.title}` : id}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLinkedEventIds((prev) => prev.filter((item) => item !== id))
                      }
                      aria-label="Rimuovi collegamento evento"
                      className="text-[#78716C] hover:text-[#9A3412] cursor-pointer"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <input
              type="text"
              value={linkedEventsNote}
              onChange={(e) => setLinkedEventsNote(e.target.value)}
              placeholder="Nota libera sulle connessioni temporali (opzionale)"
              aria-label="Nota libera sulle connessioni temporali"
              className="w-full min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-1.5 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
            />
          </div>

          {/* Tags */}
          <div className="space-y-2.5 border-t border-[#EBE6DF] pt-4 dark:border-[#2A313C]">
            <span className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
              Etichette
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={newTagLabel}
                onChange={(e) => setNewTagLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Nuova etichetta..."
                aria-label="Nome nuova etichetta"
                className="min-h-[36px] flex-1 min-w-[140px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
              <div className="flex items-center gap-1">
                {RICERCHE_TAG_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setNewTagColor(c.hex)}
                    title={c.label}
                    aria-label={`Colore ${c.label}`}
                    className={`h-6 w-6 rounded-full cursor-pointer transition-transform ${
                      newTagColor === c.hex
                        ? 'scale-110 ring-2 ring-offset-2 ring-[#1C1917]/40 dark:ring-[#F3F0E8]/60 dark:ring-offset-[#161B22]'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleAddTag()}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-1 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Aggiungi</span>
              </button>
            </div>

            {existingTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-[#78716C] dark:text-[#9CA3AF]">
                  Esistenti:
                </span>
                {existingTags.map((t) => {
                  const alreadyAdded = tags.some(
                    (curr) => curr.label.toLowerCase() === t.label.toLowerCase()
                  );
                  if (alreadyAdded) return null;
                  return (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => handleAddTag(t.label, t.color)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD3] bg-[#FBF9F5] px-2 py-0.5 text-[11px] text-[#44403C] hover:border-[#9CA3AF] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] cursor-pointer"
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: t.color }}
                        aria-hidden="true"
                      />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {tags.map((t) => (
                  <span
                    key={t.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-0.5 text-xs text-[#1C1917] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: t.color }}
                      aria-hidden="true"
                    />
                    <span>{t.label}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setTags((prev) => prev.filter((item) => item.id !== t.id))
                      }
                      aria-label={`Rimuovi etichetta ${t.label}`}
                      className="text-[#78716C] hover:text-[#9A3412] cursor-pointer"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Personal Notes */}
          <div className="border-t border-[#EBE6DF] pt-4 dark:border-[#2A313C]">
            <label
              htmlFor="ricerche-notes"
              className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
            >
              Note personali
            </label>
            <textarea
              id="ricerche-notes"
              rows={3}
              value={personalNotes}
              onChange={(e) => setPersonalNotes(e.target.value)}
              placeholder="Annotazioni personali, domande aperte o collegamenti di studio..."
              className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-3 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
            />
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#EBE6DF] pt-4 dark:border-[#2A313C]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834] cursor-pointer"
            >
              Annulla
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-md bg-[#1E3A8A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] cursor-pointer"
            >
              {editingEntry ? 'Salva modifiche' : 'Salva scheda'}
            </button>
          </div>
        </form>
      </div>

      {studioOpen && conceptMap && (
        <RicercheConceptMapModal
          isOpen={studioOpen}
          entryTitle={title.trim() || 'Nuova scheda visuale'}
          categoryLabel={activeMeta.label}
          initialData={conceptMap}
          initialMode={studioMode}
          onSave={(updated) => {
            setConceptMap(updated);
            setStudioOpen(false);
          }}
          onClose={() => setStudioOpen(false)}
        />
      )}
    </div>
  );
}
