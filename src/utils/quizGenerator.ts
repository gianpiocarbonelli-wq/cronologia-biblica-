import type { ComputedTimelineEvent, MacroEpoch } from '../types/timeline';
import { formatItalianNumber, inferWorldHistoryForEvent } from './chronology';

export interface QuizQuestion {
  id: string;
  category: 'Data' | 'Intervallo' | 'Da Adamo' | 'Storia Parallela';
  macroEpoch: MacroEpoch;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed % 2147483647) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 48271) % 2147483647;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildNumericDistractors(
  correctValue: number,
  seed: number,
  suffix: string
): string[] {
  const offsets = [10, 25, 37, 40, 70, 100, 130, 215, 430];
  const candidates = new Set<string>();
  candidates.add(`${formatItalianNumber(correctValue)} ${suffix}`);

  let idx = 0;
  while (candidates.size < 4 && idx < 40) {
    const step = offsets[(seed + idx) % offsets.length] * (idx % 2 === 0 ? 1 : -1);
    const val = Math.max(1, correctValue + step + (idx >= offsets.length ? idx * 17 : 0));
    if (val !== correctValue) {
      candidates.add(`${formatItalianNumber(val)} ${suffix}`);
    }
    idx++;
  }

  return deterministicShuffle(Array.from(candidates), seed + 7);
}

/**
 * Dynamically generates multiple-choice review questions directly from the
 * currently loaded & computed chronological timeline events.
 */
export function generateChronologyQuiz(
  events: ComputedTimelineEvent[],
  options: {
    macroEpoch?: MacroEpoch | 'ALL';
    maxQuestions?: number;
    seed?: number;
  } = {}
): QuizQuestion[] {
  const { macroEpoch = 'ALL', maxQuestions = 8, seed = 42 } = options;

  const datedPool = events.filter(
    (ev) =>
      (ev.era === 'AEV' || ev.era === 'EV') &&
      ev.year !== null &&
      (macroEpoch === 'ALL' || ev.macroEpoch === macroEpoch)
  );

  if (datedPool.length === 0) {
    return [];
  }

  const allDated = events.filter(
    (ev) => (ev.era === 'AEV' || ev.era === 'EV') && ev.year !== null
  );

  const questions: QuizQuestion[] = [];

  // 1. Exact Date Questions
  datedPool.forEach((ev, idx) => {
    const distractors = new Set<string>([ev.displayDate]);
    const otherDates = deterministicShuffle(
      allDated.filter((o) => o.id !== ev.id).map((o) => o.displayDate),
      seed + idx * 13
    );
    for (const d of otherDates) {
      if (distractors.size < 4) distractors.add(d);
    }
    let fallbackOffset = 15;
    while (distractors.size < 4 && ev.year !== null) {
      const suffix = ev.era === 'AEV' ? 'a.E.V.' : 'E.V.';
      distractors.add(`${ev.year + fallbackOffset} ${suffix}`);
      fallbackOffset += 22;
    }

    const opts = deterministicShuffle(Array.from(distractors), seed + idx * 19);
    const correctIndex = opts.indexOf(ev.displayDate);

    questions.push({
      id: `q-date-${ev.id}`,
      category: 'Data',
      macroEpoch: ev.macroEpoch,
      prompt: `A quale collocazione cronologica corrisponde "${ev.title}"?`,
      options: opts,
      correctIndex,
      explanation: `${ev.title} si colloca nel ${ev.displayDate}. ${ev.shortDescription}`,
    });
  });

  // 2. Interval Questions between consecutive dated events (or vs Flood/Adam)
  datedPool.forEach((ev, idx) => {
    if (
      ev.yearsFromPrevious !== null &&
      ev.yearsFromPrevious > 0 &&
      ev.previousEventTitle
    ) {
      const correctLabel = `${formatItalianNumber(ev.yearsFromPrevious)} anni`;
      const opts = buildNumericDistractors(
        ev.yearsFromPrevious,
        seed + idx * 29,
        'anni'
      );
      const correctIndex = opts.indexOf(correctLabel);
      questions.push({
        id: `q-prev-${ev.id}`,
        category: 'Intervallo',
        macroEpoch: ev.macroEpoch,
        prompt: `Quanti anni intercorsero tra "${ev.previousEventTitle}" e "${ev.title}"?`,
        options: opts,
        correctIndex,
        explanation: `Dal nodo precedente ("${ev.previousEventTitle}") a "${ev.title}" (${ev.displayDate}) intercorrono esattamente ${correctLabel}${
          ev.customIntervalNote ? ` — ${ev.customIntervalNote}.` : '.'
        }`,
      });
    }

    if (ev.yearsFromAdam !== null && ev.yearsFromAdam > 0) {
      const correctAdam = `${formatItalianNumber(ev.yearsFromAdam)} anni`;
      const opts = buildNumericDistractors(
        ev.yearsFromAdam,
        seed + idx * 37,
        'anni'
      );
      const correctIndex = opts.indexOf(correctAdam);
      questions.push({
        id: `q-adam-${ev.id}`,
        category: 'Da Adamo',
        macroEpoch: ev.macroEpoch,
        prompt: `Quanti anni dalla creazione di Adamo (4026 a.E.V.) trascorrono fino a "${ev.title}" (${ev.displayDate})?`,
        options: opts,
        correctIndex,
        explanation: `Calcolando senza anno zero dal 4026 a.E.V. al ${ev.displayDate}, risultano ${correctAdam} dalla creazione di Adamo.`,
      });
    }
  });

  // 3. Synchronized World History Questions
  const allCivs = Array.from(
    new Set(events.map((e) => inferWorldHistoryForEvent(e).civilization))
  );
  if (allCivs.length >= 4) {
    datedPool.forEach((ev, idx) => {
      const world = inferWorldHistoryForEvent(ev);
      const choices = new Set<string>([world.civilization]);
      const shuffledCivs = deterministicShuffle(
        allCivs.filter((c) => c !== world.civilization),
        seed + idx * 43
      );
      for (const c of shuffledCivs) {
        if (choices.size < 4) choices.add(c);
      }
      if (choices.size === 4) {
        const opts = deterministicShuffle(Array.from(choices), seed + idx * 53);
        const correctIndex = opts.indexOf(world.civilization);
        questions.push({
          id: `q-world-${ev.id}`,
          category: 'Storia Parallela',
          macroEpoch: ev.macroEpoch,
          prompt: `Quale potenza o contesto storico mondiale è sincronizzato con "${ev.title}" (${ev.displayDate})?`,
          options: opts,
          correctIndex,
          explanation: `${world.civilization}: ${world.worldContext}`,
        });
      }
    });
  }

  return deterministicShuffle(questions, seed).slice(0, maxQuestions);
}
