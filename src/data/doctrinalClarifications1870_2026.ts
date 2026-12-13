import type { CardColorKey, TagItem, TimelineEvent } from '../types/timeline';

export interface DoctrinalClarificationSpec {
  key: string;
  year: number;
  endYear?: number | null;
  displayDateOverride?: string;
  newEventId: string;
  newEventTitle: string;
  newEventColor: CardColorKey;
  newEventTags: TagItem[];
  scriptureRefs?: string;
  items: string[];
}

const PROGRESSIVE_TAGS = {
  INTENDIMENTI: {
    id: 'cat-intendimenti',
    label: 'Intendimenti Progressivi',
    color: '#14532D',
  },
  RESTAURAZIONE: {
    id: 'cat-restaurazione',
    label: 'Restaurazione',
    color: '#14532D',
  },
  PROFEZIA: {
    id: 'cat-profezia',
    label: 'Profezia',
    color: '#14532D',
  },
  PATTI: {
    id: 'cat-patti',
    label: 'Patti',
    color: '#B45309',
  },
} as const;

export const DOCTRINAL_CLARIFICATION_SPECS: DoctrinalClarificationSpec[] = [
  {
    key: '1870-1875',
    year: 1870,
    endYear: 1875,
    displayDateOverride: '1870-75 E.V.',
    newEventId: 'cat-ev-1870-1875-soul-ransom-return',
    newEventTitle: 'Chiarimenti sull’anima, sul riscatto e sul ritorno invisibile di Cristo',
    newEventColor: 'lapis',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['anima, riscatto e maniera del ritorno di Cristo: kr 28'],
  },
  {
    key: '1872',
    year: 1872,
    newEventId: 'cat-ev-1872-ransom-price-recognized',
    newEventTitle: 'Riconosciuto il prezzo di riscatto provvisto da Cristo',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['riscatto: jv 718'],
  },
  {
    key: '1876',
    year: 1876,
    newEventId: 'cat-ev-1876-russell-barbour-1914',
    newEventTitle: 'Russell incontra N. H. Barbour; annunciato il 1914 come fine dei tempi dei Gentili',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: ['fine dei tempi dei Gentili nel 1914: w15 15/6 22; kr 15, 28'],
  },
  {
    key: '1877',
    year: 1877,
    newEventId: 'cat-ev-1877-three-worlds-object-manner',
    newEventTitle: "Pubblicato il libro Three Worlds e l'opuscolo The Object and Manner of Our Lord’s Return",
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['ritorno e presenza di Cristo: kr 28'],
  },
  {
    key: '1879',
    year: 1879,
    newEventId: 'cat-ev-1879-first-watchtower',
    newEventTitle: "Russell lascia l'Herald of the Morning; primo numero de La Torre di Guardia (luglio)",
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['Babilonia la Grande: w16.11 26-27; kr 16-17, 28'],
  },
  {
    key: '1880',
    year: 1880,
    newEventId: 'cat-ev-1880-russell-travels-usa',
    newEventTitle: 'Russell viaggia negli USA per formare gruppi di studio',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['inferno: w89 15/3 19-20'],
  },
  {
    key: '1881',
    year: 1881,
    newEventId: 'cat-ev-1881-zions-watch-tower-society',
    newEventTitle: 'Chiarimenti dottrinali del 1881',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'anima: jv 127; w87 15/9 29',
      'Geova: jv 123',
      '“pecore” e “capri” (Mt 25): w15 15/3 26',
      'perché è stato permesso il male: jv 123',
    ],
  },
  {
    key: '1882',
    year: 1882,
    newEventId: 'cat-ev-1882-trinity-refuted',
    newEventTitle: 'Confutata la Trinità',
    newEventColor: 'lapis',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['Trinità: ijwfq articolo 35; kr 28; jv 123, 125; w89 15/3 18-19; w87 15/9 29'],
  },
  {
    key: '1884',
    year: 1884,
    newEventId: 'cat-ev-1884-society-incorporated-africa',
    newEventTitle: 'Chiarimenti su “altre pecore” e “pecore” e “capri”',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['“altre pecore” (Gv 10:16): w95 1/2 11', '“pecore” e “capri” (Mt 25): w95 1/2 12'],
  },
  {
    key: '1886',
    year: 1886,
    newEventId: 'cat-ev-1886-divine-plan-of-the-ages',
    newEventTitle: '“autorità superiori” (Ro 13)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['“autorità superiori” (Ro 13): w96 1/5 13'],
  },
  {
    key: '1894',
    year: 1894,
    newEventId: 'cat-ev-1894-first-pilgrims',
    newEventTitle: 'Origine della dottrina dell’immortalità dell’anima',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['origine della dottrina dell’immortalità dell’anima: w89 15/3 20'],
  },
  {
    key: '1895',
    year: 1895,
    newEventId: 'cat-ev-1895-dawn-circles-elders',
    newEventTitle: 'Disposizione relativa agli anziani',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['disposizione relativa agli anziani: kr 118-119, 123, 129'],
  },
  {
    key: '1907',
    year: 1907,
    newEventId: 'cat-ev-1907-covenants-clarification',
    newEventTitle: 'Intendimento sui patti',
    newEventColor: 'bronze',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PATTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['patti: jv 630'],
  },
  {
    key: '1915',
    year: 1915,
    newEventId: 'cat-ev-1915-lusitania-pastoral-work',
    newEventTitle: 'Neutralità cristiana',
    newEventColor: 'slate',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['neutralità: w16.08 32; yb15 174; kr 149'],
  },
  {
    key: '1917',
    year: 1917,
    newEventId: 'cat-ev-1917-rutherford-president-finished-mystery',
    newEventTitle: 'Intendimento su Rivelazione',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: ['Rivelazione: w95 15/5 21; jv 148'],
  },
  {
    key: '1919',
    year: 1919,
    newEventId: 'cat-ev-1919-release-cedar-point-golden-age',
    newEventTitle: 'Importanza del nome divino',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['importanza del nome divino: kr 42'],
  },
  {
    key: 'd. 1919',
    year: 1919,
    displayDateOverride: 'd. 1919 E.V.',
    newEventId: 'cat-ev-1919-after-christian-work',
    newEventTitle: 'Opera dei veri cristiani',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['opera dei veri cristiani: kr 42, 45'],
  },
  {
    key: '1920',
    year: 1920,
    newEventId: 'cat-ev-1920-league-of-nations-brooklyn-printing',
    newEventTitle: '“buona notizia del regno” e adempimento di Matteo 24:14',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      '“buona notizia del regno” è del Regno già istituito: w06 1/2 25',
      'tempo dell’adempimento di Matteo 24:14: jv 292',
    ],
  },
  {
    key: '1922',
    year: 1922,
    newEventId: 'cat-ev-1922-radio-watchtower-study-cedar-point',
    newEventTitle: 'Ispezione del tempio spirituale e organizzazione di Geova e di Satana',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'Geova e il suo messaggero del patto ispezionano il tempio spirituale (Mal 3:1-3): w87 15/6 14',
      'organizzazione di Geova e organizzazione di Satana: kr 54',
    ],
  },
  {
    key: '1923',
    year: 1923,
    newEventId: 'cat-ev-1923-first-convention-radio',
    newEventTitle: '“pecore” e “capri” (Mt 25)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      '“pecore” e “capri” (Mt 25): w23.10 4; w15 15/3 26; re 120; ip-2 254; w95 1/2 12-13; w95 15/5 18; jv 163-164; w86 15/5 14',
    ],
  },
  {
    key: '1925',
    year: 1925,
    newEventId: 'cat-ev-1925-birth-of-kingdom-article',
    newEventTitle: 'Armaghedon, nascita del Regno e due organizzazioni',
    newEventColor: 'lapis',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'Armaghedon: jv 140',
      'nascita del Regno: w25.10 3-4; kr 50; w06 15/2 28-29; re 177; w95 15/5 21; jv 78-79, 138-139; w86 15/5 14',
      'organizzazione di Geova e organizzazione di Satana: w25.10 3; w06 15/2 28-29; jv 78-79; w87 15/6 19',
    ],
  },
  {
    key: '1926',
    year: 1926,
    newEventId: 'cat-ev-1926-sunday-preaching-diaglott',
    newEventTitle: 'Armaghedon e formazione del carattere',
    newEventColor: 'bronze',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'Armaghedon: w95 15/5 18; jv 140-141',
      'formazione del carattere: w26.10 2; jv 172-173',
    ],
  },
  {
    key: '1927',
    year: 1927,
    newEventId: 'cat-ev-1927-adams-st-printing-house-to-house',
    newEventTitle: 'Natale e “schiavo fedele e saggio” (Mt 24:45-47)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'Natale: w23.05 18; kr 102-103',
      '“schiavo fedele e saggio” (Mt 24:45-47): w95 1/2 13; jv 143, 626',
    ],
  },
  {
    key: '1928',
    year: 1928,
    newEventId: 'cat-ev-1928-usa-arrests-service-meetings',
    newEventTitle: 'Chiarimenti su buona notizia del Regno, croce, Grande Piramide, Natale e Pasqua',
    newEventColor: 'terracotta',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      '“buona notizia del regno” non è predicata mediante la distribuzione della Bibbia: w06 1/2 24-25',
      'croce: w23.05 18; kr 104-105',
      'Grande Piramide di Giza: w00 1/1 9-10; jv 201',
      'Natale: w23.05 18; kr 102-103; w95 15/5 19; jv 199',
      'Pasqua: kr 105',
      'Regno è più importante della salvezza degli individui: kr 50',
    ],
  },
  {
    key: '1929',
    year: 1929,
    newEventId: 'cat-ev-1929-higher-authorities-name-sanctification',
    newEventTitle: '“Autorità superiori” (Ro 13), santificazione del nome di Geova e San Valentino',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    scriptureRefs: 'Ro 13',
    items: [
      '“autorità superiori” (Ro 13): kr 56; w96 1/5 13-14; w95 15/5 22',
      'questione della santificazione del nome di Geova: kr 45',
      'San Valentino: kr 105',
    ],
  },
  {
    key: '1930',
    year: 1930,
    newEventId: 'cat-ev-1930-revelation-clarification',
    newEventTitle: 'Intendimento su Rivelazione',
    newEventColor: 'lapis',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: ['Rivelazione: w95 15/5 21; jv 148'],
  },
  {
    key: '1931',
    year: 1931,
    newEventId: 'cat-ev-1931-name-jehovahs-witnesses',
    newEventTitle: 'Quelli segnati sulla fronte (Ez 9:4)',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: ['quelli segnati sulla fronte (Ez 9:4): re 120; ip-2 255; jv 165'],
  },
  {
    key: '1932',
    year: 1932,
    newEventId: 'cat-ev-1932-elders-election-abolished-pioneer',
    newEventTitle: 'Chiarimenti su “altre pecore”, classe di Gionadab, anziani e pura adorazione',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      '“altre pecore” devono predicare: w10 15/2 16; w95 1/2 13; w95 1/7 15; jv 292; w90 15/12 13',
      'classe di Gionadab: kr 52; re 120; ip-2 255; w95 1/2 13; jv 83, 165-166',
      'nomina degli anziani: kr 123; w95 15/5 22; jv 213-214, 638-639',
      'profezie sul ripristino della pura adorazione: kr 108; w95 15/5 19-20; jv 141-142; w86 15/5 14',
    ],
  },
  {
    key: '1934',
    year: 1934,
    newEventId: 'cat-ev-1934-protest-hitler',
    newEventTitle: 'Dedicazione e battesimo delle “altre pecore” e patti',
    newEventColor: 'terracotta',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PATTI],
    items: [
      'dedicazione e battesimo necessari per le “altre pecore”: w09 15/8 16; re 120; w95 1/7 15; jv 83; w90 15/12 13',
      'patti: jv 630',
    ],
  },
  {
    key: '1935',
    year: 1935,
    newEventId: 'cat-ev-1935-washington-great-crowd-kingdom-hall',
    newEventTitle: 'Chiarimenti su “grande folla”, cronologia, moralità, saluto alla bandiera e tabacco',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'cronologia: jv 633',
      '“grande folla” (Ri 7): w21.01 14-15; w19.09 28-29; w15 15/2 32; kr 52-54, 63, 177; w06 15/2 29; re 120, 122; w01 15/5 14-15; ip-2 255; w95 1/2 13-15; w95 15/5 20; jv 83-84, 166-167, 169-170, 261, 443-444; sh 358; w88 1/3 12; w86 15/5 14',
      'moralità in campo sessuale: kr 110',
      'saluto alla bandiera: w06 15/2 29',
      'uso di tabacco: kr 112',
    ],
  },
  {
    key: '1936',
    year: 1936,
    newEventId: 'cat-ev-1936-placards-riches-studies',
    newEventTitle: 'Croce e feste di compleanno',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['croce: kr 105; w06 15/2 29; w95 15/5 20', 'feste di compleanno: kr 105'],
  },
  {
    key: '1937',
    year: 1937,
    newEventId: 'cat-ev-1937-special-pioneers-return-visits',
    newEventTitle: 'Nomina di “altre pecore” a incarichi di responsabilità',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['nomina di “altre pecore” a incarichi di responsabilità: jv 216'],
  },
  {
    key: '1938',
    year: 1938,
    newEventId: 'cat-ev-1938-theocratic-appointments-zone-assemblies',
    newEventTitle: 'Organizzazione della congregazione, nomine e ruoli di unti e “grande folla”',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'nessuna adunanza separata per bambini e ragazzi: jv 246',
      'organizzazione della congregazione e nomine: w23.05 18; kr 123; w06 15/2 28; w02 1/7 17; ip-2 317; w99 1/2 18; w95 15/5 22; jv 217-221, 639-640',
      'rispettivi ruoli degli unti e della “grande folla”: w99 1/2 18',
    ],
  },
  {
    key: '1939',
    year: 1939,
    newEventId: 'cat-ev-1939-ww2-breaks-out',
    newEventTitle: 'Neutralità cristiana',
    newEventColor: 'terracotta',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'neutralità: kr 56, 148-150; w95 15/5 23; jv 193-194; w89 15/3 21; w86 15/5 14',
    ],
  },
  {
    key: '1941',
    year: 1941,
    newEventId: 'cat-ev-1941-over-100k-publishers-war-expands',
    newEventTitle: 'Questione relativa alla legittimità della sovranità di Geova',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'questione relativa alla legittimità della sovranità di Geova: jv 261-262; w89 15/3 21; w87 15/6 19',
    ],
  },
  {
    key: '1942',
    year: 1942,
    newEventId: 'cat-ev-1942-knorr-president-tms-kjv',
    newEventTitle: 'Bestia che sale dall’abisso (Ri 17:8)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: ['bestia che sale dall’abisso (Ri 17:8): re 246-248; jv 93, 262; w88 1/3 15-16'],
  },
  {
    key: '1943',
    year: 1943,
    newEventId: 'cat-ev-1943-gilead-first-class-supreme-court',
    newEventTitle: 'Cronologia biblica',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['cronologia: jv 133, 633'],
  },
  {
    key: '1944',
    year: 1944,
    newEventId: 'cat-ev-1944-charter-amended',
    newEventTitle: 'Corpo direttivo, cronologia, disassociazione, statuto e santità del sangue',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'come trattare le trasgressioni in congregazione: jv 187',
      'corpo direttivo: jv 228-229',
      'cronologia: jv 133, 633',
      'disassociazione va affrontata da fratelli con incarichi di responsabilità: kr 114',
      'princìpi teocratici relativi allo statuto della Società: jv 228-230',
      'santità del sangue: w23.05 18; kr 112',
    ],
  },
  {
    key: '1945',
    year: 1945,
    newEventId: 'cat-ev-1945-ww2-ends-un-founded',
    newEventTitle: 'Santità del sangue',
    newEventColor: 'slate',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'santità del sangue: w23.05 18; kr 112; w06 15/2 29; w95 15/5 23; jv 183; w89 15/3 14',
    ],
  },
  {
    key: '1946',
    year: 1946,
    newEventId: 'cat-ev-1946-awake-begins',
    newEventTitle: 'Capodanno',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['Capodanno: kr 105'],
  },
  {
    key: '1947',
    year: 1947,
    newEventId: 'cat-ev-1947-nwt-greek-translation-begins',
    newEventTitle: 'Poligamia',
    newEventColor: 'bronze',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['poligamia: w95 1/2 16; jv 176'],
  },
  {
    key: '1950',
    year: 1950,
    newEventId: 'cat-ev-1950-nwt-greek-released-korea',
    newEventTitle: 'Principi (Sl 45:16) e termine “religione”',
    newEventColor: 'bronze',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['principi (Sl 45:16): w95 1/7 15; jv 76, 262-263', 'termine “religione”: jv 567'],
  },
  {
    key: '1952',
    year: 1952,
    newEventId: 'cat-ev-1952-disfellowshipping-clarified',
    newEventTitle: 'Disassociazione',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['disassociazione: w23.05 18; kr 114; w06 15/5 24-25; jv 187'],
  },
  {
    key: '1953',
    year: 1953,
    newEventId: 'cat-ev-1953-house-to-house-training-10k-congregations',
    newEventTitle: 'Cose desiderabili delle nazioni, Gog di Magog e nucleo della nuova terra',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'cose desiderabili delle nazioni (Ag 2:7): jv 263',
      'Gog di Magog (Ez 38, 39): jv 263',
      'nucleo della nuova terra: w95 1/7 15',
    ],
  },
  {
    key: '1956',
    year: 1956,
    newEventId: 'cat-ev-1956-international-zone-work',
    newEventTitle: 'Santità del matrimonio',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['santità del matrimonio: w23.05 18'],
  },
  {
    key: '1961',
    year: 1961,
    newEventId: 'cat-ev-1961-nwt-single-volume-english',
    newEventTitle: 'Santità del sangue',
    newEventColor: 'bronze',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['santità del sangue: jv 183-184'],
  },
  {
    key: '1962',
    year: 1962,
    newEventId: 'cat-ev-1962-higher-authorities-romans-13',
    newEventTitle: 'Intendimento sulle “autorità superiori” (Ro 13)',
    newEventColor: 'lapis',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    scriptureRefs: 'Ro 13',
    items: [
      '“autorità superiori” (Ro 13): kr 57; w06 15/2 29-30; g00 22/10 22-23; w96 1/5 14; w95 15/5 21-22; jv 147, 198, 264; w90 1/11 11; w87 15/6 19; g87 8/6 25; w86 15/5 14',
    ],
  },
  {
    key: '1963',
    year: 1963,
    newEventId: 'cat-ev-1963-nwt-italian-1m-publishers',
    newEventTitle: 'Babilonia la Grande e Rivelazione',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'Babilonia la Grande: kr 54, 56; jv 147-148',
      'Rivelazione: w95 15/5 21; jv 148',
    ],
  },
  {
    key: '1965',
    year: 1965,
    newEventId: 'cat-ev-1965-first-assembly-hall-ny',
    newEventTitle: 'Risurrezione terrena',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: ['risurrezione terrena: w86 15/5 14'],
  },
  {
    key: '1966',
    year: 1966,
    newEventId: 'cat-ev-1966-kingdom-ministry-school-updated',
    newEventTitle: 'Denaro pagato agli operai della vigna (Mt 20)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['denaro pagato agli operai della vigna (Mt 20): w07 1/5 30'],
  },
  {
    key: '1969',
    year: 1969,
    newEventId: 'cat-ev-1969-1m-bible-studies-kit',
    newEventTitle: 'Grande tribolazione e Rivelazione',
    newEventColor: 'bronze',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'grande tribolazione: w99 1/5 16; w94 15/2 17-18',
      'Rivelazione: w95 15/5 21; jv 148',
    ],
  },
  {
    key: '1971',
    year: 1971,
    newEventId: 'cat-ev-1971-governing-body-expanded-rotation',
    newEventTitle: 'Corpo Direttivo e disposizione degli anziani',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'Corpo Direttivo: jv 106-107, 233-234; w90 15/3 18',
      'disposizione degli anziani: w95 15/5 22; jv 106, 233',
    ],
  },
  {
    key: '1972',
    year: 1972,
    newEventId: 'cat-ev-1972-body-of-elders-arrangement',
    newEventTitle: 'Grande tempio spirituale e nomina di anziani e servitori di ministero',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'grande tempio spirituale: w10 15/7 22; w00 15/3 13-14',
      'nomina di anziani e servitori di ministero: w23.05 18; w06 15/5 24',
    ],
  },
  {
    key: '1973',
    year: 1973,
    newEventId: 'cat-ev-1973-wallkill-printing-plant',
    newEventTitle: 'Uso di tabacco',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'uso di tabacco: w23.05 18; w17.02 27-28; kr 112; w06 15/2 30; yb97 136-137; w95 1/2 16; w95 15/5 23-24; jv 181',
    ],
  },
  {
    key: '1976',
    year: 1976,
    newEventId: 'cat-ev-1976-gb-branch-committees-active',
    newEventTitle: 'Lavoro legato al gioco d’azzardo',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['lavoro legato al gioco d’azzardo: w23.05 18; w95 15/5 24; jv 180'],
  },
  {
    key: '1979',
    year: 1979,
    newEventId: 'cat-ev-1979-keys-of-the-kingdom',
    newEventTitle: 'Intendimento sulle “chiavi del Regno” (Mt 16:19)',
    newEventColor: 'lapis',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    scriptureRefs: 'Mt 16:19',
    items: ['“chiavi del Regno” (Mt 16:19): w95 15/5 24'],
  },
  {
    key: '1983',
    year: 1983,
    newEventId: 'cat-ev-1983-use-of-firearms',
    newEventTitle: 'Intendimento sull’uso delle armi da fuoco',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['uso delle armi da fuoco: w06 15/2 30'],
  },
  {
    key: '1984',
    year: 1984,
    newEventId: 'cat-ev-1984-over-2m-bible-studies',
    newEventTitle: 'Ovili del “pastore eccellente” (Gv 10)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['ovili del “pastore eccellente” (Gv 10): w95 15/5 24'],
  },
  {
    key: '1985',
    year: 1985,
    newEventId: 'cat-ev-1985-international-construction-teams',
    newEventTitle: '“Altre pecore” dichiarate giuste quali amici di Dio',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['“altre pecore” dichiarate giuste quali amici di Dio: w06 15/2 30; w95 1/7 15'],
  },
  {
    key: '1986',
    year: 1986,
    newEventId: 'cat-ev-1986-rbc-color-watchtower-3m-publishers',
    newEventTitle: '“10 vergini” (Mt 25) e “grande folla” (Gv 6:51-56)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      '“10 vergini” (Mt 25): ws 38-44, 46-55',
      '“grande folla” simbolicamente si ciba della carne e del sangue di Gesù (Gv 6:51-56): w87 15/6 19; w86 15/2 15-20, 30-31',
    ],
  },
  {
    key: '1987',
    year: 1987,
    newEventId: 'cat-ev-1987-ministerial-training-school-color-awake',
    newEventTitle: 'Dichiarazione di fedeltà matrimoniale e Giubileo cristiano',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'Dichiarazione di fedeltà matrimoniale: w87 15/2 31',
      'Giubileo cristiano: w06 15/2 30; w95 15/5 24; w87 1/1 19-28, 30; w87 15/4 30',
    ],
  },
  {
    key: '1988',
    year: 1988,
    newEventId: 'cat-ev-1988-doctrinal-clarifications',
    newEventTitle: 'Intendimenti su Rivelazione, associati approvati, proclamatori non battezzati e Sodoma e Gomorra',
    newEventColor: 'lapis',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA, PROGRESSIVE_TAGS.RESTAURAZIONE],
    scriptureRefs: 'Ri 14:3',
    items: [
      '144.000 cantano un nuovo cantico dinanzi ai 24 anziani (Ri 14:3): re 200-201',
      'associati approvati: w88 15/11 10-15, 17',
      'cuore simbolico: it-1 631-632',
      'genitori possono studiare con un figlio minorenne che è stato allontanato dalla congregazione: w88 15/11 20',
      'nessuna risurrezione per i morti di Sodoma e Gomorra: w88 1/6 30-31',
      'proclamatori non battezzati: w89 15/2 29; w88 15/11 16-20',
      'Rivelazione: w95 15/5 21; jv 148',
    ],
  },
  {
    key: '1991',
    year: 1991,
    newEventId: 'cat-ev-1991-further-bans-lifted-1b-hours',
    newEventTitle: 'Significato di Proverbi 27:23',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['significato di Proverbi 27:23: w91 1/8 31'],
  },
  {
    key: '1992',
    year: 1992,
    newEventId: 'cat-ev-1992-gb-helpers-franz-death-henschel',
    newEventTitle: 'Netinei e figli dei servitori di Salomone dopo l’esilio',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['netinei e figli dei servitori di Salomone dopo l’esilio: w92 15/4 12-17, 31'],
  },
  {
    key: '1993',
    year: 1993,
    newEventId: 'cat-ev-1993-echr-victory-greece',
    newEventTitle: '1.260 giorni (Ri 11:3), tempo, tempi e metà di un tempo e re del nord e del sud',
    newEventColor: 'lapis',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'inizio e fine dei 1.260 giorni (Ri 11:3) e di un tempo, dei tempi e metà di un tempo (Da 7:25; 12:7): w94 1/8 31; w93 1/11 9-10',
      're del nord e re del sud durante il tempo della fine (Da 11, 12): w93 1/11 13-23',
    ],
  },
  {
    key: '1994',
    year: 1994,
    newEventId: 'cat-ev-1994-gb-member-added',
    newEventTitle: 'Tribolazione e fenomeni celesti (Mt 24:29-31; Mr 13:24-27; Lu 21:25-28)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'tribolazione e fenomeni celesti (Mt 24:29-31; Mr 13:24-27; Lu 21:25-28): w94 15/2 16-21',
    ],
  },
  {
    key: '1995',
    year: 1995,
    newEventId: 'cat-ev-1995-gilead-patterson-branch-committee-school',
    newEventTitle: '“Pecore” e “capri” (Mt 25) e “questa generazione” (Mt 24:34)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      '“pecore” e “capri” (Mt 25): w15 15/3 26-27; w13 15/7 6; w06 15/2 30; w97 1/7 30-31; w95 15/10 18-28',
      '“questa generazione” (Mt 24:34; Mr 13:30; Lu 21:32): w97 1/6 28; w95 1/11 10-21, 30-31',
    ],
  },
  {
    key: '1996',
    year: 1996,
    newEventId: 'cat-ev-1996-tribulation-civil-service-marriage',
    newEventTitle: 'Chiarimenti su matrimonio consuetudinario, grande tribolazione abbreviata e servizio civile',
    newEventColor: 'lapis',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA, PROGRESSIVE_TAGS.RESTAURAZIONE],
    scriptureRefs: 'Mt 24:22',
    items: [
      'accettato il matrimonio consuetudinario (tribale): g96 8/12 23',
      '“carne” salvata attraverso la grande tribolazione (Mt 24:22): w96 15/8 15-20',
      'grande tribolazione abbreviata (Mt 24:22): w96 15/8 17-18',
      'servizio civile invece del servizio militare: yb97 16; w96 1/5 19-20; w96 15/8 15-20',
    ],
  },
  {
    key: '1997',
    year: 1997,
    newEventId: 'cat-ev-1997-public-affairs-internet-website',
    newEventTitle: 'Visione della trasfigurazione (Mt 17; Mr 9; Lu 9)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: ['visione della trasfigurazione (Mt 17; Mr 9; Lu 9): w97 15/5 9-14'],
  },
  {
    key: '1998',
    year: 1998,
    newEventId: 'cat-ev-1998-new-covenant-ezekiel-temple',
    newEventTitle: 'Intendimenti su nuovo patto, seme di Abraamo e visione del tempio di Ezechiele',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PATTI, PROGRESSIVE_TAGS.PROFEZIA],
    scriptureRefs: 'Eb 13:20; Gen 22:18; Ez 40-48',
    items: [
      'durata del nuovo patto (Eb 13:20): w98 1/2 22-23',
      'nazioni benedette tramite il seme (discendenza) di Abraamo (Gen 22:18): w98 1/2 14-15',
      'visione di Ezechiele riguardante il tempio e il paese ristabiliti (Ez 40-48): w06 15/2 30; w00 15/3 13-14; w99 15/1 9; w99 1/3 8-23',
    ],
  },
  {
    key: '1999',
    year: 1999,
    newEventId: 'cat-ev-1999-traveling-overseers-school-kingdom-halls',
    newEventTitle: '‘Cosa disgustante stabilita in un luogo santo’ (Mt 24:15; Mr 13:14)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: ['‘cosa disgustante stabilita in un luogo santo’ (Mt 24:15; Mr 13:14): w06 15/2 30; w99 1/5 15-20'],
  },
  {
    key: '2000',
    year: 2000,
    newEventId: 'cat-ev-2000-watch-tower-board-change',
    newEventTitle: 'Frazioni del sangue e uso del proprio sangue',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'frazioni del sangue: w23.05 18; w00 15/6 29-31',
      'uso del proprio sangue: w00 15/10 30-31; w00 15/12 30',
    ],
  },
  {
    key: '2001',
    year: 2001,
    newEventId: 'cat-ev-2001-third-millennium-911',
    newEventTitle: 'Adorare Geova “con spirito” e approfondimenti su Isaia 50:1 e 60:8, 9',
    newEventColor: 'terracotta',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'adorare Geova “con spirito” (Gv 4:24): w06 15/2 30; w02 15/7 15; w01 15/9 28',
      '“certificato di divorzio” per Giuda (Isa 50:1): ip-2 152-153',
      '‘colombe alle colombaie’ (Isa 60:8, 9): w02 1/7 12; ip-2 308-309',
    ],
  },
  {
    key: '2002',
    year: 2002,
    newEventId: 'cat-ev-2002-supreme-court-preaching-wallkill',
    newEventTitle: 'Cortile in cui serve la “grande folla” (Ri 7:15)',
    newEventColor: 'lapis',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: ['cortile in cui serve la “grande folla” (Ri 7:15): w02 1/5 30-31'],
  },
  {
    key: '2003',
    year: 2003,
    newEventId: 'cat-ev-2003-year-of-the-bible',
    newEventTitle: 'Primi cristiani e Legge; battesimo alla Pentecoste del 33 E.V.',
    newEventColor: 'bronze',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'perché alcuni primi cristiani osservavano certi aspetti della Legge: w03 15/3 23-25',
      'significato del battesimo dei credenti ebrei alla Pentecoste del 33 E.V.: w03 15/5 30-31',
    ],
  },
  {
    key: '2006',
    year: 2006,
    newEventId: 'cat-ev-2006-awake-monthly',
    newEventTitle: 'Materiale pornografico ripugnante',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: ['materiale pornografico ripugnante: w23.05 18; w06 15/7 31'],
  },
  {
    key: '2007',
    year: 2007,
    newEventId: 'cat-ev-2007-theocratic-schools-dept-recession',
    newEventTitle: 'Risurrezione celeste e chiamata alla speranza celeste',
    newEventColor: 'slate',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'inizio della risurrezione celeste: w07 1/1 27-30',
      'quando termina la chiamata alla speranza celeste: w07 1/5 30-31; w07 15/8 19',
    ],
  },
  {
    key: '2008',
    year: 2008,
    newEventId: 'cat-ev-2008-30-min-talks-watchtower-editions',
    newEventTitle: 'Parabole di Gesù e “questa generazione” (Mt 24:34)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'dolore provato da Maria quando partorì Gesù: w08 1/10 23-24',
      'parabola del granello di senape (Mt 13; Mr 4; Lu 13): w08 15/7 17-19, 21',
      'parabola della rete a strascico (Mt 13): w08 15/7 20-21',
      'parabola delle fondamenta di una casa (Lu 6:46-49): w08 15/2 31-32; w08 1/11 29-31',
      'parabola del lievito nascosto nella farina (Mt 13; Lu 13): w08 15/7 19-21',
      'parabola dell’uomo che getta il seme (Mr 4:26-29): w08 15/7 14-16',
      '“questa generazione” (Mt 24:34; Mr 13:30; Lu 21:32): w10 15/4 10-11; w08 15/2 23-24; w08 15/4 29',
    ],
  },
  {
    key: '2009',
    year: 2009,
    newEventId: 'cat-ev-2009-cobe-midweek-meetings-combined',
    newEventTitle: 'Copricapo per interpreti LIS, speranza di risurrezione e Col 1:23',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'copricapo per le interpreti che traducono in lingua dei segni alle adunanze: w09 15/11 12-13',
      'speranza della risurrezione di un bambino che muore nel grembo materno: w09 15/4 12-13',
      '“tutta la creazione che è sotto il cielo” (Col 1:23): bt 217',
    ],
  },
  {
    key: '2010',
    year: 2010,
    newEventId: 'cat-ev-2010-bible-schools-couples-single-brothers',
    newEventTitle: 'Parabola del grano e della zizzania (Mt 13:24, 30, 38)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'parabola del grano e della zizzania (grano portato nel deposito) (Mt 13:30): w10 15/3 22',
      'parabola del grano e della zizzania (semina del seme) (Mt 13:24, 38): w10 15/3 20',
    ],
  },
  {
    key: '2011',
    year: 2011,
    newEventId: 'cat-ev-2011-metropolitan-witnessing-simplified-wt',
    newEventTitle: 'Riposo di Geova, riscatto, olivo, piedi della statua (Da 2) e Pietro a Roma',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'entrare nel riposo di Geova (Eb 4): w11 15/7 24-28',
      'Gesù, “riscatto corrispondente” (1Tm 2:6): w11 15/6 13; w11 15/8 32',
      'olivo (Ro 11): w11 15/5 23-25',
      'piedi della statua sognata da Nabucodonosor (Da 2): kr 177; w12 15/6 15-16, 19',
      'Pietro a Roma: w11 1/8 25',
    ],
  },
  {
    key: '2012',
    year: 2012,
    newEventId: 'cat-ev-2012-jw-org-redesign-australasia',
    newEventTitle: 'Dita dei piedi della statua (Da 2), settima potenza mondiale e Da 8:23, 24',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'dita dei piedi della statua sognata da Nabucodonosor (Da 2): w12 15/6 16',
      'Mardocheo ed Ester ‘dividono le spoglie’ in adempimento di Genesi 49:27: ia 142; w12 1/1 29',
      'materiale pornografico ripugnante: w23.05 18; w12 15/3 31',
      'quando comparve la settima potenza mondiale: w12 15/6 15, 19',
      'rovina causata dal “re dall’aspetto fiero” (Da 8:23, 24): w12 15/6 16',
      '“tutti questi regni” (Da 2:44): w12 15/6 17',
    ],
  },
  {
    key: '2013',
    year: 2013,
    newEventId: 'cat-ev-2013-nwt-revision-wol-wdc',
    newEventTitle: '“Schiavo fedele e saggio”, tempio spirituale, grande tribolazione e nome Geova',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      '“assiro [...] verrà nel nostro paese” (Mic 5:5): w13 15/11 20',
      'Gesù ispeziona il tempio spirituale (1914-1919) (Mal 3:1-4): w13 15/7 11-12',
      'grande tribolazione: w13 15/7 3-8',
      'parabola del grano e della zizzania (Mt 13): w13 15/7 13-14',
      'radunamento degli eletti (Mt 24:31; Mr 13:27): w13 15/7 5',
      '“schiavo fedele e saggio” (Mt 24:45-47): w17.02 26; w15 15/3 8-9; w13 15/7 7-8, 20-25',
      '“schiavo malvagio” (Mt 24:48-51): w13 15/7 24',
      'significato del nome Geova: nwt 1735; w15 15/12 10-11',
      'unti non sopravvivranno sulla terra ad Armaghedon: w24.02 2; w13 15/7 5',
      'venuta, arrivo di Gesù (Mt 24, 25): w13 15/7 7-8, 24',
    ],
  },
  {
    key: '2014',
    year: 2014,
    newEventId: 'cat-ev-2014-jw-broadcasting-jw-language',
    newEventTitle: 'Due testimoni (Ri 11), nomina di anziani e servitori, matrimonio nella risurrezione',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'bere alcolici prima di svolgere il sacro servizio: w14 15/11 17',
      'due testimoni (Ri 11): w14 15/11 30',
      'durata della purificazione del tempio spirituale (Mal 3:1-4): w14 15/11 30',
      'matrimonio nella risurrezione (Lu 20:34-36): w14 15/8 29-30',
      'nomina di anziani e servitori di ministero: w16.11 11; w14 15/11 28-29',
      'ragioni per cui gli ebrei del I secolo erano “in aspettazione” del Messia (Lu 3:15): w14 15/2 26-27; w14 15/6 22',
      '“solido fondamento di Dio” (2Tm 2:19): w14 15/7 8-9, 13',
    ],
  },
  {
    key: '2015',
    year: 2015,
    newEventId: 'cat-ev-2015-ske-shortened-field-service-meetings',
    newEventTitle: 'Gog di Magog, talenti, 10 vergini e tipi e antitipi',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'copricapo per una sorella quando conduce uno studio biblico: w15 15/2 30',
      'Gog di Magog (Ez 38, 39): rr 240; w15 15/5 29-30',
      'parabola dei talenti (Mt 25): w15 15/3 20-24',
      'parabola delle 10 vergini (Mt 25): w15 15/3 13-16',
      'paradiso che Paolo vide in visione (2Co 12:1-4): w15 15/7 8-9',
      'tipi e antitipi: w15 15/3 9-11, 17-18; w15 15/6 32',
    ],
  },
  {
    key: '2016',
    year: 2016,
    newEventId: 'cat-ev-2016-wallkill-expansion-completed',
    newEventTitle: 'Ossa secche (Ez 37), due bacchette, prigionieri di Babilonia la Grande e uomo col calamaio',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'espressioni di gioia della congregazione quando qualcuno viene riammesso: w16.05 32',
      'Gesù condotto da Satana al parapetto del tempio (Mt 4:5; Lu 4:9): w16.03 31-32; w16.06 32',
      'pianura delle ossa secche (Ez 37:1-14): rr 239; w16.03 29-31',
      'significato delle due bacchette (Ez 37:15-28): rr 240; w16.07 31-32',
      'unti prigionieri di Babilonia la Grande: w16.03 29-31; w16.11 21-30',
      'unti zelanti durante la prima guerra mondiale: w16.11 27-29',
      'uomo con il calamaio da segretario (Ez 9): rr 238; w16.06 16-17; w16.12 18',
    ],
  },
  {
    key: '2017',
    year: 2017,
    newEventId: 'cat-ev-2017-warwick-headquarters-completed',
    newEventTitle: 'Discendenza del Messia, 1Co 10:13, IUD e rivendicazione del nome di Geova',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    items: [
      'dispositivo intrauterino (IUD) come metodo anticoncezionale: w17.12 16-17',
      'Geova “non lascerà che siate tentati oltre ciò che potete sopportare” — come? (1Co 10:13): w17.02 29-30',
      'linea di discendenza del Messia non collegata al primogenito: w17.12 14-15',
      'rivendicazione del nome di Geova: w20.06 7',
    ],
  },
  {
    key: '2018',
    year: 2018,
    newEventId: 'cat-ev-2018-three-public-issues-clm-updates',
    newEventTitle: 'Visione del tempio di Ezechiele (Ez 40-48), quattro facce (Ez 1, 10) e “nuovo mondo”',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'a chi si riferisce Salmo 144:12-15: w18.04 32',
      'capo della visione del tempio avuta da Ezechiele (Ez 44-46, 48): rr 158-159',
      'cristianità è l’antitipica Gerusalemme?: rr 174, 239',
      '“fiume” racchiude sia l’adorazione che il dominio (Sl 46:4): rr 204',
      'Oola e Ooliba (Ez 23): rr 166, 239',
      'Paolo “rapito fino al terzo cielo” e “nel paradiso” (2Co 12:2-4): w18.12 8',
      'quattro facce delle creature viventi (Ez 1, 10): rr 43, 45, 48, 238',
      'significato del termine “nuovo mondo”: w18.12 8',
      'visione del tempio avuta da Ezechiele (Ez 40-48): rr 138-141, 154, 156-158, 240',
    ],
  },
  {
    key: '2020',
    year: 2020,
    newEventId: 'cat-ev-2020-king-north-south-locusts-new-covenant',
    newEventTitle: 'Re del nord e re del sud, piaga di locuste, nuovo patto e santificazione del nome di Geova',
    newEventColor: 'lapis',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA],
    items: [
      'come “il giusto può cadere” (Pr 24:16): w20.12 15',
      '“frutto dello spirito” di Dio (Gal 5:22, 23): w20.06 17',
      'nuovo patto convalidato e inaugurato: w20.07 31',
      'pescatori e cacciatori (Ger 16:16, 18): w20.04 5',
      'piaga di locuste (Gle 1, 2): w20.04 2-7',
      're del nord e re del sud (Da 11, 12): w20.05 2-5, 12-16',
      'santificazione del nome di Geova: w23.08 18-19; w20.06 3',
    ],
  },
  {
    key: '2021',
    year: 2021,
    newEventId: 'cat-ev-2021-doctrinal-clarifications',
    newEventTitle: 'Chiarimenti su Gal 2:19, re Acab e “scuotimento delle nazioni” (Ag 2:7)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA, PROGRESSIVE_TAGS.RESTAURAZIONE],
    scriptureRefs: 'Gal 2:19; 1Re 21:19-29; 2Cr 19:1, 2; Ag 2:7',
    items: [
      'affermazione di Paolo, “mediante la legge io sono morto rispetto alla legge” (Gal 2:19): w21.06 31',
      're Acab non pentito (1Re 21:19-29; 2Cr 19:1, 2): w21.10 3',
      '‘scuotimento delle nazioni’ fa ‘affluire le cose preziose’ (Ag 2:7): w21.09 14-16; w21.12 15',
    ],
  },
  {
    key: '2022',
    year: 2022,
    newEventId: 'cat-ev-2022-doctrinal-clarifications',
    newEventTitle: 'Intendimenti su Ri 13:13, Da 12:2, 3, risurrezione (Gv 5:29) e 1Co 15:8',
    newEventColor: 'lapis',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA, PROGRESSIVE_TAGS.RESTAURAZIONE],
    scriptureRefs: 'Ri 13:13; 1Co 15:8; Da 12:2, 3; Gv 5:29',
    items: [
      'bestia con due corna fa “scendere fuoco dal cielo” (Ri 13:13): w22.05 10',
      'conseguenze di un nuovo matrimonio dopo un divorzio non scritturale: w22.04 30-31',
      'Paolo “nato prematuramente” (1Co 15:8): w22.09 27',
      'portare “molti alla giustizia” (Da 12:3): w22.09 22',
      'risurrezione di “quelli che dormono nella polvere della terra” (Da 12:2): w22.09 21-22',
      'risurrezione di vita, di giudizio (Gv 5:29): w22.09 14, 18-19, 26',
    ],
  },
  {
    key: '2023',
    year: 2023,
    newEventId: 'cat-ev-2023-doctrinal-clarifications',
    newEventTitle: 'Preparata la strada per uscire da Babilonia la Grande (Isa 57:14)',
    newEventColor: 'forest',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA, PROGRESSIVE_TAGS.RESTAURAZIONE],
    scriptureRefs: 'Isa 57:14',
    items: ['preparata la strada per uscire da Babilonia la Grande (Isa 57:14): w23.05 16-17, 19'],
  },
  {
    key: '2024',
    year: 2024,
    newEventId: 'cat-ev-2024-doctrinal-clarifications',
    newEventTitle: 'Chiarimenti su risurrezione degli ingiusti, grande tribolazione e aiuto in congregazione',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA, PROGRESSIVE_TAGS.RESTAURAZIONE],
    scriptureRefs: 'At 24:15; Mt 24:40, 41; Mt 20:1-16; 1Co 5:13; 2Ts 3:14; 2Gv 9-11',
    items: [
      'aiuto per chi è stato allontanato dalla congregazione: w24.08 27-28',
      'alcuni presi, altri lasciati (Mt 24:40, 41): w24.09 24',
      'altezza dell’atrio del tempio di Salomone: w24.10 31; w24.12 31',
      'come si applica 2 Giovanni 9-11: w24.08 31',
      'condizione di alcuni durante la grande tribolazione: w24.05 8-13',
      'cristiano può diventare spiritualmente immaturo: w24.04 6-7',
      'denaro pagato agli operai dell’11ª ora (Mt 20:1-16): w24.09 24',
      'prescienza di Geova: w24.02 30',
      'risurrezione degli ingiusti (At 24:15): w24.05 2-7, 10-11',
      'risurrezione di alcuni degli abitanti di Sodoma e Gomorra: w24.05 2-6',
      'risurrezione di coloro che morirono nel diluvio, delle 7 nazioni cananee e dei 185.000 soldati assiri: w24.05 3',
      'risurrezione di Salomone: w24.05 4; w24.12 31',
      '‘segnare’ qualcuno (2Ts 3:14): w24.08 7',
      'termine “disassociazione” sostituito da “allontanamento dalla congregazione” (1Co 5:13): w24.08 27',
    ],
  },
  {
    key: '2025',
    year: 2025,
    newEventId: 'cat-ev-2025-doctrinal-clarifications',
    newEventTitle: 'Chiarimenti su Ri 17:16, 17, Mt 24:14, Ri 16:21, matrimonio e Pr 30:18, 19',
    newEventColor: 'lapis',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA, PROGRESSIVE_TAGS.RESTAURAZIONE],
    scriptureRefs: 'Ri 17:16, 17; Mt 24:14; Ri 16:21; Pr 30:18, 19',
    items: [
      '“intento” che Dio mette nel cuore delle nazioni (Ri 17:16, 17): w25.11 31',
      'intimità nel matrimonio: w25.01 13',
      'quando avrà fine la predicazione della “buona notizia del Regno” (Mt 24:14): w25.08 31',
      'relazione tra il messaggio simile a una grandinata (Ri 16:21) e la predicazione della buona notizia del Regno (Mt 24:14): w25.08 31',
      '“via dell’uomo con una ragazza” (Pr 30:18, 19): w25.09 31',
    ],
  },
  {
    key: '2026',
    year: 2026,
    newEventId: 'cat-ev-2026-doctrinal-clarifications',
    newEventTitle: 'Chiarimenti su “pace e sicurezza” (1Ts 5:3), due patti (Gal 4:24) e Salmo 91',
    newEventColor: 'gold',
    newEventTags: [PROGRESSIVE_TAGS.INTENDIMENTI, PROGRESSIVE_TAGS.PROFEZIA, PROGRESSIVE_TAGS.PATTI, PROGRESSIVE_TAGS.RESTAURAZIONE],
    scriptureRefs: '1Ts 5:3; Gal 4:24; Sl 91',
    items: [
      'dichiarazione di “pace e sicurezza” (1Ts 5:3) potrebbe avvenire prima o dopo la distruzione della falsa religione: w26.02 30-31; w26.12 27',
      'due patti (Gal 4:24) erano il patto della Legge e il patto abraamico: w26.06 31',
      'istruzione supplementare: w26.05 15',
      'Salmo 91 promette protezione spirituale, fisica ed emotiva: w26.09 3-4',
    ],
  },
];

const CLARIFICATION_SECTION_HEADER = '• Chiarimenti e approfondimenti:';

function normalizeClarificationLine(line: string): string {
  return line
    .replace(/^[•\-\s]+/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function appendMissingClarifications(
  existingDescription: string,
  items: string[]
): { text: string; changed: boolean } {
  const existingLines = new Set(
    existingDescription
      .split(/\r?\n/)
      .map(normalizeClarificationLine)
      .filter(Boolean)
  );

  const missingBullets = items
    .filter((item) => !existingLines.has(normalizeClarificationLine(item)))
    .map((item) => `• ${item}`);

  if (missingBullets.length === 0) {
    return { text: existingDescription, changed: false };
  }

  const base = existingDescription.trimEnd();
  if (!base) {
    return {
      text: `${CLARIFICATION_SECTION_HEADER}\n${missingBullets.join('\n')}`,
      changed: true,
    };
  }

  if (base.includes(CLARIFICATION_SECTION_HEADER)) {
    return {
      text: `${base}\n${missingBullets.join('\n')}`,
      changed: true,
    };
  }

  return {
    text: `${base}\n\n${CLARIFICATION_SECTION_HEADER}\n${missingBullets.join('\n')}`,
    changed: true,
  };
}

function findMatchingEventIndex(
  events: TimelineEvent[],
  spec: DoctrinalClarificationSpec
): number {
  const byId = events.findIndex((ev) => ev.id === spec.newEventId);
  if (byId !== -1) return byId;

  if (spec.key === '1870-1875') {
    return events.findIndex(
      (ev) => ev.era === 'EV' && ev.year === 1870 && ev.endYear === 1875
    );
  }

  if (spec.key === 'd. 1919') {
    return events.findIndex(
      (ev) =>
        ev.era === 'EV' &&
        ev.year === 1919 &&
        /^d\.\s*1919/i.test(ev.displayDateOverride ?? '')
    );
  }

  return events.findIndex(
    (ev) =>
      ev.era === 'EV' &&
      ev.year === spec.year &&
      !ev.endYear &&
      !/^d\.\s*/i.test(ev.displayDateOverride ?? '')
  );
}

function createEventFromSpec(spec: DoctrinalClarificationSpec): TimelineEvent {
  const dateLabel = spec.displayDateOverride ?? `${spec.year} E.V.`;
  const shortSummary =
    spec.items.length === 1
      ? `${dateLabel}: ${spec.items[0]}`
      : `${dateLabel}: ${spec.items.join(' · ')}`;
  const bulletsText = spec.items.map((item) => `• ${item}`).join('\n');

  return {
    id: spec.newEventId,
    title: spec.newEventTitle,
    era: 'EV',
    year: spec.year,
    endYear: spec.endYear ?? null,
    displayDateOverride: spec.displayDateOverride,
    macroEpoch: 'Era Messianica e Moderna',
    scriptureRefs: spec.scriptureRefs,
    shortDescription: shortSummary,
    detailedDescription: `${CLARIFICATION_SECTION_HEADER}\n${bulletsText}`,
    parallelInfo: '',
    personalNotes: '',
    color: spec.newEventColor,
    tags: spec.newEventTags,
    media: [],
    isDefault: true,
  };
}

/**
 * Strictly non-destructive incremental integration:
 * - If the year (or range) already exists in `events`, keeps title, date,
 *   shortDescription, personalNotes, tags, color, and media intact, and appends
 *   only missing bullet items under `• Chiarimenti e approfondimenti:` in
 *   `detailedDescription`.
 * - If the year is missing, inserts the new TimelineEvent cleanly.
 */
export function applyDoctrinalClarificationsNonDestructively(
  events: TimelineEvent[]
): TimelineEvent[] {
  const result = events.map((ev) => ({ ...ev }));

  for (const spec of DOCTRINAL_CLARIFICATION_SPECS) {
    const idx = findMatchingEventIndex(result, spec);
    if (idx !== -1) {
      const existing = result[idx];
      const mergedDetails = appendMissingClarifications(
        existing.detailedDescription || existing.shortDescription || '',
        spec.items
      );
      if (mergedDetails.changed) {
        result[idx] = {
          ...existing,
          detailedDescription: mergedDetails.text,
        };
      }
    } else {
      result.push(createEventFromSpec(spec));
    }
  }

  return result;
}
