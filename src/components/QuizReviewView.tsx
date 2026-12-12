import { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import type { ComputedTimelineEvent, MacroEpoch } from '../types/timeline';
import { MACRO_EPOCHS } from '../utils/chronology';
import { generateChronologyQuiz } from '../utils/quizGenerator';

interface QuizReviewViewProps {
  events: ComputedTimelineEvent[];
}

export function QuizReviewView({ events }: QuizReviewViewProps) {
  const [selectedEpoch, setSelectedEpoch] = useState<MacroEpoch | 'ALL'>('ALL');
  const [questionCount, setQuestionCount] = useState<number>(8);
  const [seed, setSeed] = useState<number>(42);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);
  const [answersLog, setAnswersLog] = useState<
    { questionId: string; isCorrect: boolean }[]
  >([]);
  const [finished, setFinished] = useState<boolean>(false);

  const questions = useMemo(
    () =>
      generateChronologyQuiz(events, {
        macroEpoch: selectedEpoch,
        maxQuestions: questionCount,
        seed,
      }),
    [events, selectedEpoch, questionCount, seed]
  );

  const resetQuizState = (nextSeed: number) => {
    setSeed(nextSeed);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setAnswersLog([]);
    setFinished(false);
  };

  const handleEpochChange = (epoch: MacroEpoch | 'ALL') => {
    setSelectedEpoch(epoch);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setAnswersLog([]);
    setFinished(false);
  };

  const handleCountChange = (count: number) => {
    setQuestionCount(count);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setAnswersLog([]);
    setFinished(false);
  };

  const activeQuestion = questions[currentIndex];
  const hasAnswered = selectedOption !== null;

  const handleSelectOption = (idx: number) => {
    if (hasAnswered || !activeQuestion) return;
    setSelectedOption(idx);
    const isCorrect = idx === activeQuestion.correctIndex;
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
    setAnswersLog((prev) => [
      ...prev,
      { questionId: activeQuestion.id, isCorrect },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  const percentage =
    questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <section
      aria-label="Quiz di Ripasso Interattivo"
      className="mx-auto max-w-[960px] px-4 py-8 sm:px-6 lg:px-8"
      data-testid="quiz-review-view"
    >
      {/* Header & Controls */}
      <div className="mb-6 flex flex-col gap-4 border-b border-[#E5DFD3] pb-5 dark:border-[#2A313C] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#78350F] dark:text-[#FBBF24]">
            Verifica Dinamica sui Dati in Archivio
          </p>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
            Quiz di Ripasso Cronologico
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#57534E] dark:text-[#9CA3AF]">
            Domande generate automaticamente dalle date, dagli intervalli e dai
            sincronismi storici attualmente presenti nella tua linea del tempo.
          </p>
        </div>

        <button
          type="button"
          onClick={() => resetQuizState(seed + 13)}
          className="inline-flex items-center gap-2 self-start rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Genera Nuovo Quiz</span>
        </button>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-4 dark:border-[#2A313C] dark:bg-[#161B22] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
            Epoca:
          </span>
          <button
            type="button"
            onClick={() => handleEpochChange('ALL')}
            aria-pressed={selectedEpoch === 'ALL'}
            className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
              selectedEpoch === 'ALL'
                ? 'bg-[#1E3A8A] text-white dark:bg-[#D97706] dark:text-[#0D1117]'
                : 'border border-[#E5DFD3] text-[#44403C] hover:bg-[#F7F4EE] dark:border-[#2A313C] dark:text-[#CBD5E1]'
            }`}
          >
            Tutte
          </button>
          {MACRO_EPOCHS.filter((ep) => ep !== 'Compimento Profetico').map(
            (ep) => (
              <button
                key={ep}
                type="button"
                onClick={() => handleEpochChange(ep)}
                aria-pressed={selectedEpoch === ep}
                className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  selectedEpoch === ep
                    ? 'bg-[#1E3A8A] text-white dark:bg-[#D97706] dark:text-[#0D1117]'
                    : 'border border-[#E5DFD3] text-[#44403C] hover:bg-[#F7F4EE] dark:border-[#2A313C] dark:text-[#CBD5E1]'
                }`}
              >
                {ep}
              </button>
            )
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label
            htmlFor="quiz-count"
            className="text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
          >
            Domande:
          </label>
          <select
            id="quiz-count"
            value={questionCount}
            onChange={(e) => handleCountChange(Number(e.target.value))}
            className="rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1 text-xs font-medium text-[#1C1917] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
          >
            <option value={5}>5 domande</option>
            <option value={8}>8 domande</option>
            <option value={12}>12 domande</option>
          </select>
        </div>
      </div>

      {/* Quiz Content */}
      {questions.length === 0 ? (
        <div className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#9CA3AF]">
          Non ci sono abbastanza eventi datati in questa macro-epoca per
          generare domande. Seleziona &ldquo;Tutte&rdquo; o aggiungi nuovi
          eventi con anno a.E.V./E.V.
        </div>
      ) : finished ? (
        <div
          className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-8 text-center shadow-xs dark:border-[#2A313C] dark:bg-[#161B22]"
          data-testid="quiz-summary"
        >
          <Award
            className="mx-auto h-12 w-12 text-[#B45309] dark:text-[#FBBF24]"
            aria-hidden="true"
          />
          <h3 className="mt-4 font-serif text-3xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
            Ripasso Completato
          </h3>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#1E3A8A] dark:text-[#93C5FD]">
            {score} / {questions.length} ({percentage}%)
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#57534E] dark:text-[#9CA3AF]">
            {percentage >= 80
              ? 'Ottima padronanza della cronologia biblica e dei sincronismi storici senza anno zero.'
              : percentage >= 50
              ? 'Buon risultato: ripassa gli intervalli chiave (1.656, 430, 479, 483 e 6.014 anni) per consolidare le date cardine.'
              : 'Consigliamo di rileggere le schede espandibili nella Linea del Tempo o nella Vista Parallela e riprovare.'}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => resetQuizState(seed + 1)}
              className="inline-flex items-center gap-2 rounded-md bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Ripeti con Nuove Domande</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-xs dark:border-[#2A313C] dark:bg-[#161B22] sm:p-8">
          {/* Progress Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2EEE6] pb-4 dark:border-[#212834]">
            <div className="flex min-w-0 items-center gap-2 text-xs font-mono font-semibold text-[#57534E] dark:text-[#9CA3AF]">
              <HelpCircle className="h-4 w-4 shrink-0 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true" />
              <span>
                Domanda {currentIndex + 1} di {questions.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate text-[#78350F] dark:text-[#FBBF24]">
                {activeQuestion.category}
              </span>
            </div>
            <div className="font-mono text-xs font-semibold tabular-nums text-[#14532D] dark:text-[#86EFAC]">
              Punteggio: {score}/{answersLog.length}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EBE6DF] dark:bg-[#212834]">
            <div
              className="h-full bg-[#1E3A8A] transition-all duration-300 dark:bg-[#D97706]"
              style={{
                width: `${((currentIndex + (hasAnswered ? 1 : 0)) / questions.length) * 100}%`,
              }}
            />
          </div>

          {/* Question Prompt */}
          <h3 className="mt-6 font-serif text-xl sm:text-2xl font-semibold leading-snug text-[#1C1917] dark:text-[#F3F0E8]">
            {activeQuestion.prompt}
          </h3>

          {/* Options */}
          <div className="mt-5 space-y-3">
            {activeQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOption = idx === activeQuestion.correctIndex;

              let stateClasses =
                'border-[#E5DFD3] bg-[#FBF9F5] text-[#1C1917] hover:border-[#1E3A8A] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:border-[#D97706] dark:hover:bg-[#1D2430]';

              if (hasAnswered) {
                if (isCorrectOption) {
                  stateClasses =
                    'border-[#14532D] bg-[#14532D]/10 text-[#14532D] dark:border-[#86EFAC] dark:bg-[#14532D]/30 dark:text-[#86EFAC]';
                } else if (isSelected) {
                  stateClasses =
                    'border-[#9A3412] bg-[#9A3412]/10 text-[#9A3412] dark:border-[#FDBA74] dark:bg-[#9A3412]/30 dark:text-[#FDBA74]';
                } else {
                  stateClasses =
                    'border-[#E5DFD3] bg-[#FBF9F5] opacity-60 dark:border-[#2A313C] dark:bg-[#0D1117]';
                }
              }

              return (
                <button
                  key={`${activeQuestion.id}-opt-${idx}`}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex min-h-[46px] w-full items-center justify-between gap-3 rounded-md border px-4 py-3 text-left text-sm font-medium transition-colors ${
                    hasAnswered ? 'cursor-default' : 'cursor-pointer'
                  } ${stateClasses}`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-current/25 font-mono text-xs font-semibold">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="break-words">{option}</span>
                  </div>
                  {hasAnswered && isCorrectOption && (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  {hasAnswered && isSelected && !isCorrectOption && (
                    <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation & Next Button */}
          {hasAnswered && (
            <div className="mt-6 space-y-4 border-t border-[#E5DFD3] pt-5 dark:border-[#2A313C]">
              <div className="rounded-md border border-[#E5DFD3] bg-[#F7F4EE] p-4 text-sm leading-relaxed text-[#1C1917] dark:border-[#2A313C] dark:bg-[#11161F] dark:text-[#E5E7EB]">
                <span className="font-semibold">Spiegazione: </span>
                {activeQuestion.explanation}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-md bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
                >
                  <span>
                    {currentIndex + 1 >= questions.length
                      ? 'Vedi Risultato Finale'
                      : 'Prossima Domanda'}
                  </span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
