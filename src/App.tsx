import { useEffect, useMemo, useRef, useState } from 'react';
import { Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  BASE_TIMELINE_EVENTS,
  INITIAL_TIMELINE_EVENTS,
} from './data/initialEvents';
import { applyDoctrinalClarificationsNonDestructively } from './data/doctrinalClarifications1870_2026';
import type {
  ActiveMode,
  AppPreferences,
  ComputedTimelineEvent,
  MacroEpoch,
  TagItem,
  TimelineEditableDetailsPatch,
  TimelineEvent,
  ViewLayout,
} from './types/timeline';
import {
  filterTimelineEvents,
  sortAndComputeTimeline,
  validateImportedTimelineJson,
} from './utils/chronology';
import { CARD_COLOR_MAP } from './utils/themeTokens';
import { TopNav } from './components/TopNav';
import { HeroOverview } from './components/HeroOverview';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { TimelineEventCard } from './components/TimelineEventCard';
import { HorizontalTimeline } from './components/HorizontalTimeline';
import { ParallelHistoryView } from './components/ParallelHistoryView';
import { QuizReviewView } from './components/QuizReviewView';
import { PrintDocumentView } from './components/PrintDocumentView';
import { EventEditorModal } from './components/EventEditorModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ChronologySummarySection } from './components/ChronologySummarySection';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ResponsiveDrawerSheet } from './components/ResponsiveDrawerSheet';
import { TimelineEventDetails } from './components/TimelineEventDetails';
import { BibbiaMediaView } from './components/BibbiaMediaView';
import { RicercheView } from './components/RicercheView';
import { AuthModal } from './components/AuthModal';
import type { AuthSession, AuthSettings } from './types/auth';
import { authService } from './utils/authService';

const STORAGE_EVENTS_V1_KEY = 'cronologia_biblica_events_v1';
const STORAGE_EVENTS_KEY = 'cronologia_biblica_events_v2';
const STORAGE_PREFS_KEY = 'cronologia_biblica_prefs_v1';
const STORAGE_HORIZONTAL_DEFAULT_KEY = 'cronologia_biblica_horizontal_default_v1';
const STORAGE_CATALOG_EV_2020_MERGED_KEY = 'cronologia_biblica_catalog_ev_2020_merged';
const STORAGE_CATALOG_DOCTRINAL_2026_MERGED_KEY =
  'cronologia_biblica_doctrinal_2026_merged';

function mergeMissingBaseCatalogEvents(existing: TimelineEvent[]): TimelineEvent[] {
  const existingIds = new Set(existing.map((ev) => ev.id));
  const missing = BASE_TIMELINE_EVENTS.filter((ev) => !existingIds.has(ev.id));
  if (missing.length === 0) return existing;
  return [...existing, ...missing];
}

function loadInitialEvents(): TimelineEvent[] {
  try {
    const rawV2 = localStorage.getItem(STORAGE_EVENTS_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      const validation = validateImportedTimelineJson(parsed);
      if (validation.ok) {
        if (!localStorage.getItem(STORAGE_CATALOG_DOCTRINAL_2026_MERGED_KEY)) {
          const withBaseCatalog = localStorage.getItem(
            STORAGE_CATALOG_EV_2020_MERGED_KEY
          )
            ? validation.events
            : mergeMissingBaseCatalogEvents(validation.events);
          const merged =
            applyDoctrinalClarificationsNonDestructively(withBaseCatalog);
          localStorage.setItem(STORAGE_CATALOG_EV_2020_MERGED_KEY, '1');
          localStorage.setItem(STORAGE_CATALOG_DOCTRINAL_2026_MERGED_KEY, '1');
          return merged;
        }
        return validation.events;
      }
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
        localStorage.setItem(STORAGE_CATALOG_EV_2020_MERGED_KEY, '1');
        localStorage.setItem(STORAGE_CATALOG_DOCTRINAL_2026_MERGED_KEY, '1');
        return [...upgradedDefaults, ...customFromV1];
      }
    }

    localStorage.setItem(STORAGE_CATALOG_EV_2020_MERGED_KEY, '1');
    localStorage.setItem(STORAGE_CATALOG_DOCTRINAL_2026_MERGED_KEY, '1');
    return INITIAL_TIMELINE_EVENTS;
  } catch {
    return INITIAL_TIMELINE_EVENTS;
  }
}

function loadInitialPrefs(): AppPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_PREFS_KEY);
    const hasMigratedHorizontal = Boolean(
      localStorage.getItem(STORAGE_HORIZONTAL_DEFAULT_KEY)
    );
    if (!hasMigratedHorizontal) {
      localStorage.setItem(STORAGE_HORIZONTAL_DEFAULT_KEY, '1');
    }

    if (!raw) return { theme: 'light', layout: 'horizontal' };
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      layout: !hasMigratedHorizontal
        ? 'horizontal'
        : parsed.layout === 'vertical'
        ? 'vertical'
        : 'horizontal',
    };
  } catch {
    return { theme: 'light', layout: 'horizontal' };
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
  const [selectedHorizontalId, setSelectedHorizontalId] = useState<string | null>(
    null
  );
  const [saveStatusText, setSaveStatusText] = useState('Salvato automaticamente');
  const [importError, setImportError] = useState<string | null>(null);

  // Modal & Confirm states
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<TimelineEvent | null>(null);
  const [verticalDrawerEventId, setVerticalDrawerEventId] = useState<
    string | null
  >(null);
  const [deleteTarget, setDeleteTarget] = useState<ComputedTimelineEvent | null>(
    null
  );
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [mediaAddSignal, setMediaAddSignal] = useState(0);
  const [ricercheAddSignal, setRicercheAddSignal] = useState(0);
  const [isDesktopExpanded, setIsDesktopExpanded] = useState(false);

  // Isolated optional authentication state (never blocks data access)
  const [authSession, setAuthSession] = useState<AuthSession | null>(() =>
    authService.loadSession()
  );
  const [authSettings, setAuthSettings] = useState<AuthSettings>(() =>
    authService.loadSettings()
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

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

  const activeHorizontalId = useMemo(() => {
    if (filteredEvents.length === 0) return null;
    if (
      selectedHorizontalId &&
      filteredEvents.some((ev) => ev.id === selectedHorizontalId)
    ) {
      return selectedHorizontalId;
    }
    return filteredEvents[0].id;
  }, [filteredEvents, selectedHorizontalId]);

  const verticalDrawerEvent = useMemo(() => {
    if (!verticalDrawerEventId) return null;
    return (
      filteredEvents.find((ev) => ev.id === verticalDrawerEventId) ??
      computedEvents.find((ev) => ev.id === verticalDrawerEventId) ??
      null
    );
  }, [verticalDrawerEventId, filteredEvents, computedEvents]);

  const handleSelectHorizontalEvent = (id: string) => {
    const prevId = activeHorizontalId;
    setSelectedHorizontalId(id);
    if (prevId && prevId !== id && expandedIds[prevId]) {
      setExpandedIds((prev) => ({ ...prev, [id]: true }));
    }
  };

  const handleToggleExpand = (id: string) => {
    if (prefs.layout === 'horizontal') {
      if (activeHorizontalId && id !== activeHorizontalId) {
        setSelectedHorizontalId(id);
        setExpandedIds((prev) => ({ ...prev, [id]: true }));
        return;
      }
      setSelectedHorizontalId(id);
    }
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

  const isGuestLocked = authSettings.guestEditLockEnabled && !authSession;

  const requireAuthForMutation = (): boolean => {
    if (!isGuestLocked) return true;
    setAuthNotice(
      'Le modifiche sono protette dal blocco ospite. Accedi con il tuo account locale per modificare, aggiungere o eliminare dati.'
    );
    setAuthModalOpen(true);
    return false;
  };

  const handleUpdatePersonalNotes = (id: string, notes: string) => {
    if (!requireAuthForMutation()) return;
    setEvents((prev) =>
      prev.map((ev) => (ev.id === id ? { ...ev, personalNotes: notes } : ev))
    );
  };

  const handleUpdateEventFields = (
    id: string,
    patch: TimelineEditableDetailsPatch
  ) => {
    if (!requireAuthForMutation()) return;
    setEvents((prev) =>
      prev.map((ev) => (ev.id === id ? { ...ev, ...patch } : ev))
    );
  };

  const handleOpenCreateModal = () => {
    if (!requireAuthForMutation()) return;
    setEditingEvent(null);
    setEditorOpen(true);
  };

  const handleOpenEditModal = (ev: ComputedTimelineEvent) => {
    if (!requireAuthForMutation()) return;
    setEditingEvent(ev);
    setEditorOpen(true);
  };

  const handleRequestDelete = (ev: ComputedTimelineEvent) => {
    if (!requireAuthForMutation()) return;
    setDeleteTarget(ev);
  };

  const handleRequestReset = () => {
    if (!requireAuthForMutation()) return;
    setResetConfirmOpen(true);
  };

  const handleSaveEvent = (saved: TimelineEvent) => {
    setEvents((prev) => {
      const exists = prev.some((e) => e.id === saved.id);
      if (exists) {
        return prev.map((e) => (e.id === saved.id ? saved : e));
      }
      return [...prev, saved];
    });
    setSelectedHorizontalId(saved.id);
    if (prefs.layout === 'horizontal') {
      setExpandedIds((prev) => ({ ...prev, [saved.id]: true }));
    } else if (verticalDrawerEventId) {
      setVerticalDrawerEventId(saved.id);
    }
    setEditorOpen(false);
    setEditingEvent(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id));
    if (verticalDrawerEventId === deleteTarget.id) {
      setVerticalDrawerEventId(null);
    }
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
    if (!requireAuthForMutation()) return;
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
    setVerticalDrawerEventId(null);
    setImportError(null);
    setResetConfirmOpen(false);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedMacroEpoch('ALL');
    setSelectedTag('ALL');
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedMacroEpoch !== 'ALL' ||
    selectedTag !== 'ALL';

  const verticalDrawerPalette = verticalDrawerEvent
    ? CARD_COLOR_MAP[verticalDrawerEvent.color] ?? CARD_COLOR_MAP.lapis
    : CARD_COLOR_MAP.lapis;

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#FBF9F5] text-[#1C1917] dark:bg-[#0D1117] dark:text-[#F3F0E8] print:bg-white print:text-black">
      <TopNav
        activeMode={activeMode}
        onChangeMode={setActiveMode}
        onAddEvent={handleOpenCreateModal}
        onAddMedia={() => {
          if (!requireAuthForMutation()) return;
          setMediaAddSignal((n) => n + 1);
        }}
        onAddRicerche={() => {
          if (!requireAuthForMutation()) return;
          setRicercheAddSignal((n) => n + 1);
        }}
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
        onRequestReset={handleRequestReset}
        isDesktopExpanded={isDesktopExpanded}
        onToggleDesktopExpanded={() => setIsDesktopExpanded((v) => !v)}
        authSession={authSession}
        guestEditLockEnabled={authSettings.guestEditLockEnabled}
        onOpenAuthModal={() => {
          setAuthNotice(null);
          setAuthModalOpen(true);
        }}
        onLogout={() => {
          authService.logout();
          setAuthSession(null);
        }}
        onUpdateDisplayName={(newName) => {
          if (!authSession) {
            return { ok: false, error: 'Nessuna sessione attiva.' };
          }
          const res = authService.updateDisplayName(authSession.userId, newName);
          if (res.ok && res.data) {
            setAuthSession(res.data);
          }
          return res;
        }}
        onChangePassword={async (input) => {
          if (!authSession) {
            return { ok: false, error: 'Nessuna sessione attiva.' };
          }
          return authService.changePassword({
            userId: authSession.userId,
            ...input,
          });
        }}
        onToggleGuestEditLock={(enabled) => {
          const next = { guestEditLockEnabled: enabled };
          const res = authService.saveSettings(next);
          if (res.ok && res.data) {
            setAuthSettings(res.data);
          }
        }}
      />

      {isGuestLocked && (
        <div
          data-testid="guest-lock-banner"
          className="print:hidden border-b border-[#B45309]/25 bg-[#FEF3C7]/60 px-3 py-1.5 text-center text-xs text-[#78350F] dark:border-[#D97706]/30 dark:bg-[#D97706]/12 dark:text-[#FCD34D]"
        >
          <span>Modalità lettura ospite attiva: le modifiche sono bloccate. </span>
          <button
            type="button"
            onClick={() => {
              setAuthNotice(null);
              setAuthModalOpen(true);
            }}
            className="font-semibold underline hover:no-underline cursor-pointer"
          >
            Accedi per sbloccare
          </button>
        </div>
      )}

      <main className="min-w-0 flex-1">
        {activeMode === 'timeline' && (
          <div className="print:hidden">
            <HeroOverview
              totalEvents={computedEvents.length}
              filteredCount={filteredEvents.length}
              isDesktopExpanded={isDesktopExpanded}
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
              onExpandAll={handleExpandAll}
              onCollapseAll={handleCollapseAll}
              importError={importError}
              onClearImportError={() => setImportError(null)}
              isDesktopExpanded={isDesktopExpanded}
              onToggleDesktopExpanded={() => setIsDesktopExpanded((v) => !v)}
            />
          </div>
        )}

        {activeMode === 'timeline' && (
          <div id="timeline">
            <section
              aria-label="Linea del tempo cronologica"
              className="mx-auto max-w-[1480px] px-3 py-3 sm:px-6 sm:py-4 lg:max-w-none lg:w-full lg:px-6 xl:px-8 lg:py-3"
            >
              <div
                className={`mb-2.5 flex flex-wrap items-center justify-between gap-3 ${
                  isDesktopExpanded ? 'lg:hidden' : ''
                }`}
              >
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                    Sequenza Cronologica
                  </h2>
                  <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#9CA3AF]">
                    {filteredEvents.length}{' '}
                    {filteredEvents.length === 1
                      ? 'evento visualizzato'
                      : 'eventi visualizzati'}
                    {hasActiveFilters
                      ? ' (con filtri attivi)'
                      : ' in ordine cronologico continuo'}
                  </p>
                </div>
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
                          onClick={handleRequestReset}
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
                <ErrorBoundary sectionTitle="Linea del Tempo Verticale">
                  <div
                    className="relative space-y-6"
                    data-testid="timeline-vertical-container"
                  >
                    <div
                      aria-hidden="true"
                      className="print:hidden absolute bottom-6 left-[9px] top-6 w-1 rounded-full bg-gradient-to-b from-[#1E3A8A] via-[#B45309] to-[#14532D] opacity-80 dark:from-[#3B82F6] dark:via-[#F59E0B] dark:to-[#22C55E]"
                    />
                    {filteredEvents.map((ev, idx) => (
                      <TimelineEventCard
                        key={ev.id}
                        event={ev}
                        index={idx}
                        layout="vertical"
                        isExpanded={Boolean(expandedIds[ev.id])}
                        onToggleExpand={handleToggleExpand}
                        onOpenDrawer={(selected) =>
                          setVerticalDrawerEventId(selected.id)
                        }
                        onEdit={handleOpenEditModal}
                        onDelete={handleRequestDelete}
                        onUpdatePersonalNotes={handleUpdatePersonalNotes}
                        onUpdateEventFields={handleUpdateEventFields}
                        onSelectTagFilter={(label) =>
                          setSelectedTag((curr) =>
                            curr === label ? 'ALL' : label
                          )
                        }
                        selectedTag={selectedTag}
                      />
                    ))}
                  </div>
                </ErrorBoundary>
              ) : (
                <ErrorBoundary sectionTitle="Linea del Tempo Orizzontale">
                  <HorizontalTimeline
                    events={filteredEvents}
                    selectedEventId={activeHorizontalId}
                    onSelectEvent={handleSelectHorizontalEvent}
                    expandedIds={expandedIds}
                    onToggleExpand={handleToggleExpand}
                    onEdit={handleOpenEditModal}
                    onDelete={handleRequestDelete}
                    onUpdatePersonalNotes={handleUpdatePersonalNotes}
                    onUpdateEventFields={handleUpdateEventFields}
                    onSelectTagFilter={(label) =>
                      setSelectedTag((curr) => (curr === label ? 'ALL' : label))
                    }
                    selectedTag={selectedTag}
                    isDesktopExpanded={isDesktopExpanded}
                    onToggleDesktopExpanded={() =>
                      setIsDesktopExpanded((v) => !v)
                    }
                  />
                </ErrorBoundary>
              )}
            </section>

            <ChronologySummarySection />
          </div>
        )}

        {activeMode === 'parallel' && (
          <ErrorBoundary sectionTitle="Vista Parallela">
            <ParallelHistoryView
              events={filteredEvents}
              onEditEvent={handleOpenEditModal}
            />
          </ErrorBoundary>
        )}

        {activeMode === 'quiz' && (
          <ErrorBoundary sectionTitle="Quiz di Ripasso">
            <QuizReviewView events={computedEvents} />
          </ErrorBoundary>
        )}

        {activeMode === 'print' && (
          <ErrorBoundary sectionTitle="Stampa e PDF">
            <PrintDocumentView
              events={hasActiveFilters ? filteredEvents : computedEvents}
            />
          </ErrorBoundary>
        )}

        {activeMode === 'media' && (
          <ErrorBoundary sectionTitle="Bibbia Media">
            <BibbiaMediaView
              externalOpenAddSignal={mediaAddSignal}
              isDesktopExpanded={isDesktopExpanded}
            />
          </ErrorBoundary>
        )}

        {activeMode === 'ricerche' && (
          <ErrorBoundary sectionTitle="Ricerche">
            <RicercheView
              timelineEvents={computedEvents}
              externalOpenAddSignal={ricercheAddSignal}
              isDesktopExpanded={isDesktopExpanded}
            />
          </ErrorBoundary>
        )}
      </main>

      <footer className="print:hidden border-t border-[#E5DFD3] bg-[#FBF9F5] py-6 text-xs text-[#57534E] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#9CA3AF]">
        <div className="mx-auto flex max-w-[1480px] flex-col items-start justify-between gap-3 px-4 sm:flex-row sm:items-center sm:px-6 lg:max-w-none lg:w-full lg:px-6 xl:px-8">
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

      <ResponsiveDrawerSheet
        isOpen={Boolean(verticalDrawerEvent && prefs.layout === 'vertical')}
        onClose={() => setVerticalDrawerEventId(null)}
        title={verticalDrawerEvent?.title ?? ''}
        subtitle={
          verticalDrawerEvent
            ? `${verticalDrawerEvent.displayDate} · ${verticalDrawerEvent.macroEpoch}`
            : undefined
        }
        accentTopClass={verticalDrawerPalette.topAccentClass}
        closeAriaLabel="Chiudi pannello approfondimento"
        testId="vertical-detail-panel"
        headerBadge={
          verticalDrawerEvent?.scriptureRefs ? (
            <span className="inline-block text-xs font-medium text-[#78350F] dark:text-[#FCD34D]">
              {verticalDrawerEvent.scriptureRefs}
            </span>
          ) : undefined
        }
        footer={
          verticalDrawerEvent ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenEditModal(verticalDrawerEvent)}
                  aria-label={`Modifica "${verticalDrawerEvent.title}"`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Modifica</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRequestDelete(verticalDrawerEvent)}
                  aria-label={`Elimina "${verticalDrawerEvent.title}"`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/10 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#FDBA74] dark:hover:bg-[#EA580C]/15 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Elimina</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setVerticalDrawerEventId(null)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-md bg-[#1E3A8A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-colors cursor-pointer"
              >
                Chiudi
              </button>
            </div>
          ) : undefined
        }
      >
        {verticalDrawerEvent && (
          <ErrorBoundary sectionTitle="Dettagli Evento">
            <TimelineEventDetails
              event={verticalDrawerEvent}
              id={`accordion-body-${verticalDrawerEvent.id}`}
              showIdentitySection
              onEdit={handleOpenEditModal}
              onUpdatePersonalNotes={handleUpdatePersonalNotes}
              onUpdateEventFields={handleUpdateEventFields}
              onSelectTagFilter={(label) =>
                setSelectedTag((curr) => (curr === label ? 'ALL' : label))
              }
              selectedTag={selectedTag}
              className="rounded-md border border-[#E5DFD3] dark:border-[#2A313C]"
            />
          </ErrorBoundary>
        )}
      </ResponsiveDrawerSheet>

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
        message={`Tutti gli eventi personalizzati e le note modificate saranno sostituiti dai ${INITIAL_TIMELINE_EVENTS.length} nodi cronologici predefiniti. Ti consigliamo di esportare prima un backup in JSON.`}
        confirmLabel="Ripristina Predefiniti"
        danger
        onConfirm={handleConfirmReset}
        onCancel={() => setResetConfirmOpen(false)}
      />

      <AuthModal
        isOpen={authModalOpen}
        notice={authNotice}
        onClose={() => {
          setAuthModalOpen(false);
          setAuthNotice(null);
        }}
        onAuthenticated={(session) => {
          setAuthSession(session);
          setAuthModalOpen(false);
          setAuthNotice(null);
        }}
      />
    </div>
  );
}
