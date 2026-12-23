// cartoni/film/colori.ts — la mappa dei colori del primo film: che palette, che luce e che passo ha ogni blocco di scene.
//
// Il perché e il come si usa sono in docs/COLORI_FILM.md. Qui ci sono i dati, e la luce già pronta:
//
//   import { fondaleFilm, luceFilm } from "../../../film/colori";
//   fondale: fondaleFilm("ep06", "s08"),
//   luce: (i) => luceFilm("ep06", "s08", i.t / i.durata),
//
// `luce` è quella con cui il blocco comincia; se c'è `verso`, ci arriva piano entro la fine del blocco.
// Il foglio con tutti i blocchi dipinti: npm run cartone:cel -- --prova cartoni/film/prova.ts --foglio 110

import type { Luce, NomeLuce } from "../cel/motore/contratti";
import { LUCE_ALBA_ROSA, LUCE_GELO, LUCE_TORCE } from "../cel/luoghi/forterocca/comune/fuochi";
import { LUCI, mescolaLuce } from "../cel/motore/luci";

/** Quanto respira il montaggio: largo = tagli di 5-8 secondi; piano = 4-6; stretto = 2,5-4. La voce vince sempre. */
export type Passo = "largo" | "piano" | "stretto";

export interface Blocco {
  ep: string;
  /** la prima e l'ultima scena, comprese */
  da: string;
  a: string;
  nome: string;
  /** il colore che riempie il quadro (circa 60%), quello che lo accompagna (30%), quello che chiama l'occhio (10%) */
  palette: readonly [string, string, string];
  /** che cosa porta l'accento */
  accento: string;
  /** 1 quasi tutto uno stesso tono … 5 chiari e scuri lontani */
  contrasto: 1 | 2 | 3 | 4 | 5;
  passo: Passo;
  /** un luogo del blocco, per il foglio */
  luogo: string;
  fondale: NomeLuce;
  luce: Luce;
  verso?: Luce;
}

/** Una luce condivisa con la tinta cambiata (alto, mezzo, basso, forza), e se serve altro. */
const tinta = (l: Luce, alto: string, mezzo: string, basso: string, forza: number, altro: Partial<Luce> = {}): Luce => ({ ...l, tinta: { alto, mezzo, basso, forza }, ...altro });

/**
 * Meno colore, stessa luce: 1 è com'è, 0 grigio. Il campo lo legge il motore (chiesto il 23/12/2026); finché non c'è
 * non cambia niente.
 */
const smorta = (l: Luce, satura: number): Luce => Object.assign({}, l, { satura });

const G = LUCI.giorno;
const T = LUCI.tardoPomeriggio;
const S = LUCI.tramonto;
const N = LUCI.notteLuna;
const L = LUCI.albaLavata;
const F = LUCI.albaFredda;
const senzaSole = { raggi: 0, polline: 0 };

/** Verde e aria, appena dorato: la collina prima di tutto. */
const PRATO = tinta(G, "#fff8e4", "#fffbe8", "#f6f4d8", 0.6);
/** Il sole che avanza verso l'oro senza arrivare al tramonto. */
const ORO = tinta(T, "#f6dcb8", "#ffd898", "#eec68c", 0.7);
/** Lago d'argento: grigio perla, poco colore. */
const ARGENTO = tinta(L, "#d3dbe2", "#eceae0", "#cad5d6", 0.75);
/** A metà del lago la voce smette, e quasi anche il colore. */
const SILENZIO = smorta(tinta(L, "#bcc8d2", "#d6dbdc", "#b2c0c6", 0.85, { ...senzaSole, alone: { ...L.alone, forza: 0.08 } }), 0.7);
/** Pietra chiara e acqua turchese, tutto in ordine. */
const PERLA = tinta(L, "#d6ecf2", "#f6f7ee", "#cfe6e4", 0.65);
const SERA_ROSA = tinta(S, "#d8a4c0", "#f5bfae", "#b99ab4", 0.75);
/** Notte di piena: verde scuro, pesante. */
const PIENA = tinta(LUCI.notteTempesta, "#2f4a56", "#567a7c", "#38575a", 0.85);
const PIENA_ALTA = tinta(LUCI.notteTempesta, "#283b50", "#48627a", "#2c4356", 0.92);
const GRIGIA = smorta(tinta(F, "#b4bcc6", "#d4d6d6", "#b4bcbe", 0.75), 0.7);
/** Pietra calda e acqua: la Conca. */
const PIETRA = tinta(G, "#ffefd4", "#ffe9cc", "#f3dcc0", 0.7);
const RUGGINE = tinta(S, "#c98f94", "#f0a07a", "#bd7f78", 0.8);
/** Il molo che si siede: il caldo se ne va. */
const SPENTA = smorta(tinta(G, "#d5dce2", "#dfe0de", "#c9d2d4", 0.8, senzaSole), 0.7);
const VIOLA = tinta(S, "#a58cc0", "#dba4b0", "#9583ac", 0.8);
/** La festa: il quadro più acceso del film. */
const FESTA = tinta(G, "#fff0cc", "#ffe9bc", "#ffe2ac", 0.6);
const MEZZOGIORNO = tinta(G, "#f2faff", "#ffffff", "#fffaf0", 0.4);
const BIANCA = smorta(tinta(LUCE_GELO, "#d6dee6", "#edf0f1", "#d2dbe0", 0.7), 0.75);
const GELO_CALA = tinta(LUCE_GELO, "#b9c6de", "#d7d6e4", "#b2bfd6", 0.8);
/** La breccia: più buio delle torce del mercato, e il fuoco che stacca. */
const FUOCO = tinta(LUCE_TORCE, "#4e5c8c", "#a58c94", "#84728a", 0.64);
/** Notte fonda sull'argine: il fuoco resta, il resto quasi sparisce. */
const FONDO = tinta(LUCE_TORCE, "#46547e", "#8c7f96", "#6c6484", 0.72);
const LONTANO = tinta(N, "#7f98c2", "#a9bcdc", "#8ba0c6", 0.6);
const ESTATE = tinta(G, "#f2ffe6", "#fff6cc", "#eaf2c4", 0.65);
const NUVOLA = smorta(tinta(F, "#c2cbd0", "#dfe2de", "#c0c9c6", 0.75, { alone: { ...F.alone, forza: 0 } }), 0.8);
/** Il litigio: sole a picco, il colore mangiato dalla luce. */
const DURA = smorta(tinta(G, "#ece9de", "#f7f3e4", "#dfdac8", 0.7, { ombra: "#d3cbd6", raggi: 0, polline: 0.2 }), 0.7);
const MIELE = tinta(T, "#f2cf9e", "#ffcf86", "#e2b274", 0.8);
/** Primavera: verde nuovo e cielo largo. */
const PRIMAVERA = tinta(G, "#e6f8ff", "#f8ffe2", "#e4f6cc", 0.6);
const POLVERE = tinta(G, "#fff0dc", "#ffe4c0", "#eed2ae", 0.75);
/** «Quello è partito»: la stessa riva, senza il caldo. */
const PARTITO = smorta(tinta(G, "#d4d8d6", "#dcdacb", "#c4c6b4", 0.85, senzaSole), 0.65);
const BRACI = tinta(LUCE_TORCE, "#56608c", "#b88f8c", "#8f7080", 0.68);
/** La città tagliata dritta: lilla e cenere. */
const CENERE = smorta(tinta(LUCE_GELO, "#c6c4d6", "#d8d5de", "#bab8c8", 0.8, { alone: { ...LUCE_GELO.alone, forza: 0.05 } }), 0.7);
const LAMPADA = tinta(T, "#a99ab4", "#dcb494", "#a58a90", 0.85, { ...senzaSole, alone: { ...T.alone, forza: 0.16 } });
const GELO_NOTTE = tinta(N, "#4c6a88", "#7ea2ac", "#587c8c", 0.75);
const RIVELATA = tinta(L, "#d4d8ee", "#f6e6cc", "#d4cfd2", 0.7);
/** Sole basso d'inverno, limone: la corte. */
const LIMONE = tinta(T, "#eee8b4", "#fff0a4", "#d8cf94", 0.75, { ombra: "#cfc6e2", polline: 0 });
const PRIMA_LUCE = tinta(F, "#6d84aa", "#a2b2c8", "#73859e", 0.8);
const TANA = tinta(F, "#75708c", "#9c96a4", "#706a80", 0.85, { alone: { ...F.alone, forza: 0 }, filo: { colore: "#e6e0b4", forza: 0.7 } });
const APERTA = tinta(T, "#ffe6bc", "#ffe3a0", "#f4d69a", 0.6);
const INVERNO_ROSSO = tinta(S, "#b9708a", "#ef8060", "#a86a74", 0.8);
/** Neve e cielo: azzurro netto, vuoto. */
const NEVE = tinta(L, "#c4e0fa", "#ecf5fc", "#c8def2", 0.75, { ombra: "#bccdf0" });
const NEVE_SOLE = tinta(T, "#c8d4f2", "#ffdcb0", "#d3c6e0", 0.72, { ombra: "#c3c0e8", polline: 0 });
const ULTIMO_SOLE = tinta(S, "#b8acd8", "#ffbe92", "#c0a0c4", 0.7);
const PIANA_GRIGIA = smorta(tinta(F, "#b4bab8", "#d0cfc4", "#adb0a4", 0.8, { alone: { ...F.alone, forza: 0.08 } }), 0.7);
const FIUME = tinta(S, "#b98cb0", "#f0ad92", "#8f8ba8", 0.78);

type Riga = [da: string, a: string, nome: string, palette: [string, string, string], accento: string, contrasto: Blocco["contrasto"], passo: Passo, luogo: string, fondale: NomeLuce, luce: Luce, verso?: Luce];

const MAPPA: Record<string, Riga[]> = {
  // verde e oro, poi il blu della tempesta, poi pulito
  ep01: [
    ["s01", "s05", "la collina", ["#a9b86a", "#cfe0e6", "#d08a3e"], "Zara che corre", 3, "piano", "soglia", "giorno", PRATO],
    ["s06", "s07", "il freddo e la pietra", ["#9fb0c8", "#7f8f86", "#d9b38a"], "la pietra tiepida", 2, "largo", "soglia", "albaFredda", F, PRATO],
    ["s08", "s13", "il masso grigio", ["#b7b978", "#8a8378", "#d08a3e"], "Zara, piccola", 3, "piano", "soglia_aperto", "giorno", PRATO, ORO],
    ["s14", "s15b", "i giorni insieme", ["#c2b765", "#8fae8c", "#d08a3e"], "Zara", 3, "largo", "soglia", "giorno", PRATO, ORO],
    ["s15c", "s15c", "una sera quasi glielo disse", ["#c98a86", "#6f6a86", "#ffcf86"], "l'ultimo sole sul bordo", 3, "largo", "soglia", "tramonto", S],
    ["s16", "s17", "il cielo cambia", ["#8d9488", "#5c6a86", "#d08a3e"], "Zara che guida", 4, "stretto", "soglia_alto", "giorno", SPENTA, LUCI.notteTempesta],
    ["s18", "s19", "la tempesta", ["#33415f", "#5b6b8c", "#d08a3e"], "Zara nell'ombra", 5, "stretto", "soglia_conca", "notteTempesta", LUCI.notteTempesta],
    ["s20", "s22", "dopo la pioggia", ["#cfd9d6", "#a9c08e", "#fff0d6"], "la luce nei segni pieni d'acqua", 2, "largo", "soglia", "albaLavata", L, PRATO],
    ["s23", "s24", "vengo anch'io", ["#b5bd78", "#c8dbe2", "#d08a3e"], "Zara", 3, "piano", "soglia", "giorno", PRATO, ORO],
    ["s25", "s26", "si parte, cantando", ["#e0a070", "#8a7a96", "#fff0c0"], "il sole basso", 4, "largo", "soglia_aperto", "tramonto", S],
  ],
  // argento: il regno meno colorato, e il caldo che arriva col nodo
  ep02: [
    ["s01", "s04", "il lago grigio e oro", ["#c4cccb", "#93a59c", "#e6c178"], "la striscia d'oro sull'acqua", 2, "largo", "vespro", "albaLavata", ARGENTO],
    ["s05", "s07", "la tana degli Ospiti", ["#4a5f94", "#3a4668", "#d08a3e"], "Zara raggomitolata", 3, "largo", "vespro_tana", "notteLuna", N],
    ["s08", "s12", "si attraversa", ["#c6d6d6", "#a08f78", "#d08a3e"], "Zara tra musi grigi", 3, "piano", "vespro_molo", "albaLavata", PERLA, ARGENTO],
    ["s13", "s15", "il pesce sbagliato", ["#bcd3da", "#a9b48e", "#2f8fc0"], "il martin pescatore", 3, "piano", "vespro_largo", "giorno", G],
    ["s16", "s20", "il silenzio in mezzo al lago", ["#bcc6ca", "#8d999c", "#b98a56"], "la corda sul legno", 1, "largo", "vespro_specchio", "albaFredda", SILENZIO],
    ["s21", "s23", "il vostro tiene", ["#d9c9a0", "#93a8a4", "#b98a56"], "i due nodi", 3, "piano", "vespro_largo", "tardoPomeriggio", ARGENTO, ORO],
    ["s24", "s28", "voci senza faccia", ["#d99f8a", "#7f86a4", "#ffd9a0"], "le luci lontane", 3, "largo", "vespro_approdo", "tramonto", ORO, SERA_ROSA],
  ],
  // perla e turchese, tutto a posto; poi una notte blu lunga, dove ci si spettina
  ep03: [
    ["s01", "s06", "Rivalba, in ordine", ["#e2e6dc", "#8fc0bf", "#d08a3e"], "Zara, fuori posto", 3, "piano", "rivalba", "albaLavata", PERLA, tinta(G, "#e2f2f4", "#fdf9e8", "#d9ebe4", 0.5)],
    ["s07", "s10", "ancora pioggia", ["#dfe0c8", "#9dbcb4", "#d08a3e"], "Zara che scivola", 4, "stretto", "rivalba_alto", "giorno", tinta(G, "#eaf4ee", "#fff6da", "#e0ead2", 0.55), ORO],
    ["s11", "s12", "la sera, sul molo", ["#dba0a4", "#8e84a6", "#ffcf86"], "il riflesso", 2, "largo", "rivalba_molo", "tramonto", SERA_ROSA],
    ["s13", "s14", "il posto già pronto", ["#dfe8e6", "#a3c4c4", "#d08a3e"], "Zara un gradino sotto", 3, "piano", "rivalba", "albaLavata", PERLA],
    ["s15", "s18", "la luna, vera due volte", ["#40568c", "#6f86b4", "#eef2ff"], "la luna nelle conche", 4, "largo", "coppelle", "notteLuna", N],
    ["s19", "s23", "sedute male", ["#5a6ea0", "#8a92b4", "#d08a3e"], "Zara, vicina a lei", 3, "piano", "coppelle", "notteLuna", N, LONTANO],
    ["s24", "s25", "certi specchi", ["#a7b4cc", "#c3c4c6", "#ffd9c0"], "il primo chiaro", 2, "largo", "rivalba_sentiero", "albaFredda", F],
    ["s26", "s28", "due riflessi", ["#d6e6e6", "#c9cfae", "#d08a3e"], "Zara, più ferma", 3, "largo", "rivalba_molo", "albaLavata", F, PERLA],
  ],
  // verde scuro e pioggia: la notte più pesante dei Laghi, poi l'oro
  ep04: [
    ["s01", "s02", "la sera del rito", ["#c99072", "#6c6a7c", "#ffcf86"], "l'ultima riga di sole", 3, "largo", "coppelle", "tramonto", S],
    ["s03", "s09", "la piena", ["#38525a", "#5c7c78", "#d08a3e"], "Zara sul bordo", 4, "stretto", "rive_basse", "notteTempesta", PIENA],
    ["s10", "s16", "tiene", ["#33485a", "#6a7674", "#efe3cd"], "la schiuma sul fianco di Rocco", 5, "stretto", "rive_basse", "notteTempesta", PIENA, PIENA_ALTA],
    ["s17", "s18", "le rane tacciono", ["#2c4056", "#43566c", "#7da05a"], "gli occhi di Zara", 1, "largo", "rive_basse", "notteTempesta", PIENA_ALTA],
    ["s19", "s21", "un passo di lato", ["#3b5668", "#6f8a8c", "#d08a3e"], "Zara che va in testa", 4, "piano", "rive_basse", "notteTempesta", PIENA],
    ["s22", "s23", "la piena stanca", ["#b3babc", "#8c9690", "#8a8378"], "Rocco, l'unica cosa ferma", 1, "largo", "rive_basse", "albaFredda", GRIGIA],
    ["s24", "s27", "alla luce nuova", ["#d3d8cc", "#a4b496", "#e2a04a"], "il posto vuoto nella custodia", 2, "piano", "coppelle", "albaLavata", GRIGIA, L],
    ["s28", "s33", "il primo nodo", ["#e4cf98", "#a2b284", "#b98a56"], "la corda", 3, "largo", "coppelle", "tardoPomeriggio", ORO],
  ],
  // pietra calda e acqua turchese; il caldo si spegne quando il molo si siede, e torna un poco alla volta
  ep05: [
    ["s01", "s06", "pietra e ruggito", ["#d9bd94", "#7fb3b4", "#c25a3c"], "i nodi alle porte", 4, "piano", "forterocca", "giorno", PIETRA],
    ["s07", "s08", "chi non dà niente", ["#cfae7e", "#8a6f5a", "#2b2d3a"], "la gazza sul tetto", 4, "stretto", "forterocca_mercato", "giorno", PIETRA],
    ["s09", "s11", "voler dare", ["#d9c49c", "#86b8b8", "#8a8378"], "la nocca di Rocco", 3, "piano", "conca_molo", "giorno", PIETRA],
    ["s12", "s14", "il molo si siede", ["#c3cccb", "#9aa7a6", "#8a8378"], "Rocco, troppo grande", 2, "stretto", "conca_molo_rotto", "giorno", PIETRA, SPENTA],
    ["s15", "s18", "alla distanza giusta", ["#c08a78", "#7d6a78", "#ffc890"], "il sole basso tra i pali", 3, "largo", "conca_molo_rotto", "tramonto", SPENTA, RUGGINE],
    ["s19", "s20", "solo fermo", ["#d3d2c0", "#a5b5b0", "#8a8378"], "Rocco che non si muove", 2, "largo", "conca_molo_rotto", "albaLavata", L],
    ["s21", "s23", "vediamo per cosa", ["#e2c288", "#7fb0ae", "#c25a3c"], "la Leonessa", 4, "piano", "conca_molo_nuovo", "tardoPomeriggio", PIETRA, ORO],
    ["s24", "s25", "un sasso sull'acqua", ["#9a88b4", "#c79aa4", "#ffd2a0"], "i cerchi sull'acqua", 2, "largo", "conca_ferma", "tramonto", VIOLA],
    ["s26", "s27", "la luna sul ruggito", ["#46598c", "#6a7ea8", "#eef2ff"], "la schiuma sotto la luna", 3, "largo", "conca_molo_nuovo", "notteLuna", N],
  ],
  // l'unico episodio tutto acceso: tanti colori piccoli su un fondo chiaro
  ep06: [
    ["s01", "s03", "il mercato dell'Orlo", ["#f0dcae", "#a9d0e2", "#3f9a78"], "il lampo verde nella sacca", 3, "largo", "orlo", "tardoPomeriggio", ORO, FESTA],
    ["s04", "s07", "tre sacche", ["#eed6a0", "#c9744a", "#3f9a78"], "la sacca giusta", 4, "stretto", "orlo_mercato", "giorno", FESTA],
    ["s08", "s08", "ogni rumore torna", ["#bcdcec", "#e8e0cc", "#d08a3e"], "Zara sul ciglio", 2, "largo", "orlo_ciglio", "giorno", tinta(G, "#cfeaff", "#e4f4ff", "#dbe8ea", 0.75)],
    ["s09", "s14", "trovata!", ["#f2dca6", "#b9553c", "#7ac0c8"], "lo scoiattolo, poi il cielo", 5, "stretto", "orlo_mercato", "giorno", FESTA, MEZZOGIORNO],
    ["s15", "s17", "il silenzio dei mercati", ["#ecebe0", "#b5b0a4", "#3f9a78"], "la scaglia: un colore solo", 2, "largo", "orlo_mercato", "giorno", DURA],
    ["s18", "s19", "merce vera", ["#eed0a0", "#a3684a", "#2b2d3a"], "la gazza che scappa", 4, "stretto", "orlo_mercato", "giorno", FESTA],
    ["s20", "s22", "certe gioie", ["#f8ecc6", "#9fcfe0", "#d8603c"], "lo scoiattolo festeggiato", 4, "piano", "orlo", "giorno", MEZZOGIORNO, APERTA],
    ["s23", "s25", "l'alba rosa", ["#e8b8bc", "#a99cc4", "#fff0d8"], "il Mare di Dentro", 2, "largo", "orlo_ciglio", "tramonto", LUCE_ALBA_ROSA],
  ],
  // bianco quasi senza colore, poi la notte col fuoco: il contrasto più forte del film
  ep07: [
    ["s01", "s04", "una schiena che dorme", ["#e3e8ea", "#aab4ba", "#5fa3b0"], "il filo d'acqua che canta", 1, "largo", "argine", "albaLavata", BIANCA],
    ["s05", "s09", "ogni parola al suo posto", ["#dbe1e4", "#9c9a94", "#d08a3e"], "Zara", 2, "piano", "argine_via", "albaLavata", BIANCA, LUCE_GELO],
    ["s10", "s12", "serve storta", ["#c6cfde", "#94949e", "#d08a3e"], "la zampa di Zara sul vuoto", 3, "piano", "argine_chiave", "albaLavata", LUCE_GELO, GELO_CALA],
    ["s13", "s13", "non si guardò", ["#8d86ae", "#5f6488", "#ffb870"], "i fuochi lontani", 2, "largo", "conca_gelata", "tramonto", VIOLA],
    ["s14", "s17", "arrivò prima", ["#3f4b74", "#7a6c84", "#ffae3e"], "le torce", 5, "stretto", "argine", "notteLuna", LUCE_TORCE, FUOCO],
    ["s18", "s20", "morse la pietra", ["#4a5074", "#94767c", "#ffae3e"], "il fuoco sul corno", 5, "stretto", "argine", "notteLuna", FUOCO],
    ["s21", "s22", "un dito", ["#2f3858", "#4c4c6a", "#e8a060"], "l'orlo acceso del corno", 4, "largo", "argine", "notteLuna", FONDO],
    ["s23", "s23", "una tigre bianca", ["#b4c6e4", "#7d92bc", "#f6f8ff"], "la tigre bianca", 1, "largo", "neve_antica", "notteLuna", LONTANO],
    ["s24", "s24", "il basto", ["#46507a", "#8a7686", "#ffae3e"], "una torcia sola", 4, "piano", "argine", "notteLuna", FONDO, LUCE_TORCE],
    ["s25", "s27", "l'argine intero", ["#cbd3e2", "#c9b6b4", "#ffe0c0"], "il primo sole", 2, "largo", "argine", "albaLavata", F, L],
    ["s28", "s30", "il dente del forestiero", ["#eef1f0", "#b5bcbe", "#8a8378"], "Rocco, in piena luce", 3, "largo", "argine_dente", "albaLavata", LUCE_GELO, tinta(L, "#e4eef8", "#fff2da", "#e2e8ea", 0.5)],
  ],
  // estate in alto: verde, poi pietra; il litigio è l'unica luce che non fa bene
  ep08: [
    ["s01", "s02", "la fascia", ["#cfd79c", "#c7a67c", "#7a4a30"], "la fascia di cuoio", 3, "piano", "forterocca_porta", "giorno", L, ESTATE],
    ["s03", "s05", "mancava un suono", ["#d8cda0", "#8fae8a", "#7a5a3c"], "il falco", 4, "piano", "forterocca_pozzo", "giorno", ESTATE, MEZZOGIORNO],
    ["s06", "s07", "si sale", ["#a9bd7c", "#b7c4c6", "#d08a3e"], "Zara tra le pietre", 3, "largo", "salita_pietre", "giorno", ESTATE, NUVOLA],
    ["s08", "s09", "il ponte", ["#c4ccc8", "#8f948c", "#8a8378"], "la schiena di Rocco", 3, "stretto", "canalone", "giorno", NUVOLA, G],
    ["s10", "s11", "i fuochi alti", ["#4d5684", "#8c6e80", "#ffae3e"], "il fuoco sui musi", 4, "largo", "fuochi_alti", "notteLuna", LUCE_TORCE, BRACI],
    ["s12", "s14", "le Pietre Incise", ["#dfe2c8", "#a9c4d2", "#c9a27a"], "la lastra tiepida", 3, "largo", "pietre_incise", "giorno", tinta(G, "#e8f4ff", "#fffbea", "#eef0d4", 0.5)],
    ["s15", "s17", "a un litigio di distanza", ["#ebe6d6", "#b4aea2", "#2b2a30"], "le due ombre, staccate", 5, "stretto", "pietre_incise", "giorno", DURA],
    ["s18", "s21", "questa costa la fascia", ["#e0d2b0", "#a59c8c", "#7a4a30"], "la fascia", 3, "largo", "pietre_incise_lastra", "giorno", DURA, ORO],
    ["s22", "s24", "il secondo nodo", ["#efc47c", "#a98a6a", "#b98a56"], "la corda", 4, "piano", "pietre_incise_lastra", "tardoPomeriggio", MIELE],
    ["s25", "s26", "il doppio passo", ["#a184ac", "#c88e8c", "#ffd08a"], "la porta accesa", 3, "largo", "forterocca_porta", "tramonto", VIOLA, S],
    ["s27", "s29", "uguali di mano", ["#d9a878", "#8a7a92", "#fff0c0"], "l'ultima luce nei segni", 3, "largo", "pietre_incise", "tramonto", MIELE, S],
  ],
  // verde nuovo e cielo enorme; quando il bufalo passa oltre, il verde si spegne
  ep09: [
    ["s01", "s03", "l'Aperto", ["#aecb7e", "#c4e2f0", "#8a8378"], "Rocco, piccolo", 2, "largo", "aperto", "giorno", PRIMAVERA],
    ["s04", "s06", "il Mercante", ["#e4c79a", "#9dbb76", "#c0503a"], "le stoffe dei carichi", 4, "piano", "aperto_crocevia", "giorno", PRIMAVERA, POLVERE],
    ["s07", "s07", "quello è partito", ["#a57c94", "#5e5a7c", "#ffae3e"], "il fuoco, lontano da Rocco", 3, "largo", "aperto_campo", "tramonto", VIOLA],
    ["s08", "s09", "il cerchietto storto", ["#cfe0b0", "#c2c0b0", "#8a8378"], "il segno piccolo", 2, "largo", "abbeveratoio", "giorno", PRIMAVERA],
    ["s10", "s12", "il conto", ["#e2caa4", "#a89878", "#3f5a3c"], "la biscia tra le corna", 4, "stretto", "gran_guado", "giorno", POLVERE],
    ["s13", "s13", "l'acqua dei sette anni", ["#a8d0cc", "#cfd6a0", "#fff4cc"], "il sole sull'acqua", 3, "largo", "gran_guado", "giorno", POLVERE, tinta(G, "#dff6f6", "#fbffe6", "#d2efe6", 0.65)],
    ["s14", "s15", "passò oltre", ["#c6c8ba", "#9a9c92", "#4a3c34"], "il bufalo scuro", 2, "largo", "gran_guado", "albaFredda", PARTITO],
    ["s16", "s17", "nomi al passato", ["#3f466c", "#7e6276", "#ff9a48"], "il fuoco in mezzo ai due", 4, "largo", "aperto_campo", "notteLuna", LUCE_TORCE],
    ["s18", "s19", "con qualcosa", ["#465884", "#6c5f7e", "#d86a3c"], "le braci", 3, "piano", "aperto_campo", "notteLuna", N, BRACI],
    ["s20", "s21", "senza conto sopra", ["#d8e2c4", "#b4d2da", "#ffe6b8"], "la prima luce sui tagli", 3, "largo", "guado_piccolo", "albaLavata", F, tinta(L, "#dcecf4", "#fff6d6", "#dcebc8", 0.6)],
  ],
  // il colore se n'è andato dalla città: cenere e lilla. Il caldo sta solo dove è tiepido
  ep10: [
    ["s01", "s03", "un brusio dritto", ["#c9c7d2", "#a3a2ae", "#d08a3e"], "Zara", 1, "largo", "anguicorte", "albaLavata", CENERE],
    ["s04", "s06", "appoggia", ["#8e8096", "#b2907c", "#f0c890"], "l'occhio di Zolla", 2, "largo", "anguicorte_mercato", "tardoPomeriggio", LAMPADA],
    ["s07", "s07", "le soglie", ["#d9d6dc", "#a8a4b2", "#b8463c"], "la soglia del palazzo", 3, "piano", "anguicorte_vie", "albaLavata", CENERE, LUCE_GELO],
    ["s08", "s08", "mezza spirale", ["#8e8096", "#b2907c", "#f0c890"], "la zampa sul segno", 2, "largo", "anguicorte_mercato", "tardoPomeriggio", LAMPADA],
    ["s09", "s10", "somigliare", ["#bfc0c6", "#8f9098", "#d08a3e"], "Zara, che si vede troppo", 4, "stretto", "anguicorte_vie", "albaLavata", tinta(LUCE_GELO, "#c2cad2", "#dadcdc", "#b6bec4", 0.8)],
    ["s11", "s11", "la schiena si ricorda", ["#8e8096", "#b2907c", "#f0c890"], "il lume di lato", 2, "largo", "anguicorte_mercato", "tardoPomeriggio", LAMPADA],
    ["s12", "s13", "piove all'insù", ["#dcd6d4", "#aeb2cc", "#e2b070"], "i segni che spuntano", 3, "piano", "anguicorte_vie", "albaLavata", CENERE, RIVELATA],
    ["s14", "s15", "quanto un corno", ["#5e7f92", "#7d7390", "#ffc088"], "il tiepido sulla punta del corno", 3, "largo", "anguicorte_crepa", "notteLuna", LAMPADA, GELO_NOTTE],
    ["s16", "s17", "in tre", ["#4c6c86", "#7fa0a8", "#d9a878"], "la pietra scoperta sotto le zampe", 2, "largo", "anguicorte_cerchio", "notteLuna", GELO_NOTTE],
    ["s18", "s19", "a testa in giù", ["#c8c4dc", "#d8c2b8", "#b98a56"], "il nodo che tiene il posto", 3, "piano", "anguicorte_lastra", "albaLavata", F, RIVELATA],
    ["s20", "s21", "il tiepido rispose", ["#efdcb8", "#b4b6c8", "#ffc088"], "il sole sull'ultima pietra", 3, "largo", "anguicorte", "tardoPomeriggio", RIVELATA, ORO],
  ],
  // stessa città, altra luce: limone e ombre lunghe, tagliate col righello. Si stringe fino allo stilo
  ep11: [
    ["s01", "s02", "un imbuto", ["#7486a4", "#4e5a74", "#e8e0a0"], "la riga di luce sotto il telo", 3, "stretto", "anguicorte_carichi", "albaFredda", PRIMA_LUCE],
    ["s03", "s05", "il mulo grigio", ["#e8dc9c", "#8c86a4", "#8a3c34"], "le insegne della corte", 4, "piano", "anguicorte_mercato_grande", "tardoPomeriggio", LIMONE],
    ["s06", "s06", "la scaglia di cera", ["#6e6880", "#504a62", "#e8d890"], "la cera", 2, "largo", "anguicorte_ombra", "albaFredda", TANA],
    ["s07", "s09", "non c'era una terza", ["#ece0a0", "#86809c", "#2c2a34"], "il mastino", 5, "stretto", "anguicorte_mercato_grande", "tardoPomeriggio", LIMONE],
    ["s10", "s12", "a mezz'aria", ["#e6d898", "#7a7490", "#d08a3e"], "Zara sulla riga di luce", 5, "largo", "anguicorte_varco", "tardoPomeriggio", LIMONE],
    ["s13", "s15", "già contati", ["#f0e2ae", "#948a94", "#8a3c34"], "la polvere del litigio", 4, "stretto", "anguicorte_varco", "tardoPomeriggio", LIMONE, APERTA],
    ["s16", "s18", "il basto lo portiamo noi", ["#f2d69a", "#a9bccb", "#8a8378"], "il basto su Rocco", 3, "largo", "anguicorte_lontana", "tardoPomeriggio", APERTA],
    ["s19", "s19", "l'ultimo inchino", ["#c86e64", "#6a5670", "#ffd08a"], "il mulo contro il sole", 4, "largo", "anguicorte", "tramonto", INVERNO_ROSSO],
    ["s20", "s20", "la lista", ["#5a5470", "#403a54", "#e8d890"], "una scaglia in più", 2, "largo", "anguicorte_ombra", "albaFredda", TANA],
  ],
  // quasi due colori soli, neve e cielo; poi il sole basso, il grigio, il fiume
  ep12: [
    ["s01", "s04", "il taglio", ["#e2edf6", "#8fb4da", "#3a322e"], "il Mastino", 4, "largo", "valico", "albaLavata", NEVE],
    ["s05", "s08", "una", ["#dfeaf6", "#a9c0de", "#8a8378"], "Rocco nel cerchio", 4, "piano", "valico", "albaLavata", NEVE],
    ["s09", "s11", "due", ["#f0d8c0", "#a3aede", "#d08a3e"], "Zara, ferma fuori dal cerchio", 5, "stretto", "valico", "tardoPomeriggio", NEVE, NEVE_SOLE],
    ["s12", "s14", "tre", ["#f4d2aa", "#a39cd0", "#fff4d8"], "il corno intero", 5, "largo", "valico", "tardoPomeriggio", NEVE_SOLE],
    ["s15", "s17", "il campo è vostro", ["#eebc9c", "#a694c4", "#fff0d0"], "le orme piene di sole", 3, "largo", "valico_alto", "tramonto", NEVE_SOLE, ULTIMO_SOLE],
    ["s18", "s19", "il passo sul suo passo", ["#c6c6ba", "#9a9c90", "#d08a3e"], "Zara contro il fianco di Rocco", 1, "largo", "piana", "albaFredda", PIANA_GRIGIA],
    ["s20", "s21", "il Gran Fiume", ["#d6a29a", "#8a86a6", "#ffd9a8"], "la striscia di sole sull'acqua", 3, "largo", "gran_fiume", "tramonto", FIUME],
    ["s22", "s23", "il fiume lo raccontava", ["#4a5f94", "#33446e", "#dce6ff"], "la luna sull'acqua", 2, "largo", "gran_fiume", "notteLuna", N],
  ],
};

export const BLOCCHI: readonly Blocco[] = Object.entries(MAPPA).flatMap(([ep, righe]) =>
  righe.map(([da, a, nome, palette, accento, contrasto, passo, luogo, fondale, luce, verso]) => ({ ep, da, a, nome, palette, accento, contrasto, passo, luogo, fondale, luce, ...(verso ? { verso } : {}) })),
);

/** Il posto di una scena nell'episodio: s15 → 15, s15c → 15,3. */
export function posto(scena: string): number {
  const m = /^s(\d+)([a-i]?)$/.exec(scena);
  if (!m) throw new Error(`«${scena}» non è il nome di una scena`);
  return Number(m[1]) + (m[2] ? (m[2].charCodeAt(0) - 96) / 10 : 0);
}
/** Dove finisce una scena scritta come estremo di un blocco: «s15» comprende s15a, s15b…; «s15b» no. */
const fino = (scena: string) => posto(scena) + (/[a-i]$/.test(scena) ? 0.1 : 1);

export function bloccoDi(ep: string, scena: string): Blocco {
  const p = posto(scena);
  const b = BLOCCHI.find((x) => x.ep === ep && p >= posto(x.da) && p < fino(x.a) - 1e-6);
  if (!b) throw new Error(`${ep} ${scena}: non è nella mappa dei colori`);
  return b;
}

export const fondaleFilm = (ep: string, scena: string): NomeLuce => bloccoDi(ep, scena).fondale;

/** La luce del film in questa scena; `u` (0…1) è quanto ne è passato. */
export function luceFilm(ep: string, scena: string, u = 0): Luce {
  const b = bloccoDi(ep, scena);
  if (!b.verso) return b.luce;
  const da = posto(b.da);
  const ultima = Math.floor(posto(b.a));
  // una scena divisa (s15a, s15b…) conta per una: la luce si muove di poco tra l'una e l'altra
  const quante = ultima - Math.floor(da) + 1;
  const k = (Math.floor(posto(scena)) - Math.floor(da) + Math.min(1, Math.max(0, u))) / quante;
  return mescolaLuce(b.luce, b.verso, k);
}
