import type { TimelineEvent } from '../types/timeline';
import { HISTORICAL_CATALOG_EVENTS } from './historicalCatalogEvents';
import { applyDoctrinalClarificationsNonDestructively } from './doctrinalClarifications1870_2026';

export const CORE_TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'creative-days',
    title: 'I Sei Giorni Creativi',
    era: 'PRE_CREATION',
    year: null,
    macroEpoch: 'Creazione e Antidiluviano',
    customIntervalNote: '—',
    shortDescription:
      'Preparazione della terra e creazione progressiva delle forme di vita fino al sesto giorno creativo (Genesi 1).',
    detailedDescription:
      'Genesi 1:1-31; 2:1-4. In principio Dio creò i cieli e la terra. Nei sei periodi creativi (giorni) vengono stabiliti luce, atmosfera, terre emerse, vegetazione, luminari celesti, fauna marina, volatile e terrestre, culminando con la creazione dell’umanità.',
    scriptureRefs: 'Genesi 1:1–31; 2:1-4',
    parallelInfo:
      'Distinzione tra la creazione dell’universo fisico (Genesi 1:1, "In principio") e i successivi sei periodi creativi dedicati a rendere la terra abitabile prima del 4026 a.E.V.',
    worldCivilization: 'Origini / Cosmologia',
    worldHistoryContext:
      'Epoca antecedente alla storia scritta umana. Nessuna cronaca extrabiblica documenta direttamente le fasi preparatorie della biosfera terrestre.',
    archaeologyEvidence:
      'Stratigrafia geologica e comparsa ordinata della flora e fauna nei reperti paleontologici in armonia con la sequenza di Genesi 1.',
    personalNotes: '',
    color: 'slate',
    tags: [
      { id: 't-creazione', label: 'Creazione', color: '#475569' },
      { id: 't-genesi', label: 'Genesi', color: '#78350F' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'adam-creation',
    title: 'Creazione di Adamo (Inizio Cronologia Umana)',
    era: 'AEV',
    year: 4026,
    macroEpoch: 'Creazione e Antidiluviano',
    customIntervalNote: 'Punto di partenza (Anno 0 dell’umanità)',
    shortDescription:
      'Inizio della cronologia umana nel giardino di Eden; da qui al 1989 E.V. intercorrono 6.014 anni.',
    detailedDescription:
      'Genesi 2:7, 15-25. Geova forma Adamo dalla polvere del suolo nell’autunno del 4026 a.E.V. e crea Eva. Dopo la ribellione in Eden viene pronunciata la prima profezia messianica di Genesi 3:15 riguardo al "seme".',
    scriptureRefs: 'Genesi 1:26-31; 2:7; 3:15; Luca 3:38',
    parallelInfo:
      'Punto di ancoraggio primario della cronologia biblica: sommando i 4.025 anni intercorsi fino all’1 a.E.V. ai 1.989 anni E.V. (senza anno zero) si ottengono esattamente 6.014 anni.',
    worldCivilization: 'Origini Umane / Eden',
    worldHistoryContext:
      'Inizio della storia umana in Mesopotamia sud-orientale. La memoria delle origini comuni di un giardino paradisiaco e dell’albero della vita ricorre poi nei miti di molte civiltà antiche.',
    archaeologyEvidence:
      'Convergenza genetica e linguistica verso un’origine unitaria della famiglia umana nell’area vicino-orientale.',
    personalNotes: '',
    color: 'gold',
    tags: [
      { id: 't-creazione-2', label: 'Creazione', color: '#475569' },
      { id: 't-cardine', label: 'Cronologia Base', color: '#B45309' },
      { id: 't-origini', label: 'Origini', color: '#78350F' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'antediluvian-genealogy',
    title: 'Genealogia Antidiluviana (Da Adamo a Noè)',
    era: 'AEV',
    year: 3896,
    endYear: 2970,
    macroEpoch: 'Creazione e Antidiluviano',
    customIntervalNote: '1.056 anni fino alla nascita di Noè',
    shortDescription:
      'Linea genealogica di 10 generazioni da Adamo e Set (3896 a.E.V.) a Noè (2970 a.E.V.) secondo il testo masoretico.',
    detailedDescription:
      'Genesi 5:1-29. Adamo genera Set a 130 anni (3896 a.E.V.); Enos nasce nel 3791 (+105); Chenan nel 3701 (+90); Maalalel nel 3631 (+70); Iared nel 3566 (+65); Enoc nel 3404 (+162); Metusela nel 3339 (+65); Lamec nel 3152 (+187); Noè nel 2970 a.E.V. (+182).',
    scriptureRefs: 'Genesi 5:1-29; 1 Cronache 1:1-4',
    parallelInfo:
      'Superiorità cronologica e fisiologica del testo ebraico masoretico rispetto alle aggiunte sistematiche di 100 anni presenti nella Settanta greca (LXX).',
    worldCivilization: 'Periodo Antidiluviano',
    worldHistoryContext:
      'Sviluppo della pastorizia, della musica e della lavorazione del rame e del ferro (Genesi 4:20-22) prima del Diluvio universale.',
    archaeologyEvidence:
      'Lista reale sumerica (Prisma di Weld-Blundell) che attesta anch’essa re antidiluviani straordinariamente longevi prima del grande cataclisma.',
    personalNotes: '',
    color: 'bronze',
    tags: [
      { id: 't-genealogia-1', label: 'Genealogia', color: '#9A3412' },
      { id: 't-patriarchi-1', label: 'Patriarchi', color: '#78350F' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'flood-start',
    title: 'Inizio del Diluvio Universale',
    era: 'AEV',
    year: 2370,
    macroEpoch: 'Creazione e Antidiluviano',
    customIntervalNote: '1.656 anni dalla creazione di Adamo (Noè aveva 600 anni)',
    shortDescription:
      'Noè ha 600 anni quando le acque sommergono la terra; l’era postdiluviana inizia nel 2369 a.E.V.',
    detailedDescription:
      'Genesi 7:6, 11; 8:13. Nel 600° anno di Noè, il 17° giorno del secondo mese, si aprono le cateratte dei cieli. Solo otto persone sopravvivono nell’arca che si posa sui monti di Ararat.',
    scriptureRefs: 'Genesi 7:6, 11; 8:13; 2 Pietro 2:5',
    parallelInfo:
      'Genesi 7:6. L’era postdiluviana inizia nel 2369 a.E.V. Analisi critica delle datazioni speculative della "preistoria" e dei limiti del metodo al radiocarbonio C-14 (es. sito di Jarmo in Iraq).',
    worldCivilization: 'Vicino Oriente Antico',
    worldHistoryContext:
      'Fine della civiltà antidiluviana. Oltre 250 tradizioni culturali mondiali (Epopea di Gilgamesh, mito di Atrahasis, tradizioni cinesi e mesoamericane) conservano il ricordo di un diluvio globale.',
    archaeologyEvidence:
      'Depositi alluvionali mesopotamici e limiti noti di calibrazione del radiocarbonio (C-14) per epoche pre-2000 a.E.V. (caso di Jarmo).',
    personalNotes: '',
    color: 'lapis',
    tags: [
      { id: 't-cardine-2', label: 'Cronologia Base', color: '#B45309' },
      { id: 't-diluvio', label: 'Diluvio', color: '#1E3A8A' },
      { id: 't-secolare-1', label: 'Storia Secolare', color: '#1E3A8A' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'postdiluvian-babel',
    title: 'Genealogia Postdiluviana e Torre di Babele',
    era: 'AEV',
    year: 2368,
    endYear: 2030,
    macroEpoch: 'Patriarchi e Legge',
    customIntervalNote: 'Ai giorni di Peleg (2269–2030 a.E.V.)',
    shortDescription:
      'Discendenza da Sem a Tera e confusione delle lingue a Babele durante la vita di Peleg.',
    detailedDescription:
      'Genesi 10:25; 11:10-26. Arpacsad nasce 2 anni dopo il Diluvio (2368 a.E.V.), seguito da Sela (+35), Eber (+30), Peleg (+34, nato nel 2269 a.E.V.), Reu (+30), Serug (+32), Nahor (+30) e Tera (+29). Durante la vita di Peleg avviene la dispersione da Babele.',
    scriptureRefs: 'Genesi 10:25; 11:10-26',
    parallelInfo:
      'Circa 180 anni dopo il Diluvio (attorno al 2189 a.E.V.), la popolazione poteva già superare i 4.000 uomini adulti, numero pienamente compatibile con l’edificazione della torre nella pianura di Sinar.',
    worldCivilization: 'Sumer / Akkad (Mesopotamia)',
    worldHistoryContext:
      'Prime città-stato mesopotamiche (Uruk, Ur, Babilonia) e formazione dei principali ceppi linguistici afro-asiatici, indoeuropei e sino-tibetani irradiati dalla Mesopotamia.',
    archaeologyEvidence:
      'Diffusione delle ziqqurat a gradoni in mattoni cotti e bitume nella bassa Mesopotamia e iscrizioni cuneiformi che ricordano la "confusione delle lingue".',
    personalNotes: '',
    color: 'bronze',
    tags: [
      { id: 't-genealogia-2', label: 'Genealogia', color: '#9A3412' },
      { id: 't-nazioni', label: 'Nazioni', color: '#B45309' },
      { id: 't-secolare-2', label: 'Storia Secolare', color: '#1E3A8A' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'abrahamic-covenant',
    title: 'Convalida del Patto Abraamico',
    era: 'AEV',
    year: 1943,
    macroEpoch: 'Patriarchi e Legge',
    customIntervalNote: '427 anni dall’inizio del Diluvio',
    shortDescription:
      'Alla morte di Tera (a 205 anni), Abraamo a 75 anni attraversa l’Eufrate diretto verso Canaan.',
    detailedDescription:
      'Genesi 11:32; 12:1-5. Dio promette ad Abraamo che mediante il suo seme si benediranno tutte le nazioni della terra. L’attraversamento dell’Eufrate nel 1943 a.E.V. segna l’entrata in vigore del patto e avvia il conto dei 430 anni fino alla Legge.',
    scriptureRefs: 'Genesi 11:32; 12:1-5; Galati 3:17',
    parallelInfo:
      'Contesto storico: Ur dei Caldei e Haran erano fiorenti centri carovanieri della Mesopotamia; in Canaan si sviluppavano le città-stato dell’Età del Bronzo Medio.',
    worldCivilization: 'Medio Regno Egizio & Ur III / Babilonia',
    worldHistoryContext:
      'In Egitto regna la XII Dinastia (Medio Regno), mentre in Mesopotamia emerge la dinastia amorrea che precede Hammurabi.',
    archaeologyEvidence:
      'Tavolette di Mari e di Nuzi che confermano nomi patriarcali, usanze di adozione, contratti matrimoniali e rotte commerciali tra Ur, Haran e Canaan.',
    personalNotes: '',
    color: 'gold',
    tags: [
      { id: 't-patriarchi-2', label: 'Patriarchi', color: '#78350F' },
      { id: 't-patto-1', label: 'Patti', color: '#B45309' },
      { id: 't-cardine-ab', label: 'Cronologia Base', color: '#B45309' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'isaac-jacob-egypt',
    title: 'Isacco, Giacobbe e la discesa in Egitto',
    era: 'AEV',
    year: 1728,
    displayDateOverride: '1918 – 1728 a.E.V.',
    macroEpoch: 'Patriarchi e Legge',
    customIntervalNote: '215 anni dopo il patto abraamico (prima metà dei 430 anni)',
    shortDescription:
      'Nascita di Isacco (1918), Giacobbe (1858) e trasferimento della famiglia di Giacobbe in Egitto tramite Giuseppe (1728).',
    detailedDescription:
      'Genesi 21:5; 25:26; 46:1-7. Giuseppe viene venduto come schiavo, diviene governatore d’Egitto e accoglie suo padre Giacobbe (Israele) e tutta la famiglia nella terra di Gosen durante i sette anni di carestia.',
    scriptureRefs: 'Genesi 21:5; 25:26; 46:1-7; 47:9',
    parallelInfo:
      'La prima metà dei 430 anni (215 anni: 1943–1728 a.E.V.) si svolge in Canaan; i restanti 215 anni (1728–1513 a.E.V.) rappresentano la permanenza di Israele in Egitto.',
    worldCivilization: 'Egitto (Tardo Medio Regno / Hyksos)',
    worldHistoryContext:
      'Presenza documentata di popolazioni semitiche stanziate nel Delta orientale egiziano (regione di Avaris / Gosen) e ascesa di visir di origine asiatica.',
    archaeologyEvidence:
      'Affresco della tomba di Khnumhotep II a Beni Hasan (raffigurante carovane semitiche in Egitto) e Papiro Brooklyn 35.1446 con nomi di servi ebrei.',
    personalNotes: '',
    color: 'forest',
    tags: [
      { id: 't-patriarchi-3', label: 'Patriarchi', color: '#78350F' },
      { id: 't-egitto', label: 'Egitto', color: '#14532D' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'exodus-law-covenant',
    title: 'Esodo dall’Egitto e Patto della Legge al Sinai',
    era: 'AEV',
    year: 1513,
    macroEpoch: 'Patriarchi e Legge',
    customIntervalNote: '430 anni dalla convalida del patto abraamico',
    shortDescription:
      'Liberazione d’Israele dalla schiavitù egiziana sotto Mosè, passaggio del Mar Rosso e stipula della Legge al Sinai.',
    detailedDescription:
      'Esodo 12:40, 41; 19:1–20:17. Dopo le dieci piaghe e la prima Pasqua (14 Nisan 1513 a.E.V.), Israele esce dall’Egitto allo scadere esatto dei 430 anni iniziati nel 1943 a.E.V., ricevendo al Sinai i Dieci Comandamenti e la Legge.',
    scriptureRefs: 'Esodo 12:40, 41; 19:1–20:17; Galati 3:16, 17',
    parallelInfo:
      'Esodo 12:40, 41 e Galati 3:16, 17 attestano che i 430 anni decorrono dalla convalida del patto abraamico (1943 a.E.V.) alla promulgazione della Legge al Sinai. Costruzione del Tabernacolo nel 1512 a.E.V.',
    worldCivilization: 'Nuovo Regno Egizio (XVIII Dinastia)',
    worldHistoryContext:
      'Apogeo imperiale dell’Egitto nella XVIII Dinastia (Thutmose III / Amenofi II). Subito dopo l’Esodo, i documenti egizi mostrano un brusco declino della presenza militare e dell’attività edilizia nel Delta.',
    archaeologyEvidence:
      'Iscrizione di Soleb (Amenofi III) con il tetragramma "Yhw3" nella terra degli Shasu e iscrizioni protosinaitiche nei pressi delle miniere di Serabit el-Khadim.',
    personalNotes: '',
    color: 'lapis',
    tags: [
      { id: 't-esodo', label: 'Esodo', color: '#1E3A8A' },
      { id: 't-patto-2', label: 'Patti', color: '#B45309' },
      { id: 't-cardine-ex', label: 'Cronologia Base', color: '#B45309' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'promised-land-judges',
    title: 'Ingresso nella Terra Promessa e Periodo dei Giudici',
    era: 'AEV',
    year: 1473,
    macroEpoch: 'Patriarchi e Legge',
    customIntervalNote: '40 anni dall’Esodo (attraversamento del Giordano)',
    shortDescription:
      'Sotto la guida di Giosuè Israele entra in Canaan nel 1473 a.E.V., dando inizio al periodo di conquista e dei Giudici.',
    detailedDescription:
      'Giosuè 3:14-17; 4:19; Atti 13:18-20. Trascorsi quarant’anni nel deserto, nel mese di Nisan del 1473 a.E.V. gli Israeliti attraversano il Giordano, conquistano Gerico e suddividono il paese tra le dodici tribù, seguiti dall’epoca dei Giudici fino a Samuele.',
    scriptureRefs: 'Giosuè 4:19; Giudici 11:26; Atti 13:18-20',
    parallelInfo:
      'La menzione di Iefte di "300 anni" trascorsi dall’occupazione della Transgiordania (Giudici 11:26) e i 479 anni di 1 Re 6:1 confermano la collocazione cronologica della conquista alla metà del XV secolo a.E.V.',
    worldCivilization: 'Tardo Bronzo (Egitto Amarniano / Ittiti)',
    worldHistoryContext:
      'Mentre in Anatolia fiorisce l’Impero Ittita e in Egitto regna Akhenaton, i governatori cananei implorano invano aiuto militare contro gli "Habiru" che occupano le città dell’entroterra.',
    archaeologyEvidence:
      'Lettere di Amarna (appelli dei re cananei per l’avanzata degli Habiru), stratigrafia della distruzione di Gerico (strato IV) e Stele di Merneptah (~1210 a.E.V.) che cita Israele già insediato in Canaan.',
    personalNotes: '',
    color: 'bronze',
    tags: [
      { id: 't-israele-conq', label: 'Israele', color: '#1E3A8A' },
      { id: 't-giudici', label: 'Giudici', color: '#78350F' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'solomon-temple',
    title: 'Inizio della costruzione del Tempio di Salomone',
    era: 'AEV',
    year: 1034,
    macroEpoch: 'Regni ed Esilio',
    customIntervalNote: '479 anni dall’Esodo',
    shortDescription:
      'Quarto anno del regno di Salomone (1 Re 6:1): posa delle fondamenta del Tempio a Gerusalemme.',
    detailedDescription:
      '1 Re 6:1, 37; 2 Cronache 3:1, 2. Nel mese di Ziv del quarto anno del regno di Salomone (nel 480° anno dopo l’Esodo, ovvero trascorsi 479 anni pieni dal 1513 a.E.V.), iniziano i lavori di edificazione del Tempio sul Monte Moria.',
    scriptureRefs: '1 Re 6:1, 37; 2 Cronache 3:1, 2',
    parallelInfo:
      'Sincronismo chiave che lega saldamente la monarchia israelitica all’Esodo del 1513 a.E.V. Cooperazione architettonica e commerciale con Hiram re di Tiro (Fenicia).',
    worldCivilization: 'Fenicia, Siria & XXI Dinastia Egizia',
    worldHistoryContext:
      'Periodo di debolezza relativa dell’Egitto (Terzo Periodo Intermedio) e dell’Assiria, che permette al regno unito di Davide e Salomone di dominare le rotte tra Eufrate ed Egitto.',
    archaeologyEvidence:
      'Stele di Tel Dan ("Casa di Davide"), porte monumentali a sei camere di Hazor, Meghiddo e Ghezer (1 Re 9:15) e ostraka di Khirbet Qeiyafa.',
    personalNotes: '',
    color: 'gold',
    tags: [
      { id: 't-regni-1', label: 'Monarchia', color: '#78350F' },
      { id: 't-tempio', label: 'Tempio', color: '#B45309' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'kingdom-division',
    title: 'Divisione del Regno (Israele e Giuda)',
    era: 'AEV',
    year: 997,
    macroEpoch: 'Regni ed Esilio',
    customIntervalNote: '37 anni dall’inizio del Tempio',
    shortDescription:
      'Morte di Salomone e scissione tra il regno settentrionale delle 10 tribù (Geroboamo) e Giuda (Roboamo).',
    detailedDescription:
      '1 Re 11:42, 43; 12:16-20. Dopo quarant’anni di regno di Salomone, la monarchia unita si divide in due regni: Israele a nord (capitale poi fissata a Samaria) e Giuda a sud con Gerusalemme.',
    scriptureRefs: '1 Re 11:42, 43; 12:16-20; Ezechiele 4:4-6',
    parallelInfo:
      'Da questo evento decorrono i 390 anni di "colpa della casa d’Israele" citati in Ezechiele 4:5 fino alla distruzione di Gerusalemme nel 607 a.E.V.',
    worldCivilization: 'Egitto (XXII Dinastia - Shishak) & Assiria',
    worldHistoryContext:
      'Il faraone Shishak (Sheshonq I) invade Giuda nel 5° anno di Roboamo (993 a.E.V.), mentre a est inizia la lenta espansione dell’Impero Neo-Assiro.',
    archaeologyEvidence:
      'Rilievo del Portale dei Bubastidi a Karnak (lista delle città di Giuda e Israele conquistate da Sheshonq I), Stele di Mesha e Obelisco Nero di Salmanassar III.',
    personalNotes: '',
    color: 'terracotta',
    tags: [
      { id: 't-regni-2', label: 'Monarchia', color: '#78350F' },
      { id: 't-israele-2', label: 'Israele', color: '#1E3A8A' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'jerusalem-desolation',
    title: 'Desolazione di Giuda e distruzione di Gerusalemme',
    era: 'AEV',
    year: 607,
    macroEpoch: 'Regni ed Esilio',
    customIntervalNote: '390 anni dalla divisione del regno',
    shortDescription:
      'Distruzione di Gerusalemme e del tempio da parte di Nabucodonosor; inizio dei 70 anni di desolazione completa.',
    detailedDescription:
      '2 Re 25:8-26; 2 Cronache 36:17-21; Geremia 25:11, 12. Le armate babilonesi di Nabucodonosor incendiano il Tempio e deportano i superstiti, lasciando il territorio di Giuda disabitato per 70 anni fino al 537 a.E.V.',
    scriptureRefs: '2 Re 25:8-26; 2 Cronache 36:17-21; Geremia 25:11, 12',
    parallelInfo:
      'Punto di partenza dei "sette tempi" profetici di Daniele 4 e dei 70 anni di completa desolazione del paese previsti da Geremia (2 Cronache 36:21).',
    worldCivilization: 'Impero Neo-Babilonese (Nabucodonosor II)',
    worldHistoryContext:
      'Dopo la caduta di Ninive (612 a.E.V.) e la battaglia di Carchemis (605 a.E.V.), Babilonia diviene la potenza egemone del Vicino Oriente sotto Nabucodonosor II.',
    archaeologyEvidence:
      'Lettere di Lachis (testimonianza drammatica degli ultimi giorni prima dell’assedio babilonese), sigilli reali nella Città di Davide e strato di cenere dello strato X.',
    personalNotes: '',
    color: 'terracotta',
    tags: [
      { id: 't-esilio-1', label: 'Esilio', color: '#9A3412' },
      { id: 't-profezia-1', label: 'Profezia', color: '#14532D' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'return-from-exile',
    title: 'Ritorno degli ebrei dall’esilio',
    era: 'AEV',
    year: 537,
    macroEpoch: 'Regni ed Esilio',
    customIntervalNote: '70 anni dalla desolazione di Giuda',
    shortDescription:
      'Editto di Ciro il Persiano e ritorno del rimanente per ripristinare l’adorazione a Gerusalemme.',
    detailedDescription:
      'Esdra 1:1-4; 3:1-6; 2 Cronache 36:22, 23. Dopo la conquista di Babilonia (539 a.E.V.), Ciro emana il decreto di rimpatrio. Nel settimo mese (Tishri) del 537 a.E.V. gli ebrei ristabiliscono l’altare a Gerusalemme allo scadere esatto dei 70 anni.',
    scriptureRefs: 'Esdra 1:1-4; 3:1-6; 2 Cronache 36:22, 23',
    parallelInfo:
      'La conquista di Babilonia da parte di Ciro il 16 Tishri del 539 a.E.V. costituisce una data cardine condivisa e verificata mediante sincronismi astronomici della storia secolare.',
    worldCivilization: 'Impero Medo-Persiano (Ciro il Grande)',
    worldHistoryContext:
      'Fondazione dell’Impero Achemenide da parte di Ciro II, che inaugura una politica di tolleranza religiosa e rimpatrio dei popoli deportati da Babilonia.',
    archaeologyEvidence:
      'Cilindro di Ciro (conservato al British Museum), Cronaca di Nabonedo e tavoletta astronomica BM 33066 (Strm. Kambys. 400).',
    personalNotes: '',
    color: 'forest',
    tags: [
      { id: 't-esilio-2', label: 'Esilio', color: '#9A3412' },
      { id: 't-restaurazione-1', label: 'Restaurazione', color: '#14532D' },
      { id: 't-secolare-3', label: 'Storia Secolare', color: '#1E3A8A' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'jerusalem-walls-rebuilt',
    title: 'Riedificazione delle mura di Gerusalemme',
    era: 'AEV',
    year: 455,
    macroEpoch: 'Regni ed Esilio',
    customIntervalNote: '82 anni dal ritorno dall’esilio',
    shortDescription:
      '20° anno di Artaserse I (Neemia 2:1-8): autorizzazione alla riedificazione di Gerusalemme e inizio delle 70 settimane.',
    detailedDescription:
      'Neemia 2:1-8; Daniele 9:24-27. L’emanazione della parola per restaurare e riedificare Gerusalemme nel mese di Nisan del 20° anno di Artaserse I (455 a.E.V.) segna l’avvio matematico delle 70 settimane di anni (490 anni).',
    scriptureRefs: 'Neemia 2:1-8; Daniele 9:24-27',
    parallelInfo:
      '20° anno di Artaserse I Longimano. Punto di partenza della profezia messianica delle "70 settimane" (69 settimane = 483 anni fino al Messia nel 29 E.V.).',
    worldCivilization: 'Impero Persiano (Artaserse I) & Grecia Classica',
    worldHistoryContext:
      'Sotto Artaserse I la Persia consolida i propri confini occidentali (Pace di Callia con Atene), mentre in Grecia fiorisce l’età di Pericle ed Erodoto.',
    archaeologyEvidence:
      'Papiri di Elefantina (che menzionano governatori di Giuda e Samaria contemporanei di Neemia) e mura di Neemia portate alla luce sul versante orientale della Città di Davide.',
    personalNotes: '',
    color: 'forest',
    tags: [
      { id: 't-restaurazione-2', label: 'Restaurazione', color: '#14532D' },
      { id: 't-profezia-2', label: 'Profezia', color: '#14532D' },
      { id: 't-secolare-4', label: 'Storia Secolare', color: '#1E3A8A' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'jesus-baptism',
    title: 'Battesimo di Gesù (Unzione come Messia)',
    era: 'EV',
    year: 29,
    macroEpoch: 'Era Messianica e Moderna',
    customIntervalNote: '483 anni (69 settimane di anni) dal 455 a.E.V.',
    shortDescription:
      'Inizio del ministero terreno di Gesù al fiume Giordano nel 15° anno di Tiberio Cesare (Luca 3:1, 2, 21, 22).',
    detailedDescription:
      'Luca 3:1, 2, 21, 22; Daniele 9:25. Nell’autunno del 29 E.V., al compimento esatto dei 483 anni (69 settimane) dal 455 a.E.V. senza anno zero intermedio, Gesù viene battezzato al Giordano e unto come Messia ("Cristo").',
    scriptureRefs: 'Luca 3:1, 2, 21, 22; Daniele 9:25',
    parallelInfo:
      'Sincronismo storico preciso con il 15° anno di regno dell’imperatore romano Tiberio Cesare (succeduto ad Augusto nel 14 E.V.) e con il governatorato di Ponzio Pilato in Giudea.',
    worldCivilization: 'Impero Romano (Tiberio Cesare)',
    worldHistoryContext:
      'Pax Romana nel Mediterraneo: rete stradale romana, lingua koinè greca diffusa e sinagoghe della diaspora facilitano la successiva rapida propagazione del cristianesimo.',
    archaeologyEvidence:
      'Iscrizione di Ponzio Pilato a Cesarea Marittima, ossario di Caiafa a Gerusalemme e iscrizione di Tiberio da Abilene.',
    personalNotes: '',
    color: 'lapis',
    tags: [
      { id: 't-messia', label: 'Messia', color: '#1E3A8A' },
      { id: 't-nt-1', label: 'Nuovo Testamento', color: '#1E3A8A' },
      { id: 't-profezia-3', label: 'Profezia', color: '#14532D' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'revelation-writing',
    title: 'Stesura di Rivelazione (Apocalisse)',
    era: 'EV',
    year: 96,
    isApproximate: true,
    macroEpoch: 'Era Messianica e Moderna',
    customIntervalNote: '67 anni dal battesimo di Gesù',
    shortDescription:
      'Visioni ricevute dall’apostolo Giovanni sull’isola di Patmos riguardanti il "Giorno del Signore".',
    detailedDescription:
      'Rivelazione 1:1, 9, 10. Esiliato sull’isola di Patmos verso la fine del regno dell’imperatore Domiziano, l’apostolo Giovanni scrive le visioni profetiche che sigillano e completano il canone biblico.',
    scriptureRefs: 'Rivelazione 1:1, 9, 10',
    parallelInfo:
      'Testimonianze storiche antiche (Ireneo, Adversus Haereses) collocano la stesura alla fine del regno dell’imperatore romano Domiziano (ca. 96 E.V.), 26 anni dopo la distruzione di Gerusalemme del 70 E.V.',
    worldCivilization: 'Impero Romano (Dinastia Flavia - Domiziano)',
    worldHistoryContext:
      'Pressione imperiale del culto dell’imperatore in Asia Minore (Efeso, Smirne, Pergamo — le sette congregazioni di Rivelazione 2–3).',
    archaeologyEvidence:
      'Papiri neotestamentari del II secolo (P52 di Giovanni, P46, P98 di Rivelazione) e vestigia epigrafiche del tempio del culto imperiale a Pergamo ed Efeso.',
    personalNotes: '',
    color: 'bronze',
    tags: [
      { id: 't-nt-2', label: 'Nuovo Testamento', color: '#1E3A8A' },
      { id: 't-profezia-4', label: 'Profezia', color: '#14532D' },
      { id: 't-canone', label: 'Canone Biblico', color: '#78350F' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'modern-chronological-reference',
    title: 'Riferimento Cronologico Moderno',
    era: 'EV',
    year: 1989,
    macroEpoch: 'Era Messianica e Moderna',
    customIntervalNote:
      '1.960 anni dal 29 E.V. (Totale: 6.014 anni dalla creazione di Adamo)',
    shortDescription:
      'Punto di verifica del computo complessivo di 6.014 anni dalla creazione di Adamo.',
    detailedDescription:
      'Genesi 5; Luca 3; Daniele 9. Punto di controllo aritmetico dell’intera struttura cronologica: sommando i 4.025 anni dal 4026 a.E.V. all’1 a.E.V. ai 1.989 anni E.V. (senza anno zero), risultano esattamente 6.014 anni dalla creazione dell’uomo.',
    scriptureRefs: 'Genesi 5; Luca 3; Daniele 9',
    parallelInfo:
      'Verifica matematica continua: (4.026 − 1) + 1.989 = 6.014 anni esatti senza lacune cronologiche.',
    worldCivilization: 'Età Contemporanea',
    worldHistoryContext:
      'Fine del XX secolo: disponibilità globale di manoscritti biblici antichi, edizioni critiche del testo masoretico (Codice di Leningrado) e ricerca storico-archeologica comparata.',
    archaeologyEvidence:
      'Rotoli del Mar Morto (Qumran) che confermano l’eccezionale fedeltà trasmissiva del testo ebraico attraverso i millenni.',
    personalNotes: '',
    color: 'slate',
    tags: [
      { id: 't-cardine-3', label: 'Cronologia Base', color: '#B45309' },
      { id: 't-computo', label: 'Computo Cronologico', color: '#475569' },
    ],
    media: [],
    isDefault: true,
  },
  {
    id: 'revelation-final-events',
    title: 'Eventi Finali di Rivelazione (Regno Millenario e Nuovo Cielo)',
    era: 'FUTURE',
    year: null,
    macroEpoch: 'Compimento Profetico',
    customIntervalNote: '1.000 anni (Regno Millenario)',
    shortDescription:
      'Eliminazione dei nemici di Dio, abissamento di Satana per 1.000 anni, risurrezione, prova finale e consegna del Regno al Padre.',
    detailedDescription:
      'Rivelazione 20:1–22:5; 1 Corinti 15:24-28. Compimento escatologico del proposito divino: inabissamento di Satana per mille anni, regno millenario di Cristo, risurrezione generale, prova finale, distruzione definitiva della morte e del male, e instaurazione di un nuovo cielo e una nuova terra.',
    scriptureRefs: 'Rivelazione 20:1–22:5; 1 Corinti 15:24-28',
    parallelInfo:
      'Culmine della storia profetica biblica: ripristino dell’armonia universale e compimento della promessa edenica di Genesi 3:15.',
    worldCivilization: 'Orizzonte Profetico / Regno Millenario',
    worldHistoryContext:
      'Transizione profetica dalla storia dei regni umani al governo messianico millenario descritto negli ultimi capitoli delle Scritture.',
    archaeologyEvidence:
      'Sezione escatologica basata sui testi profetici biblici (Isaia 65; Daniele 2:44; Rivelazione 20–22).',
    personalNotes: '',
    color: 'gold',
    tags: [
      { id: 't-profezia-5', label: 'Profezia', color: '#14532D' },
      { id: 't-rivelazione', label: 'Rivelazione', color: '#B45309' },
    ],
    media: [],
    isDefault: true,
  },
];

export const BASE_TIMELINE_EVENTS: TimelineEvent[] = [
  ...CORE_TIMELINE_EVENTS,
  ...HISTORICAL_CATALOG_EVENTS,
];

export const INITIAL_TIMELINE_EVENTS: TimelineEvent[] =
  applyDoctrinalClarificationsNonDestructively(BASE_TIMELINE_EVENTS);
