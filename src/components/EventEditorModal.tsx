import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type {
  CardColorKey,
  EraType,
  MacroEpoch,
  MediaItem,
  MediaType,
  TagItem,
  TimelineEvent,
} from '../types/timeline';
import { MACRO_EPOCHS } from '../utils/chronology';
import { CARD_COLOR_MAP, TAG_COLOR_PRESETS } from '../utils/themeTokens';
import { ErrorBoundary } from './ErrorBoundary';
import { ResponsiveDrawerSheet } from './ResponsiveDrawerSheet';

interface EventEditorModalProps {
  isOpen: boolean;
  editingEvent: TimelineEvent | null;
  existingTags: TagItem[];
  onSave: (event: TimelineEvent) => void;
  onClose: () => void;
}

export function EventEditorModal({
  isOpen,
  editingEvent,
  existingTags,
  onSave,
  onClose,
}: EventEditorModalProps) {
  const [title, setTitle] = useState('');
  const [era, setEra] = useState<EraType>('AEV');
  const [yearInput, setYearInput] = useState('');
  const [endYearInput, setEndYearInput] = useState('');
  const [isApproximate, setIsApproximate] = useState(false);
  const [macroEpoch, setMacroEpoch] = useState<MacroEpoch>('Patriarchi e Legge');
  const [customIntervalNote, setCustomIntervalNote] = useState('');
  const [scriptureRefs, setScriptureRefs] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [detailedDescription, setDetailedDescription] = useState('');
  const [charactersRoles, setCharactersRoles] = useState('');
  const [placesItineraries, setPlacesItineraries] = useState('');
  const [parallelInfo, setParallelInfo] = useState('');
  const [worldCivilization, setWorldCivilization] = useState('');
  const [archaeologyEvidence, setArchaeologyEvidence] = useState('');
  const [calculationDetails, setCalculationDetails] = useState('');
  const [personalNotes, setPersonalNotes] = useState('');
  const [color, setColor] = useState<CardColorKey>('lapis');
  const [tags, setTags] = useState<TagItem[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);

  // New tag controls
  const [newTagLabel, setNewTagLabel] = useState('');
  const [newTagColor, setNewTagColor] = useState('#1E3A8A');

  // New media controls
  const [newMediaType, setNewMediaType] = useState<MediaType>('video');
  const [newMediaTitle, setNewMediaTitle] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const errorAlertRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    if (editingEvent) {
      setTitle(editingEvent.title);
      setEra(editingEvent.era);
      setYearInput(editingEvent.year != null ? String(editingEvent.year) : '');
      setEndYearInput(
        editingEvent.endYear != null ? String(editingEvent.endYear) : ''
      );
      setIsApproximate(Boolean(editingEvent.isApproximate));
      setMacroEpoch(editingEvent.macroEpoch);
      setCustomIntervalNote(editingEvent.customIntervalNote ?? '');
      setScriptureRefs(editingEvent.scriptureRefs ?? '');
      setShortDescription(editingEvent.shortDescription);
      setDetailedDescription(editingEvent.detailedDescription);
      setCharactersRoles(editingEvent.charactersRoles ?? '');
      setPlacesItineraries(editingEvent.placesItineraries ?? '');
      setParallelInfo(editingEvent.parallelInfo);
      setWorldCivilization(editingEvent.worldCivilization ?? '');
      setArchaeologyEvidence(editingEvent.archaeologyEvidence ?? '');
      setCalculationDetails(editingEvent.calculationDetails ?? '');
      setPersonalNotes(editingEvent.personalNotes);
      setColor(editingEvent.color);
      setTags(editingEvent.tags);
      setMedia(editingEvent.media);
    } else {
      setTitle('');
      setEra('AEV');
      setYearInput('');
      setEndYearInput('');
      setIsApproximate(false);
      setMacroEpoch('Patriarchi e Legge');
      setCustomIntervalNote('');
      setScriptureRefs('');
      setShortDescription('');
      setDetailedDescription('');
      setCharactersRoles('');
      setPlacesItineraries('');
      setParallelInfo('');
      setWorldCivilization('');
      setArchaeologyEvidence('');
      setCalculationDetails('');
      setPersonalNotes('');
      setColor('lapis');
      setTags([]);
      setMedia([]);
    }
    setNewTagLabel('');
    setNewMediaTitle('');
    setNewMediaUrl('');
  }, [isOpen, editingEvent]);

  useEffect(() => {
    if (formError) {
      errorAlertRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [formError]);

  if (!isOpen) return null;

  const needsNumericYear = era === 'AEV' || era === 'EV';

  const handleAddTag = () => {
    const trimmed = newTagLabel.trim();
    if (!trimmed) return;
    if (tags.some((t) => t.label.toLowerCase() === trimmed.toLowerCase())) {
      setNewTagLabel('');
      return;
    }
    setTags((prev) => [
      ...prev,
      {
        id: `tag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: trimmed,
        color: newTagColor,
      },
    ]);
    setNewTagLabel('');
  };

  const handleAddPresetTag = (preset: TagItem) => {
    if (tags.some((t) => t.label.toLowerCase() === preset.label.toLowerCase())) {
      return;
    }
    setTags((prev) => [
      ...prev,
      {
        id: `tag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: preset.label,
        color: preset.color,
      },
    ]);
  };

  const handleAddMedia = () => {
    const trimmedUrl = newMediaUrl.trim();
    if (!trimmedUrl) return;
    const label = newMediaTitle.trim() || trimmedUrl;
    setMedia((prev) => [
      ...prev,
      {
        id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: newMediaType,
        url: trimmedUrl,
        title: label,
      },
    ]);
    setNewMediaTitle('');
    setNewMediaUrl('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Inserisci un titolo o personaggio per questo evento.');
      return;
    }

    let parsedYear: number | null = null;
    let parsedEndYear: number | null = null;

    const keepsUndatedOverride =
      Boolean(editingEvent?.displayDateOverride?.trim()) &&
      editingEvent?.year == null &&
      !yearInput.trim();

    if (needsNumericYear && !keepsUndatedOverride) {
      const y = Number(yearInput);
      if (!Number.isFinite(y) || y < 1) {
        setFormError(
          'Inserisci un anno numerico valido maggiore o uguale a 1 (non esiste anno zero).'
        );
        return;
      }
      parsedYear = Math.round(y);

      if (endYearInput.trim()) {
        const ey = Number(endYearInput);
        if (!Number.isFinite(ey) || ey < 1) {
          setFormError('L’anno finale opzionale deve essere un numero valido ≥ 1.');
          return;
        }
        parsedEndYear = Math.round(ey);
      }
    }

    if (!shortDescription.trim()) {
      setFormError('Inserisci una breve descrizione per la scheda evento.');
      return;
    }

    const dateChanged =
      !editingEvent ||
      editingEvent.era !== era ||
      editingEvent.year !== parsedYear ||
      (editingEvent.endYear ?? null) !== parsedEndYear;

    const savedEvent: TimelineEvent = {
      id: editingEvent?.id ?? `event-${Date.now()}`,
      title: title.trim(),
      era,
      year: parsedYear,
      endYear: parsedEndYear,
      displayDateOverride: dateChanged
        ? undefined
        : editingEvent?.displayDateOverride,
      isApproximate,
      macroEpoch,
      customIntervalNote: customIntervalNote.trim() || undefined,
      scriptureRefs: scriptureRefs.trim() || undefined,
      shortDescription: shortDescription.trim(),
      detailedDescription:
        detailedDescription.trim() || shortDescription.trim(),
      charactersRoles: charactersRoles.trim() || undefined,
      placesItineraries: placesItineraries.trim() || undefined,
      parallelInfo: parallelInfo.trim(),
      calculationDetails: calculationDetails.trim() || undefined,
      worldCivilization: worldCivilization.trim() || undefined,
      worldHistoryContext: editingEvent?.worldHistoryContext,
      archaeologyEvidence: archaeologyEvidence.trim() || undefined,
      personalNotes: personalNotes.trim(),
      color,
      tags,
      media,
      isDefault: editingEvent?.isDefault,
    };

    onSave(savedEvent);
  };

  return (
    <ResponsiveDrawerSheet
      isOpen={isOpen}
      onClose={onClose}
      title={editingEvent ? 'Modifica Evento Cronologico' : 'Nuovo Evento Cronologico'}
      subtitle="Identificazione, contesto storico e media"
      zIndexLayer="elevated"
      closeAriaLabel="Chiudi modulo evento"
      testId="event-editor-drawer"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] cursor-pointer"
          >
            Annulla
          </button>
          <button
            type="submit"
            form="event-editor-form"
            className="min-h-[40px] rounded-md bg-[#1E3A8A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] cursor-pointer"
          >
            {editingEvent ? 'Salva Modifiche' : 'Inserisci nella Cronologia'}
          </button>
        </div>
      }
    >
      <ErrorBoundary sectionTitle="Modulo Evento Cronologico" onReset={onClose}>
        <form
          id="event-editor-form"
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          {formError && (
            <div
              ref={errorAlertRef}
              role="alert"
              className="rounded-md border border-[#9A3412]/35 bg-[#9A3412]/10 px-4 py-3 text-sm font-medium text-[#9A3412] dark:border-[#EA580C]/40 dark:bg-[#EA580C]/15 dark:text-[#FDBA74]"
            >
              {formError}
            </div>
          )}

          {/* Sezione 1: Identificazione e Data */}
          <fieldset className="min-w-0 space-y-4 rounded-lg border border-[#E5DFD3] bg-[#FBF9F5] p-4 dark:border-[#2A313C] dark:bg-[#11161F]">
            <legend className="px-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E] dark:text-[#9CA3AF]">
              1. Identificazione e Data
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0 sm:col-span-2">
              <label
                htmlFor="ev-title"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
              >
                Titolo / Personaggio *
              </label>
              <input
                id="ev-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Es. Divisione delle lingue a Babele / Concilio di Gerusalemme"
                className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="ev-era"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
              >
                Era / Collocazione *
              </label>
              <select
                id="ev-era"
                value={era}
                onChange={(e) => setEra(e.target.value as EraType)}
                className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              >
                <option value="AEV">a.E.V. (Avanti Era Volgare)</option>
                <option value="EV">E.V. (Era Volgare)</option>
                <option value="PRE_CREATION">Pre-4026 a.E.V. (Giorni Creativi)</option>
                <option value="FUTURE">Futuro / Compimento Profetico</option>
              </select>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="ev-macro-epoch"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
              >
                Macro-Epoca
              </label>
              <select
                id="ev-macro-epoch"
                value={macroEpoch}
                onChange={(e) => setMacroEpoch(e.target.value as MacroEpoch)}
                className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              >
                {MACRO_EPOCHS.map((ep) => (
                  <option key={ep} value={ep}>
                    {ep}
                  </option>
                ))}
              </select>
            </div>

            {needsNumericYear && (
              <>
                <div>
                  <label
                    htmlFor="ev-year"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
                  >
                    Anno ({era === 'AEV' ? 'a.E.V.' : 'E.V.'}){' '}
                    {editingEvent?.displayDateOverride && editingEvent?.year == null
                      ? `(opzionale: "${editingEvent.displayDateOverride}")`
                      : '*'}
                  </label>
                  <input
                    id="ev-year"
                    type="number"
                    min={1}
                    step={1}
                    required={
                      !(
                        Boolean(editingEvent?.displayDateOverride?.trim()) &&
                        editingEvent?.year == null
                      )
                    }
                    value={yearInput}
                    onChange={(e) => setYearInput(e.target.value)}
                    placeholder={era === 'AEV' ? 'Es. 2269' : 'Es. 33'}
                    className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 font-mono text-sm tabular-nums text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ev-end-year"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
                  >
                    Anno Finale (opzionale per intervalli)
                  </label>
                  <input
                    id="ev-end-year"
                    type="number"
                    min={1}
                    step={1}
                    value={endYearInput}
                    onChange={(e) => setEndYearInput(e.target.value)}
                    placeholder="Es. 2030"
                    className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 font-mono text-sm tabular-nums text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center gap-2">
                  <input
                    id="ev-approx"
                    type="checkbox"
                    checked={isApproximate}
                    onChange={(e) => setIsApproximate(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D6CEBE] text-[#1E3A8A] focus:ring-[#1E3A8A]"
                  />
                  <label
                    htmlFor="ev-approx"
                    className="text-xs font-medium text-[#44403C] dark:text-[#CBD5E1]"
                  >
                    Data approssimativa (aggiunge &ldquo;ca.&rdquo;)
                  </label>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="ev-scriptures"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
              >
                Riferimenti Scritturali
              </label>
              <input
                id="ev-scriptures"
                type="text"
                value={scriptureRefs}
                onChange={(e) => setScriptureRefs(e.target.value)}
                placeholder="Es. Genesi 10:25; Atti 15:1-29"
                className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>

            <div>
              <label
                htmlFor="ev-interval-note"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
              >
                Nota Intervallo (opzionale)
              </label>
              <input
                id="ev-interval-note"
                type="text"
                value={customIntervalNote}
                onChange={(e) => setCustomIntervalNote(e.target.value)}
                placeholder="Il calcolo da Adamo e dal precedente è automatico"
                className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>
          </div>

          {/* Card Node Color */}
          <div className="pt-1">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
              Colore della Scheda / Nodo
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {(Object.keys(CARD_COLOR_MAP) as CardColorKey[]).map((key) => {
                const c = CARD_COLOR_MAP[key];
                const selected = color === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setColor(key)}
                    aria-pressed={selected}
                    className={`inline-flex min-h-[34px] items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#1C1917] bg-[#FFFFFF] text-[#1C1917] shadow-2xs dark:border-[#F3F0E8] dark:bg-[#212834] dark:text-[#F3F0E8]'
                        : 'border-[#E5DFD3] bg-transparent text-[#57534E] dark:border-[#2A313C] dark:text-[#9CA3AF]'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: c.hex }}
                      aria-hidden="true"
                    />
                    <span>{c.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          </fieldset>

          {/* Sezione 2: Contesto Storico e Biblico */}
          <fieldset className="min-w-0 space-y-4 rounded-lg border border-[#E5DFD3] bg-[#FBF9F5] p-4 dark:border-[#2A313C] dark:bg-[#11161F]">
            <legend className="px-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E] dark:text-[#9CA3AF]">
              2. Contesto Storico e Biblico
            </legend>
            <div>
              <label
                htmlFor="ev-short-desc"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
              >
                Breve Descrizione *
              </label>
              <textarea
                id="ev-short-desc"
                rows={2}
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Sintesi visibile direttamente sulla scheda della timeline..."
                className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-3 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>

            <div>
              <label
                htmlFor="ev-detail-desc"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
              >
                Approfondimento Dettagliato
              </label>
              <textarea
                id="ev-detail-desc"
                rows={3}
                value={detailedDescription}
                onChange={(e) => setDetailedDescription(e.target.value)}
                placeholder="Contesto esteso visibile quando si apre il menu a tendina dell'evento..."
                className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-3 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ev-characters-roles"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
                >
                  Personaggi / Ruoli coinvolti
                </label>
                <textarea
                  id="ev-characters-roles"
                  rows={2}
                  value={charactersRoles}
                  onChange={(e) => setCharactersRoles(e.target.value)}
                  placeholder="Es. Personaggi principali, ruoli, profeti o sovrani..."
                  className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-3 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                />
              </div>

              <div>
                <label
                  htmlFor="ev-places-itineraries"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
                >
                  Luoghi / Itinerari (città, regioni, spostamenti)
                </label>
                <textarea
                  id="ev-places-itineraries"
                  rows={2}
                  value={placesItineraries}
                  onChange={(e) => setPlacesItineraries(e.target.value)}
                  placeholder="Es. Città, regioni o tappe del viaggio..."
                  className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-3 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="ev-parallel-info"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
              >
                Informazioni Parallele / Sincronismi (potenze mondiali, contesti storici o eventi concomitanti)
              </label>
              <textarea
                id="ev-parallel-info"
                rows={3}
                value={parallelInfo}
                onChange={(e) => setParallelInfo(e.target.value)}
                placeholder="Sincronismi secolari, potenze mondiali, contesti storici o eventi concomitanti..."
                className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-3 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ev-world-civ"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
                >
                  Civiltà / Impero Mondiale (opzionale)
                </label>
                <input
                  id="ev-world-civ"
                  type="text"
                  value={worldCivilization}
                  onChange={(e) => setWorldCivilization(e.target.value)}
                  placeholder="Es. Impero Romano / Medio Regno Egizio"
                  className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                />
              </div>

              <div>
                <label
                  htmlFor="ev-archaeology"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
                >
                  Reperti Archeologici (opzionale)
                </label>
                <input
                  id="ev-archaeology"
                  type="text"
                  value={archaeologyEvidence}
                  onChange={(e) => setArchaeologyEvidence(e.target.value)}
                  placeholder="Es. Cilindro di Ciro, Stele di Tel Dan"
                  className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                />
              </div>
            </div>

          </fieldset>

          {/* Sezione 3: Calcoli, Note ed Etichette */}
          <fieldset className="min-w-0 space-y-4 rounded-lg border border-[#E5DFD3] bg-[#FBF9F5] p-4 dark:border-[#2A313C] dark:bg-[#11161F]">
            <legend className="px-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E] dark:text-[#9CA3AF]">
              3. Dettagli, Calcoli e Note
            </legend>

            <div>
              <label
                htmlFor="ev-calculation-details"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
              >
                Calcoli / Note di Approfondimento (passaggi e riferimenti)
              </label>
              <textarea
                id="ev-calculation-details"
                rows={2}
                value={calculationDetails}
                onChange={(e) => setCalculationDetails(e.target.value)}
                placeholder="Passaggi di calcolo cronologico, riferimenti o approfondimenti personali..."
                className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FFFFFF] p-3 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>

            <div>
              <label
                htmlFor="ev-personal-notes"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
              >
                Note Personali
              </label>
              <textarea
                id="ev-personal-notes"
                rows={2}
                value={personalNotes}
                onChange={(e) => setPersonalNotes(e.target.value)}
                placeholder="Appunti personali o domande di ricerca..."
                className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FFFFFF] p-3 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>

          {/* Custom Tags */}
          <div className="border-t border-[#E5DFD3] pt-4 dark:border-[#2A313C]">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
              Etichette / Tag Personalizzati
            </span>

            {tags.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-3">
                {tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="inline-flex items-center gap-2 border-b border-[#D6CEBE] pb-1 text-xs font-medium text-[#1C1917] dark:border-[#2A313C] dark:text-[#F3F0E8]"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-[2px]"
                      style={{ backgroundColor: tag.color }}
                      aria-hidden="true"
                    />
                    <span>{tag.label}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setTags((prev) => prev.filter((t) => t.id !== tag.id))
                      }
                      aria-label={`Rimuovi tag "${tag.label}"`}
                      className="text-[#78716C] hover:text-[#9A3412] dark:text-[#9CA3AF] dark:hover:text-[#FDBA74] cursor-pointer"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={newTagLabel}
                onChange={(e) => setNewTagLabel(e.target.value)}
                placeholder="Nuovo tag (es. Archeologia)"
                aria-label="Nome nuovo tag"
                className="w-full min-w-0 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-xs text-[#1C1917] sm:w-auto sm:flex-1 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
              <div className="flex items-center gap-1.5">
                {TAG_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => setNewTagColor(preset.hex)}
                    aria-label={`Seleziona colore tag ${preset.label}`}
                    className={`h-6 w-6 rounded-[3px] cursor-pointer ${
                      newTagColor === preset.hex
                        ? 'ring-2 ring-[#1C1917] ring-offset-1 dark:ring-[#F3F0E8]'
                        : ''
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  />
                ))}
                <input
                  type="color"
                  value={newTagColor}
                  onChange={(e) => setNewTagColor(e.target.value)}
                  aria-label="Colore personalizzato tag"
                  className="h-7 w-8 cursor-pointer rounded border border-[#D6CEBE] bg-transparent p-0.5 dark:border-[#2A313C]"
                />
              </div>
              <button
                type="button"
                onClick={handleAddTag}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[#E5DFD3] bg-[#F7F4EE] px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#EBE6DF] dark:border-[#2A313C] dark:bg-[#212834] dark:text-[#F3F0E8] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Aggiungi Tag</span>
              </button>
            </div>

            {existingTags.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-[#57534E] dark:text-[#9CA3AF]">
                <span>Esistenti:</span>
                {existingTags.slice(0, 8).map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleAddPresetTag(preset)}
                    className="inline-flex min-h-[28px] items-center gap-1 hover:underline cursor-pointer"
                  >
                    <span
                      className="h-2 w-2 rounded-[2px]"
                      style={{ backgroundColor: preset.color }}
                      aria-hidden="true"
                    />
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          </fieldset>

          {/* Sezione 4: Multimedia e Link */}
          <fieldset className="min-w-0 rounded-lg border border-[#E5DFD3] bg-[#FBF9F5] p-4 dark:border-[#2A313C] dark:bg-[#11161F]">
            <legend className="px-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E] dark:text-[#9CA3AF]">
              4. Multimedia e Link (Video, Immagini, Documenti)
            </legend>

            {media.length > 0 && (
              <ul className="mt-3 space-y-2">
                {media.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between gap-3 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-3 py-2 text-xs dark:border-[#2A313C] dark:bg-[#0D1117]"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-mono uppercase text-[10px] text-[#78716C] dark:text-[#9CA3AF]">
                        [{m.type}]
                      </span>{' '}
                      <span className="font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                        {m.title}
                      </span>
                      <div className="truncate text-[#57534E] dark:text-[#9CA3AF]">
                        {m.url}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setMedia((prev) => prev.filter((item) => item.id !== m.id))
                      }
                      aria-label={`Rimuovi media "${m.title}"`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded p-1.5 text-[#9A3412] hover:bg-[#9A3412]/10 dark:text-[#FDBA74] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-12">
              <select
                value={newMediaType}
                onChange={(e) => setNewMediaType(e.target.value as MediaType)}
                aria-label="Tipo di contenuto multimediale"
                className="min-w-0 sm:col-span-3 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-2 text-xs text-[#1C1917] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              >
                <option value="video">Video (YouTube / Vimeo / URL)</option>
                <option value="image">Immagine (URL)</option>
                <option value="map">Mappa / Località (URL)</option>
                <option value="link">Documento / Link</option>
              </select>
              <input
                type="text"
                value={newMediaTitle}
                onChange={(e) => setNewMediaTitle(e.target.value)}
                placeholder="Titolo descrittivo"
                aria-label="Titolo contenuto multimediale"
                className="min-w-0 sm:col-span-4 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-xs text-[#1C1917] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
              <input
                type="url"
                value={newMediaUrl}
                onChange={(e) => setNewMediaUrl(e.target.value)}
                placeholder="https://..."
                aria-label="URL contenuto multimediale"
                className="min-w-0 sm:col-span-3 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-xs text-[#1C1917] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
              <button
                type="button"
                onClick={handleAddMedia}
                className="min-h-[36px] sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-md border border-[#E5DFD3] bg-[#F7F4EE] px-3 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#EBE6DF] dark:border-[#2A313C] dark:bg-[#212834] dark:text-[#F3F0E8] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Aggiungi</span>
              </button>
            </div>
          </fieldset>
        </form>
      </ErrorBoundary>
    </ResponsiveDrawerSheet>
  );
}
