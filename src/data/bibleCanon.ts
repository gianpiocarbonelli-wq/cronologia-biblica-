import type { BibleBookSpec } from '../types/bibbiaMedia';

export const BIBLE_CANON_BOOKS: BibleBookSpec[] = [
  // Scritture Ebraico-Aramaiche (39 libri)
  { index: 1, name: 'Genesi', abbr: 'Gen', testament: 'Ebraiche', chapters: 50 },
  { index: 2, name: 'Esodo', abbr: 'Eso', testament: 'Ebraiche', chapters: 40 },
  { index: 3, name: 'Levitico', abbr: 'Lev', testament: 'Ebraiche', chapters: 27 },
  { index: 4, name: 'Numeri', abbr: 'Num', testament: 'Ebraiche', chapters: 36 },
  { index: 5, name: 'Deuteronomio', abbr: 'Deu', testament: 'Ebraiche', chapters: 34 },
  { index: 6, name: 'Giosuè', abbr: 'Gos', testament: 'Ebraiche', chapters: 24 },
  { index: 7, name: 'Giudici', abbr: 'Gdc', testament: 'Ebraiche', chapters: 21 },
  { index: 8, name: 'Rut', abbr: 'Rut', testament: 'Ebraiche', chapters: 4 },
  { index: 9, name: '1 Samuele', abbr: '1Sa', testament: 'Ebraiche', chapters: 31 },
  { index: 10, name: '2 Samuele', abbr: '2Sa', testament: 'Ebraiche', chapters: 24 },
  { index: 11, name: '1 Re', abbr: '1Re', testament: 'Ebraiche', chapters: 22 },
  { index: 12, name: '2 Re', abbr: '2Re', testament: 'Ebraiche', chapters: 25 },
  { index: 13, name: '1 Cronache', abbr: '1Cr', testament: 'Ebraiche', chapters: 29 },
  { index: 14, name: '2 Cronache', abbr: '2Cr', testament: 'Ebraiche', chapters: 36 },
  { index: 15, name: 'Esdra', abbr: 'Esd', testament: 'Ebraiche', chapters: 10 },
  { index: 16, name: 'Neemia', abbr: 'Nee', testament: 'Ebraiche', chapters: 13 },
  { index: 17, name: 'Ester', abbr: 'Est', testament: 'Ebraiche', chapters: 10 },
  { index: 18, name: 'Giobbe', abbr: 'Gb', testament: 'Ebraiche', chapters: 42 },
  { index: 19, name: 'Salmi', abbr: 'Sl', testament: 'Ebraiche', chapters: 150 },
  { index: 20, name: 'Proverbi', abbr: 'Pr', testament: 'Ebraiche', chapters: 31 },
  { index: 21, name: 'Ecclesiaste', abbr: 'Ec', testament: 'Ebraiche', chapters: 12 },
  { index: 22, name: 'Cantico dei Cantici', abbr: 'Ca', testament: 'Ebraiche', chapters: 8 },
  { index: 23, name: 'Isaia', abbr: 'Isa', testament: 'Ebraiche', chapters: 66 },
  { index: 24, name: 'Geremia', abbr: 'Ger', testament: 'Ebraiche', chapters: 52 },
  { index: 25, name: 'Lamentazioni', abbr: 'La', testament: 'Ebraiche', chapters: 5 },
  { index: 26, name: 'Ezechiele', abbr: 'Ez', testament: 'Ebraiche', chapters: 48 },
  { index: 27, name: 'Daniele', abbr: 'Da', testament: 'Ebraiche', chapters: 12 },
  { index: 28, name: 'Osea', abbr: 'Os', testament: 'Ebraiche', chapters: 14 },
  { index: 29, name: 'Gioele', abbr: 'Gle', testament: 'Ebraiche', chapters: 3 },
  { index: 30, name: 'Amos', abbr: 'Am', testament: 'Ebraiche', chapters: 9 },
  { index: 31, name: 'Abdia', abbr: 'Abd', testament: 'Ebraiche', chapters: 1 },
  { index: 32, name: 'Giona', abbr: 'Gna', testament: 'Ebraiche', chapters: 4 },
  { index: 33, name: 'Michea', abbr: 'Mic', testament: 'Ebraiche', chapters: 7 },
  { index: 34, name: 'Naum', abbr: 'Na', testament: 'Ebraiche', chapters: 3 },
  { index: 35, name: 'Abacuc', abbr: 'Ab', testament: 'Ebraiche', chapters: 3 },
  { index: 36, name: 'Sofonia', abbr: 'Sof', testament: 'Ebraiche', chapters: 3 },
  { index: 37, name: 'Aggeo', abbr: 'Ag', testament: 'Ebraiche', chapters: 2 },
  { index: 38, name: 'Zaccaria', abbr: 'Zac', testament: 'Ebraiche', chapters: 14 },
  { index: 39, name: 'Malachia', abbr: 'Mal', testament: 'Ebraiche', chapters: 4 },

  // Scritture Greche Cristiane (27 libri)
  { index: 40, name: 'Matteo', abbr: 'Mt', testament: 'Greche', chapters: 28 },
  { index: 41, name: 'Marco', abbr: 'Mr', testament: 'Greche', chapters: 16 },
  { index: 42, name: 'Luca', abbr: 'Lu', testament: 'Greche', chapters: 24 },
  { index: 43, name: 'Giovanni', abbr: 'Gv', testament: 'Greche', chapters: 21 },
  { index: 44, name: 'Atti', abbr: 'At', testament: 'Greche', chapters: 28 },
  { index: 45, name: 'Romani', abbr: 'Ro', testament: 'Greche', chapters: 16 },
  { index: 46, name: '1 Corinti', abbr: '1Co', testament: 'Greche', chapters: 16 },
  { index: 47, name: '2 Corinti', abbr: '2Co', testament: 'Greche', chapters: 13 },
  { index: 48, name: 'Galati', abbr: 'Gal', testament: 'Greche', chapters: 6 },
  { index: 49, name: 'Efesini', abbr: 'Ef', testament: 'Greche', chapters: 6 },
  { index: 50, name: 'Filippesi', abbr: 'Flp', testament: 'Greche', chapters: 4 },
  { index: 51, name: 'Colossesi', abbr: 'Col', testament: 'Greche', chapters: 4 },
  { index: 52, name: '1 Tessalonicesi', abbr: '1Ts', testament: 'Greche', chapters: 5 },
  { index: 53, name: '2 Tessalonicesi', abbr: '2Ts', testament: 'Greche', chapters: 3 },
  { index: 54, name: '1 Timoteo', abbr: '1Tm', testament: 'Greche', chapters: 6 },
  { index: 55, name: '2 Timoteo', abbr: '2Tm', testament: 'Greche', chapters: 4 },
  { index: 56, name: 'Tito', abbr: 'Tit', testament: 'Greche', chapters: 3 },
  { index: 57, name: 'Filemone', abbr: 'Flm', testament: 'Greche', chapters: 1 },
  { index: 58, name: 'Ebrei', abbr: 'Eb', testament: 'Greche', chapters: 13 },
  { index: 59, name: 'Giacomo', abbr: 'Gc', testament: 'Greche', chapters: 5 },
  { index: 60, name: '1 Pietro', abbr: '1Pt', testament: 'Greche', chapters: 5 },
  { index: 61, name: '2 Pietro', abbr: '2Pt', testament: 'Greche', chapters: 3 },
  { index: 62, name: '1 Giovanni', abbr: '1Gv', testament: 'Greche', chapters: 5 },
  { index: 63, name: '2 Giovanni', abbr: '2Gv', testament: 'Greche', chapters: 1 },
  { index: 64, name: '3 Giovanni', abbr: '3Gv', testament: 'Greche', chapters: 1 },
  { index: 65, name: 'Giuda', abbr: 'Gda', testament: 'Greche', chapters: 1 },
  { index: 66, name: 'Rivelazione', abbr: 'Ri', testament: 'Greche', chapters: 22 },
];

export const BIBLE_BOOK_BY_INDEX = new Map<number, BibleBookSpec>(
  BIBLE_CANON_BOOKS.map((book) => [book.index, book])
);

export function formatCanonicalReference(
  bookName: string,
  chapter: number,
  verseStart: number,
  verseEnd?: number
): string {
  const safeChapter = Math.max(1, Math.round(chapter));
  const safeStart = Math.max(1, Math.round(verseStart));
  if (verseEnd != null && verseEnd > safeStart) {
    return `${bookName} ${safeChapter}:${safeStart}-${Math.round(verseEnd)}`;
  }
  return `${bookName} ${safeChapter}:${safeStart}`;
}

export function getCanonicalSortKey(
  bookIndex: number,
  chapter: number,
  verseStart: number,
  verseEnd?: number
): number {
  const b = Math.max(1, Math.min(66, Math.round(bookIndex)));
  const c = Math.max(1, Math.round(chapter));
  const v = Math.max(1, Math.round(verseStart));
  const ve =
    verseEnd != null && verseEnd > v ? Math.min(999, Math.round(verseEnd)) : v;
  return b * 1_000_000_000 + c * 1_000_000 + v * 1_000 + ve;
}
