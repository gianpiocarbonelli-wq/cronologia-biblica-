import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, RotateCcw } from 'lucide-react';
import { INITIAL_TIMELINE_EVENTS } from './data/initialEvents';
import type {
  ActiveMode,
  AppPreferences,
  ComputedTimelineEvent,
  MacroEpoch,
  TagItem,
  TimelineEvent,
  ViewLayout,
} from './types/timeline';
import {
  filterTimelineEvents,
  sortAndComputeTimeline,
  validateImportedTimelineJson,
} from './utils/chronology';
import { TopNav } from './components/TopNav';
import { HeroOverview } from './components/HeroOverview';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { TimelineEventCard } from './components/TimelineEventCard';
import { ParallelHistoryView } from './components/ParallelHistoryView';
import { QuizReviewView } from './components/QuizReviewView';
import { PrintDocumentView } from './components/PrintDocumentView';
import { EventEditorModal } from './components/EventEditorModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ChronologySummarySection } from './components/ChronologySummarySection';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_EVENTS_V1_KEY = 'cronologia_biblica_events_v1';
const STORAGE_EVENTS_KEY = 'cronologia_biblica_events_v2';
const STORAGE_PREFS_KEY = 'cronologia_biblica_prefs_v1';

function loadInitialEvents(): TimelineEvent[] {
  try {
    const rawV2 = localStorage.getItem(STORAGE_EVENTS_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      const validation = validateImportedTimelineJson(parsed);
      if (validation.ok) return validation.events;
    }

    // Preserve any user-created non-default events or notes from v1 if present
    const rawV1 = localStorage.getItem(STORAGE_EVENTS_V1_KEY);
    if (rawV1) {
      const parsedV1 = JSON.parse(rawV1);
      const valV1 = validateImportedTimelineJson(parsedV1);
      if (valV1.ok) {
        const customFromV1 = valV1.events.filter((ev) => !ev.isDefault);
        const notesById = new Map(
          valV1.events
            .filter((ev) => ev.personalNotes.trim())
            .map((ev) => [ev.id, ev.personalNotes])
        );
        const upgradedDefaults = INITIAL_TIMELINE_EVENTS.map((ev) => ({
          ...ev,
          personalNotes: notesById.get(ev.id) ?? ev.personalNotes,
        }));
        return [...upgradedDefaults, ...customFromV1];
      }
    }

    return INITIAL_TIMELINE_EVENTS;
  } catch {
    return INITIAL_TIMELINE_EVENTS;
  }
}

function loadInitialPrefs(): AppPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_PREFS_KEY);
    if (!raw) return { theme: 'light', layout: 'vertical' };
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      layout: parsed.layout === 'horizontal' ? 'horizontal' : 'vertical',
    };
  } catch {
    return { theme: 'light', layout: 'vertical' };
  }
}

export default function App() {
  const [events, setEvents] = useState<TimelineEvent[]>(loadInitialEvents);
  const [prefs, setPrefs] = useState<AppPreferences>(loadInitialPrefs);
  const [activeMode, setActiveMode] = useState<ActiveMode>('timeline');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMacroEpoch, setSelectedMacroEpoch] = useState<
    MacroEpoch | 'ALL'
  >('ALL');
  const [selectedTag, setSelectedTag] = useState<string | 'ALL'>('ALL');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [saveStatusText, setSaveStatusText] = useState('Salvato automaticamente');
  const [importError, setImportError] = useState<string | null>(null);

  // Modal & Confirm states
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<TimelineEvent | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ComputedTimelineEvent | null>(
    null
  );
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const horizontalTrackRef = useRef<HTMLDivElement | null>(null);
  const isFirstRender = useRef(true);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [prefs]);

  // Autosave events on every modification
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(events));
    } catch {
      setSaveStatusText('Errore salvataggio locale');
      return;
    }

    if (isFirstRender.current) {
      isFirstRender.current = false;
      setSaveStatusText('Salvato automaticamente');
      return;
    }

    setSaveStatusText('Salvataggio...');
    const timer = window.setTimeout(() => {
      setSaveStatusText('Salvato automaticamente');
    }, 180);

    return () => window.clearTimeout(timer);
  }, [events]);

  const computedEvents = useMemo(
    () => sortAndComputeTimeline(events),
    [events]
  );

  const filteredEvents = useMemo(
    () =>
      filterTimelineEvents(computedEvents, {
        query: searchQuery,
        macroEpoch: selectedMacroEpoch,
        tagLabel: selectedTag,
      }),
    [computedEvents, searchQuery, selectedMacroEpoch, selectedTag]
  );

  const availableTags = useMemo(() => {
    const map = new Map<
      string,
      { id: string; label: string; color: string; count: number }
    >();
    for (const ev of events) {
      const seenInEvent = new Set<string>();
      for (const tag of ev.tags) {
        const key = tag.label.toLowerCase();
        if (seenInEvent.has(key)) continue;
        seenInEvent.add(key);
        const existing = map.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          map.set(key, {
            id: tag.id,
            label: tag.label,
            color: tag.color,
            count: 1,
          });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.label.localeCompare(b.label, 'it')
    );
  }, [events]);

  const uniqueTagItems: TagItem[] = useMemo(
    () => availableTags.map(({ id, label, color }) => ({ id, label, color })),
    [availableTags]
  );

  const handleToggleExpand = (id: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleExpandAll = () => {
    const next: Record<string, boolean> = {};
    for (const ev of filteredEvents) {
      next[ev.id] = true;
    }
    setExpandedIds(next);
  };

  const handleCollapseAll = () => {
    setExpandedIds({});
  };

  const handleUpdatePersonalNotes = (id: string, notes: string) => {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === id ? { ...ev, personalNotes: notes } : ev))
    );
  };

  const handleOpenCreateModal = () => {
    setEditingEvent(null);
    setEditorOpen(true);
  };

  const handleOpenEditModal = (ev: ComputedTimelineEvent) => {
    setEditingEvent(ev);
    setEditorOpen(true);
  };

  const handleSaveEvent = (saved: TimelineEvent) => {
    setEvents((prev) => {
      const exists = prev.some((e) => e.id === saved.id);
      if (exists) {
        return prev.map((e) => (e.id === saved.id ? saved : e));
      }
      return [...prev, saved];
    });
    setExpandedIds((prev) => ({ ...prev, [saved.id]: true }));
    setEditorOpen(false);
    setEditingEvent(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 2,
      events,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `cronologia-biblica-backup-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJsonFile = (file: File) => {
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '');
        const parsed = JSON.parse(text);
        const result = validateImportedTimelineJson(parsed);
        if (!result.ok) {
          setImportError(result.error);
          return;
        }
        setEvents(result.events);
        setSearchQuery('');
        setSelectedMacroEpoch('ALL');
        setSelectedTag('ALL');
        setExpandedIds({});
      } catch {
        setImportError(
          'Impossibile leggere il file JSON selezionato. Verifica che il formato sia valido.'
        );
      }
    };
    reader.onerror = () => {
      setImportError('Errore durante la lettura del file selezionato.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleConfirmReset = () => {
    setEvents(INITIAL_TIMELINE_EVENTS);
    setSearchQuery('');
    setSelectedMacroEpoch('ALL');
    setSelectedTag('ALL');
    setExpandedIds({});
    setImportError(null);
    setResetConfirmOpen(false);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedMacroEpoch('ALL');
    setSelectedTag('ALL');
  };

  const scrollHorizontal = (direction: 'left' | 'right') => {
    if (!horizontalTrackRef.current) return;
    const offset = direction === 'left' ? -420 : 420;
    horizontalTrackRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedMacroEpoch !== 'ALL' ||
    selectedTag !== 'ALL';

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917] dark:bg-[#0D1117] dark:text-[#F3F0E8] print:bg-white print:text-black">
      <TopNav
        activeMode={activeMode}
        onChangeMode={setActiveMode}
        onAddEvent={handleOpenCreateModal}
      />

      <main className="flex-1">
        {activeMode === 'timeline' && (
          <div className="print:hidden">
            <HeroOverview
              totalEvents={computedEvents.length}
              filteredCount={filteredEvents.length}
            />
          </div>
        )}

        {(activeMode === 'timeline' || activeMode === 'parallel') && (
          <div className="print:hidden">
            <WorkspaceToolbar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedMacroEpoch={selectedMacroEpoch}
              onSelectMacroEpoch={setSelectedMacroEpoch}
              selectedTag={selectedTag}
              onSelectTag={setSelectedTag}
              availableTags={availableTags}
              layout={prefs.layout}
              onLayoutChange={(layout: ViewLayout) =>
                setPrefs((p) => ({ ...p, layout }))
              }
              theme={prefs.theme}
              onToggleTheme={() =>
                setPrefs((p) => ({
                  ...p,
                  theme: p.theme === 'light' ? 'dark' : 'light',
                }))
              }
              saveStatusText={saveStatusText}
              onExportJson={handleExportJson}
              onImportJsonFile={handleImportJsonFile}
              onRequestReset={() => setResetConfirmOpen(true)}
              onExpandAll={handleExpandAll}
              onCollapseAll={handleCollapseAll}
              importError={importError}
              onClearImportError={() => setImportError(null)}
            />
          </div>
        )}

        {activeMode === 'timeline' && (
          <div id="timeline">
            <section
              aria-label="Linea del tempo cronologica"
              className="mx-auto max-w-[1280px] px-4 py-7 sm:px-6 lg:px-8"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                    Sequenza Cronologica
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#57534E] dark:text-[#9CA3AF]">
                    {filteredEvents.length}{' '}
                    {filteredEvents.length === 1
                      ? 'evento visualizzato'
                      : 'eventi visualizzati'}
                    {hasActiveFilters
                      ? ' (con filtri attivi)'
                      : ' in ordine cronologico continuo'}
                  </p>
                </div>

                {prefs.layout === 'horizontal' && filteredEvents.length > 0 && (
                  <div className="print:hidden flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => scrollHorizontal('left')}
                      aria-label="Scorri linea del tempo a sinistra"
                      className="inline-flex items-center gap-1 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:hover:bg-[#212834] cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Precedenti</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollHorizontal('right')}
                      aria-label="Scorri linea del tempo a destra"
                      className="inline-flex items-center gap-1 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:hover:bg-[#212834] cursor-pointer"
                    >
                      <span>Successivi</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {filteredEvents.length === 0 ? (
                <div className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-10 text-center dark:border-[#2A313C] dark:bg-[#161B22]">
                  <h3 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                    Nessun evento trovato
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#57534E] dark:text-[#9CA3AF]">
                    {hasActiveFilters
                      ? 'Nessun nodo cronologico corrisponde ai criteri di ricerca o ai filtri selezionati.'
                      : 'La cronologia è attualmente vuota. Puoi aggiungere un nuovo evento o ripristinare la cronologia predefinita.'}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {hasActiveFilters ? (
                      <button
                        type="button"
                        onClick={handleClearFilters}
                        className="rounded-md bg-[#1E3A8A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
                      >
                        Cancella tutti i filtri
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={handleOpenCreateModal}
                          className="inline-flex items-center gap-2 rounded-md bg-[#1E3A8A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          <span>Aggiungi Evento</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setResetConfirmOpen(true)}
                          className="inline-flex items-center gap-2 rounded-md border border-[#E5DFD3] px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:text-[#F3F0E8] cursor-pointer"
                        >
                          <RotateCcw className="h-4 w-4" aria-hidden="true" />
                          <span>Ripristina Predefiniti</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ) : prefs.layout === 'vertical' ? (
                <div
                  className="relative space-y-6"
                  data-testid="timeline-vertical-container"
                >
                  <div
                    aria-hidden="true"
                    className="print:hidden absolute bottom-6 left-[9px] top-6 w-px bg-[#D6CEBE] dark:bg-[#2A313C]"
                  />
                  {filteredEvents.map((ev, idx) => (
                    <TimelineEventCard
                      key={ev.id}
                      event={ev}
                      index={idx}
                      layout="vertical"
                      isExpanded={Boolean(expandedIds[ev.id])}
                      onToggleExpand={handleToggleExpand}
                      onEdit={handleOpenEditModal}
                      onDelete={setDeleteTarget}
                      onUpdatePersonalNotes={handleUpdatePersonalNotes}
                      onSelectTagFilter={(label) =>
                        setSelectedTag((curr) =>
                          curr === label ? 'ALL' : label
                        )
                      }
                    />
                  ))}
                </div>
              ) : (
                <div
                  ref={horizontalTrackRef}
                  data-testid="timeline-horizontal-container"
                  className="timeline-scroll relative flex items-stretch gap-6 overflow-x-auto px-2 pb-6 pt-2"
                >
                  {filteredEvents.map((ev, idx) => (
                    <div key={ev.id} className="relative flex shrink-0">
                      {idx < filteredEvents.length - 1 && (
                        <div
                          aria-hidden="true"
                          className="absolute left-11 right-[-24px] top-[9px] h-px bg-[#D6CEBE] dark:bg-[#2A313C]"
                        />
                      )}
                      <TimelineEventCard
                        event={ev}
                        index={idx}
                        layout="horizontal"
                        isExpanded={Boolean(expandedIds[ev.id])}
                        onToggleExpand={handleToggleExpand}
                        onEdit={handleOpenEditModal}
                        onDelete={setDeleteTarget}
                        onUpdatePersonalNotes={handleUpdatePersonalNotes}
                        onSelectTagFilter={(label) =>
                          setSelectedTag((curr) =>
                            curr === label ? 'ALL' : label
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>

            <ChronologySummarySection />
          </div>
        )}

        {activeMode === 'parallel' && (
          <ParallelHistoryView
            events={filteredEvents}
            onEditEvent={handleOpenEditModal}
          />
        )}

        {activeMode === 'quiz' && <QuizReviewView events={computedEvents} />}

        {activeMode === 'print' && (
          <PrintDocumentView
            events={hasActiveFilters ? filteredEvents : computedEvents}
          />
        )}
      </main>

      <footer className="print:hidden border-t border-[#E5DFD3] bg-[#FBF9F5] py-6 text-xs text-[#57534E] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#9CA3AF]">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-3 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>
            Cronologia Biblica Completa e Multimediale · PWA offline-ready ·
            Computo continuo dal 4026 a.E.V. senza anno zero.
          </p>
          <p>
            I dati e le note personali vengono salvati localmente nel browser.
          </p>
        </div>
      </footer>

      <OfflineIndicator />

      <EventEditorModal
        isOpen={editorOpen}
        editingEvent={editingEvent}
        existingTags={uniqueTagItems}
        onSave={handleSaveEvent}
        onClose={() => {
          setEditorOpen(false);
          setEditingEvent(null);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Eliminare questo evento?"
        message={
          deleteTarget
            ? `Stai per rimuovere "${deleteTarget.title}" (${deleteTarget.displayDate}) dalla linea del tempo. Gli intervalli cronologici degli eventi successivi verranno ricalcolati automaticamente.`
            : ''
        }
        confirmLabel="Elimina Evento"
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        isOpen={resetConfirmOpen}
        title="Ripristinare i dati predefiniti?"
        message="Tutti gli eventi personalizzati e le note modificate saranno sostituiti dai 18 nodi cronologici originali. Ti consigliamo di esportare prima un backup in JSON."
        confirmLabel="Ripristina Predefiniti"
        danger
        onConfirm={handleConfirmReset}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
}
