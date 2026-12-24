// cartoni/cel/motore/contratti.ts — i contratti tra chi disegna, chi anima e chi gira.
//
// La REGIA è pura: dice, per ogni istante, dove sta la camera, che luce c'è e in
// che posa sono i personaggi. Ne esce un FOTOGRAMMA fatto solo di dati (si può
// scrivere in JSON). Il DISEGNO prende il fotogramma e lo dipinge, e gira solo
// nel browser. In mezzo non passa altro: così la regia si prova nei test senza
// canvas, e una scena si rigira solo se cambiano i suoi dati o i suoi disegni.
//
// Chi serve che cosa, trovato per nome (niente registri da aggiornare a mano):
//   attore  "zara"   → cartoni/cel/cast/zara/index.ts     (export const pupazzo)
//   luogo   "soglia" → cartoni/cel/luoghi/soglia/index.ts (export const luogo)
//   cosa    "ramo"   → cartoni/cel/inserti/ramo.ts        (export const inserto)
//
// I campi che ci sono non cambiano significato; se ne aggiungono di facoltativi.
// Le misure sono in pixel di un quadro 1920×1080, a qualunque risoluzione si giri.

// -------------------------------------------------------------------- posa --
/** Quello che ogni personaggio sa fare. Ogni pupazzo la estende con le sue cose. */
export interface PosaBase {
  /** da che parte è girato il corpo (radianti: 0 = verso di noi, negativo = verso sinistra) */
  yaw?: number;
  testaYaw?: number;
  testaPitch?: number;
  testaRoll?: number;
  /** palpebre: 0 aperte, 1 chiuse */
  chiuso?: number;
  /** sguardo, −1…1: x negativo a sinistra, y negativo in alto */
  gx?: number;
  gy?: number;
  /** grandezza della pupilla, 0…1 */
  pup?: number;
  /** apertura della bocca 0…1: la dà `istante.bocca(chi)` */
  bocca?: number;
  /** −1 all'ingiù … 1 sorriso pieno */
  sorriso?: number;
  /** occhi che ridono, 0…1 */
  felice?: number;
  /** [sinistra, destra] a schermo: 0 dritte, 1 basse */
  orecchie?: [number, number];
  /** [sinistra, destra] a schermo, per chi guarda (come `orecchie`): ogni sopracciglio, −1 giù … 1 su, sommato al resto */
  ciglio?: [number, number];
  /** la palpebra di sotto che sale, 0…1: il sorriso che arriva agli occhi, o il sospetto */
  strizza?: number;
  /** il naso che si muove, 0…1: un fremito, un'annusata */
  naso?: number;
  /** respiro, −1…1 */
  resp?: number;
  /** fase del passo (radianti; 0 = fermo) */
  passo?: number;
  /** pelo o pelle bagnati, 0…1 */
  bagnato?: number;
  /** di quanto restano indietro le parti molli, punto per punto (unità del pupazzo, a schermo): lo scrive inerzia.ts, mai la regia */
  tira?: readonly (readonly number[])[];
  /** di quanto ogni zampa si sposta per stare dov'è posata (unità del pupazzo, nel corpo: di lato, in giù, in avanti): lo scrive pianta.ts, mai la regia */
  piante?: Readonly<Record<string, readonly [lato: number, giu: number, avanti: number]>>;
  /** da dove lo guarda la camera del set (`cartoni/cel/set`): lo scrive il set, mai la regia. Senza: la vista di sempre */
  occhio?: Occhio;
}

/** La camera vista da un pupazzo, in unità sue: quanto è lontana, quanto è alta da dove poggia, quanto è spostata di lato (a schermo). */
export interface Occhio {
  lontana: number;
  alto: number;
  lato: number;
  /** la zampa davanti che fa i gesti: 1 la sua sinistra, −1 la sua destra. Non cambia mentre la camera gira */
  mano: 1 | -1;
}

/** Un personaggio in scena. `x`, `y` = dove poggia, nel mondo del luogo. */
export interface Attore<Posa extends PosaBase = PosaBase> {
  chi: string;
  x: number;
  y: number;
  posa: Posa;
  /** moltiplica la scala del pupazzo (che è già giusta rispetto agli altri): serve di rado */
  scala?: number;
  /** quanto si vede il filo di luce sul bordo, 0…1 (0,9) */
  bordo?: number;
  /** l'ombra di qualcun altro che gli passa addosso: dal bordo x (a schermo) verso destra */
  ombraAddosso?: { x: number; forza: number; colore?: string };
  /** la luce che prende lui, dove non è quella di tutti (accanto a un fuoco) */
  luce?: Partial<Luce>;
  /** la notte e il fuoco addosso: i colori per cui si moltiplica la figura, da sinistra a destra, a schermo; e quanto si accende un pelo nero, che moltiplicato resterebbe nero */
  lume?: { da: number; a: number; tinte: readonly string[]; accende?: readonly string[] };
  /**
   * fin dove si disegna: la quota y del mondo sotto la quale non si vede (chi sta in una barca o
   * nell'acqua). Il taglio è dritto: davanti ci va qualcosa che lo copre
   */
  finoA?: number;
  /** la sua immagine nell'acqua, sotto a tutte le figure */
  riflesso?: Riflesso;
  /**
   * sta a terra, e quindi pesa (solo con `peso`). Senza, lo si capisce: `y` è vicina al terreno del luogo e non c'è
   * `finoA`. Si scrive per chi sta su un gradino alto (`true`) o su una cosa che non è terreno (`false`)
   */
  appoggia?: boolean;
}

// -------------------------------------------------------------------- peso --
/** Un punto in cui una figura tocca terra, nel mondo del luogo. */
export interface Appoggio {
  /** il nome della zampa, sempre lo stesso: serve alle impronte e a vedere se scivola. Senza: pancia, coda */
  zampa?: string;
  /** dove tocca (o toccherebbe, se è alzata) */
  x: number;
  y: number;
  /** quanto è larga, a metà */
  r: number;
  /** quanto regge: 0 è alzata … 1 è piantata */
  carico: number;
  /** quanto la suola sta sopra il suo posto a terra (px del mondo; sotto zero, sta più giù). Chi lo dice può posare le zampe sul terreno (`terreno`) */
  alta?: number;
}
/** Dove tocca terra un personaggio, data la posa. Puro: `cartoni/cel/cast/<id>/appoggi.ts`, `export const appoggi`. */
export type Appoggi<Posa extends PosaBase = PosaBase> = (posto: Posto, posa: Posa) => Appoggio[];

/** Le parti molli di un personaggio, dall'attacco alla punta, nel mondo. Puro: `cartoni/cel/cast/<id>/molle.ts`, `export const molle`. */
export type Molle<Posa extends PosaBase = PosaBase> = (posto: Posto, posa: Posa) => readonly (readonly number[])[];

/**
 * I punti da tenere d'occhio, nel mondo: il corpo (nuca, coda…) e le zampe, che a ogni passo si fermano di colpo ed è giusto così.
 * Puro: `cartoni/cel/cast/<id>/punti.ts`, `export const punti`.
 */
export type Punti<Posa extends PosaBase = PosaBase> = (posto: Posto, posa: Posa) => Record<"corpo" | "zampe", Record<string, readonly [x: number, y: number]>>;

export interface PesoFigura {
  aTerra: boolean;
  /** di quanto il terreno sale o scende sotto di lui (px di y per px di x): le zampe lo seguono */
  inclina: number;
  /** senza: il palco li trova dalla sagoma */
  appoggi?: Appoggio[];
}
/** Un'impronta lasciata. */
export type Orma = Pick<Appoggio, "x" | "y" | "r">;

/** Di che cosa è fatto il terreno, e quanto cede sotto un peso (0…1; ogni tipo ha il suo di partenza). */
export interface Suolo {
  tipo: "duro" | "erba" | "sabbia" | "fango" | "neve" | "acqua";
  cede?: number;
}

/** Una figura riflessa nell'acqua. Tutto può cambiare nel tempo: una foglia lo rompe, poi si ricompone. */
export interface Riflesso {
  /**
   * la quota y del pelo dell'acqua: la figura si capovolge lì sotto. Senza, l'acqua è vista
   * dall'alto, con gli occhi di chi ci si specchia: la figura resta dritta e riempie dove la metti
   */
  y?: number;
  /** quanto è incerto: 0 netto come uno specchio … 1 i bordi si perdono */
  sfuma: number;
  /** quanto si vede, 0…1 (0,75) */
  forza?: number;
  /** quanto trema, 0…1 (0,25) */
  onda?: number;
  /** solo il riflesso: la figura sta fuori quadro */
  solo?: boolean;
}

/** Un oggetto o un effetto: ramo, schegge, stormo, pietra… */
export interface Cosa<Dati = unknown> {
  tipo: string;
  /** dove si disegna rispetto ai personaggi (default "davanti") */
  piano?: "lontano" | "dietro" | "tra" | "davanti";
  /** solo per piano "tra": subito dopo l'attore con questo indice, quindi dietro a quelli che vengono poi */
  dopo?: number;
  /** parallasse, solo per piano "lontano": 0 = cielo, 1 = piano dei personaggi */
  p?: number;
  dati: Dati;
}

// ------------------------------------------------------------------ camera --
/** Il centro inquadrato (nel mondo del luogo) e lo zoom. */
export interface Camera {
  x: number;
  y: number;
  z: number;
}

/**
 * Che cosa è a fuoco.
 * "tutto": campo largo. "terra": fondo sfocato, prato e figure nitidi (macro, zampe).
 * "figure": primo piano, tutto il luogo è sfocato.
 */
export type Fuoco = "tutto" | "terra" | "figure";

// -------------------------------------------------------------------- luce --
export type NomeLuce = "albaFredda" | "giorno" | "tardoPomeriggio" | "tramonto" | "notteTempesta" | "albaLavata" | "notteLuna";

export interface Luce {
  /** tinta delle ombre nette sui personaggi (moltiplica quella del pezzo; bianco = giorno) */
  ombra: string;
  /** da che parte viene: 1 da destra, −1 da sinistra */
  lato: number;
  /** il filo di luce sul bordo delle figure */
  filo: { colore: string; forza: number };
  /** la tinta di tutto il quadro, moltiplicata: alto, mezzo, basso */
  tinta: { alto: string; mezzo: string; basso: string; forza: number };
  /** quanto colore resta nel quadro, dopo tinta e alone: 1 (o niente) tutto, 0 grigio. Il chiaro e lo scuro non cambiano */
  satura?: number;
  /** il chiarore del sole basso, a schermo. Sta dietro alle figure: `addosso` è quanto ne arriva su di loro (0…1, se non c'è un quarto) */
  alone: { x: number; y: number; raggio: number; colore: string; forza: number; addosso?: number };
  /**
   * l'ombra portata a terra (solo con `peso`): `lunga` quanto è alta la figura per uno, `forza` 0…1, `morbida` 0…1.
   * Cade dalla parte opposta a `lato`, verso di noi
   */
  portata?: { lunga: number; forza: number; morbida: number };
  /** raggi e polline nell'aria, 0…1 */
  raggi: number;
  polline: number;
}

// ------------------------------------------------------------------- meteo --
/** Il tempo che fa: lo decide la regia, lo dipinge il luogo. */
export interface Meteo {
  /** 0 aria ferma … 1 tempesta */
  vento: number;
  /** da che parte soffia: 1 verso destra, −1 verso sinistra */
  verso: number;
  /** 0 asciutto … 1 diluvio */
  pioggia: number;
  /** il fronte della tempesta: 0 non c'è, 1 copre tutto il cielo */
  fronte: number;
  /** il chiarore del lampo, 0…1 */
  lampo: number;
  /** la saetta: dove cade (0…1 da sinistra a destra) e che forma ha; senza, il lampo è dentro le nuvole */
  saetta?: { x: number; seme: number };
  /** nebbia bassa, 0…1 */
  nebbia: number;
  /** sole sull'acqua, 0…1 */
  luccichii: number;
  /** la piena: 0 (o niente) è l'acqua di sempre, 1 il punto più alto. La sentono i luoghi d'acqua */
  piena?: number;
}

// ------------------------------------------------------------------- luogo --
/** Uno strato dipinto una volta sola. */
export interface Strato {
  id: string;
  /** parallasse: 0 = fermo (cielo), 1 = il piano dei personaggi */
  p: number;
  /** deriva col vento (px al secondo): le nuvole. Lo strato si ripete: il bordo destro continua nel sinistro */
  deriva?: number;
  /**
   * dipinge lo strato su una tela con le proporzioni di `misura`; può cambiare con la luce
   * e col `cielo` (quale disegno di nuvole)
   */
  dipingi(luce: NomeLuce, cielo: number): HTMLCanvasElement;
  /** quello che si muove su questo strato, alla sua parallasse: acqua, canne, erba dietro le figure. A ogni fotogramma */
  vivo?(pn: Penna, f: Fotogramma): void;
}

export interface Luogo {
  id: string;
  /** la tela del mondo, il suo punto di vista di partenza e i limiti dello zoom */
  misura: { w: number; h: number; cx: number; cy: number; z0: number; zMin: number };
  /** l'altezza del terreno in x: dove poggiano le zampe */
  terra(x: number): number;
  /**
   * dove il terreno non è tutto di seguito (sassi nell'acqua, passerelle rotte): i tratti su cui una zampa può posare,
   * da sinistra a destra. Tra l'uno e l'altro è vuoto. Senza: si posa dappertutto
   */
  tratti?: readonly { da: number; a: number }[];
  /**
   * fin dove il suolo viene avanti, verso di noi, dove davanti c'è un bordo (un molo, una terrazza): la y oltre la quale
   * non si posa più niente. Oltre non cade nessuna ombra, e `--sonde` dice chi ci mette una zampa. Senza: non finisce
   */
  orlo?(x: number): number;
  /** di che cosa è fatto lì dove si cammina (default: duro). Lo sentono le zampe, con `peso` */
  suolo?: Suolo | ((x: number, y: number) => Suolo);
  strati: readonly Strato[];
  /** quello che si muove davanti alle zampe (l'erba): dipinto a ogni fotogramma */
  vivo?(pn: Penna, f: Fotogramma): void;
  /** l'aria davanti a tutto, in coordinate di schermo 1920×1080 (anche nei primi piani): pioggia, nebbia, foglie nel vento */
  aria?(pn: Penna, f: Fotogramma): void;
  /** ciuffi sfocati davanti all'obiettivo: una tela, dipinta una volta */
  primoPiano?(): HTMLCanvasElement;
}

// ------------------------------------------------------------------- regia --
/** Uno stacco dentro la scena. */
export interface Taglio {
  /** quando finisce (secondi dall'inizio della scena); l'ultimo dura fino in fondo */
  fino: number;
  fuoco?: Fuoco;
  /** i ciuffi sfocati davanti all'obiettivo (default: sì) */
  primoPiano?: boolean;
  /**
   * secondi di dissolvenza con cui si entra in questo taglio (senza: stacco netto). Comincia dove
   * finisce il taglio di prima, che intanto va avanti sotto: tempi e voci non cambiano
   */
  sfuma?: number;
  /** un altro luogo solo per questo taglio (default: quello della regia), con la sua versione dipinta */
  luogo?: string;
  fondale?: NomeLuce;
}

/** Una battuta della scena, coi tempi veri della voce. */
export interface Battuta {
  /** "narratrice" o il personaggio */
  chi: string;
  testo: string;
  da: number;
  a: number;
}

/** Tutto quello che la regia sa di un istante. */
export interface Istante {
  /** secondi dall'inizio della scena (dentro `attori` va al passo dei disegni, come `q`) */
  t: number;
  /** lo stesso tempo al passo dei disegni (`DISEGNI` in ripresa.ts: uno per tutta la saga) */
  q: number;
  /** quanto dura la scena, voci comprese */
  durata: number;
  /** il tempo del vento e dell'aria (non riparte da zero a ogni scena) */
  mondo: number;
  /** lo stacco di adesso: indice, inizio, fine, e quanto ne è passato (0…1) */
  taglio: { n: number; da: number; a: number; u: number };
  /** la bocca di chi parla, 0…1 */
  bocca(chi: string): number;
  /**
   * Le battute in ordine. Le azioni si agganciano qui (`i.battute[2].da`), non a
   * secondi scritti a mano: quando una voce cambia, la recitazione la segue.
   */
  battute: readonly Battuta[];
}

export interface Regia {
  luogo: string;
  tagli: readonly Taglio[];
  camera(i: Istante): Camera;
  luce(i: Istante): Luce;
  /** dal più lontano al più vicino */
  attori(i: Istante): Attore[];
  cose?(i: Istante): Cosa[];
  /**
   * i personaggi pesano: ombre vere sotto ogni zampa, ombra portata, terreno che cede, colore del luogo addosso.
   * Le `ombre` scritte a mano sotto le figure non si disegnano più
   */
  peso?: boolean;
  /**
   * le zampe conoscono il terreno (chiede `peso`): ognuna si posa in un punto e ci resta finché regge, sale sui sassi,
   * scavalca i vuoti (`luogo.tratti`), e il corpo la segue. Alla regia basta la `x`: l'altezza la dà il terreno (pianta.ts)
   */
  terreno?: boolean;
  /** code e parti molli restano indietro negli strappi e poi si assestano (inerzia.ts) */
  inerzia?: boolean;
  /** gli strappi voluti (un colpo, un crac), in secondi della scena: `--sonde` non li segnala. Non cambiano il disegno */
  voluti?: readonly { da: number; a: number; perche: string }[];
  /** ombre a terra: ellissi nel mondo */
  ombre?(i: Istante): OmbraATerra[];
  /** un velo a tutto schermo: il lampo, il buio */
  velo?(i: Istante): Velo | null;
  /** quale versione dipinta del luogo (default "giorno") */
  fondale?: NomeLuce;
  /** sposta le nuvole: ogni scena ha il suo cielo */
  nuvole?(i: Istante): number;
  /** quale disegno di nuvole (un numero qualsiasi; default: uno suo, dal nome della scena) */
  cielo?: number;
  /** il tempo che fa (default: brezza) */
  meteo?(i: Istante): Partial<Meteo>;
  /** da dove parte `mondo` (default: un numero suo, dal nome della scena) */
  mondoDa?: number;
}

export interface OmbraATerra {
  x: number;
  y: number;
  /** semiassi */
  a: number;
  b: number;
  forza: number;
}
export interface Velo {
  colore: string;
  forza: number;
}

/** Una pagina di prova: una regia che non sta in un episodio (fogli e prove di movimento). */
export interface Prova {
  durata: number;
  regia: Regia;
}

// -------------------------------------------------------------- fotogramma --
/** Un fotogramma, solo dati: quello che passa dalla regia al disegno. */
/**
 * Un titolo (testa e coda dell'episodio) com'è in questo istante. Lo scrive il copione
 * (`titoli` dell'inquadratura), lo mette il motore: la regia lascia solo il posto.
 */
export interface TitoloInQuadro {
  /** quanto si vede, 0..1 */
  forza: number;
  /** centrate; `y` è la base della riga, `corpo` l'altezza del carattere */
  righe: { testo: string; corpo: number; y: number; spaziatura?: number; peso?: number; corsivo?: boolean; colore?: string; forza: number }[];
}
export interface Fotogramma {
  t: number;
  q: number;
  mondo: number;
  luogo: string;
  fondale: NomeLuce;
  camera: Camera;
  fuoco: Fuoco;
  primoPiano: boolean;
  nuvole: number;
  cielo: number;
  meteo: Meteo;
  luce: Luce;
  attori: Attore[];
  cose: Cosa[];
  ombre: OmbraATerra[];
  velo: Velo | null;
  /** solo nelle scene col peso (lo aggiunge peso.ts): una voce per ogni attore, e le impronte */
  peso?: { figure: PesoFigura[]; orme: Orma[]; /** le zampe conoscono il terreno: sui vuoti non cade nessuna ombra */ terreno?: boolean };
  /** solo dove ce ne sono: sopra a tutto */
  titoli?: TitoloInQuadro[];
  /** solo durante una dissolvenza dentro la scena: il taglio che se ne va, e quanto si vede ancora (0..1) */
  uscente?: { quadro: Fotogramma; forza: number };
}

// ----------------------------------------------------------------- disegno --
/** Quello che ha in mano chi disegna. */
export interface Penna {
  c: CanvasRenderingContext2D;
  /** una tela di servizio per le ombre nette */
  maschera: CanvasRenderingContext2D;
  luce: Luce;
  /** lo spessore dell'inchiostro, già giusto per lo zoom */
  w: number;
}

/** Dove e quanto grande si disegna un pupazzo. `t` è il tempo suo, al passo dei disegni. */
export interface Posto {
  x: number;
  y: number;
  s: number;
  t: number;
}

export interface Pupazzo<Posa extends PosaBase = PosaBase> {
  id: string;
  /** la sua grandezza rispetto agli altri: è qui che Rocco è più grande di Zara */
  scala: number;
  disegna(pn: Penna, posto: Posto, posa: Posa): void;
}

export interface Inserto<Dati = unknown> {
  id: string;
  disegna(pn: Penna, dati: Dati, f: Fotogramma): void;
}
