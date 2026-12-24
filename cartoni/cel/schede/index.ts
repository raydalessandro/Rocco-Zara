// cartoni/cel/schede/index.ts — la scheda di ogni personaggio: le pose in cui si guarda prima che entri in scena.
//
// Ogni cartella di cast/ ha qui la sua riga, o i test sono rossi (docs/CEL.md, «Come si costruisce un personaggio»).
// La pagina che le mostra è prova.ts: ogni posa da otto lati, due pose per foglio.
import type { PosaBase } from "../motore/contratti";

export interface Scheda {
  /** quanto è alto e quanto è lungo di profilo, a grandezza sua: serve solo a impaginarlo */
  alto: number;
  lungo: number;
  /** le pose che le scene usano davvero: fermo, passo, seduto, e i gesti suoi */
  pose: Readonly<Record<string, PosaBase & Record<string, unknown>>>;
}
/** Le pose comuni alla sua famiglia, più i gesti che sono solo suoi. */
const con = (s: Scheda, pose: Scheda["pose"]): Scheda => ({ ...s, pose: { ...s.pose, ...pose } });
/** Due momenti del passo: una zampa avanti, una in volo. */
const passo = (altro: Record<string, unknown> = {}) => ({ passo: { passo: 0.8, ...altro }, "passo, dopo": { passo: 3.4, ...altro } });

const zoccoli = (alto: number, lungo: number, altro: Record<string, unknown> = {}): Scheda => ({
  alto, lungo, pose: { fermo: altro, "muso a terra": { collo: -0.8, ...altro }, ...passo(altro), accucciato: { accucciato: 1, ...altro }, "in salita": { china: -0.25, ...altro } },
});
const tozzo = (alto: number, lungo: number, altro: Record<string, unknown> = {}): Scheda => ({
  alto, lungo, pose: { ritto: { ritta: 1, ...altro }, "a quattro zampe": { ritta: 0, ...altro }, ...passo({ ritta: 0, ...altro }) },
});
const felino = (alto: number, lungo: number, altro: Record<string, unknown> = {}): Scheda => ({
  alto, lungo, pose: { seduto: altro, "in piedi": { inPiedi: 1, ...altro }, ...passo({ inPiedi: 1, ...altro }), corsa: { inPiedi: 1, corsa: 1, passo: 2, ...altro }, acquattato: { acquattata: 1, ...altro }, dorme: { dorme: 1, ...altro }, "si sporge": { sporge: 1, ...altro } },
});
const lontra = (altro: Record<string, unknown> = {}): Scheda => ({
  alto: 460, lungo: 460, pose: { ritta: altro, "una zampa su": { mani: [[-15, -112, 50], [40, -190, 40]], ...altro }, "a quattro zampe": { ritta: 0, ...altro }, "si china": { china: 0.5, ...altro }, ...passo({ ritta: 0, ...altro }) },
});
const uccello = (alto: number, lungo: number): Scheda => ({
  alto, lungo, pose: { posato: {}, "ali aperte": { ali: 1, colpo: 0.6 }, volo: { busto: 1, ali: 1, colpo: 0.4, raccolte: 1 }, "volo, ali giù": { busto: 1, ali: 1, colpo: -0.7, raccolte: 1 } },
});
const serpe = (alto: number, lungo: number): Scheda => ({ alto, lungo, pose: { fermo: {}, striscia: { striscia: 1, onda: 2 } } });

export const SCHEDE: Readonly<Record<string, Scheda>> = {
  rocco: { alto: 720, lungo: 760, pose: { fermo: {}, ...passo(), seduto: { siede: 1 }, "in ginocchio": { ginocchio: 1 }, sdraiato: { sdraiato: 1 }, "zampa sul muro": { zampaAlta: 2.7, avanti: 130, nocca: 1 }, "zampa sul gradino": { gradino: 150, avanti: 110 }, "zampa tesa": { tesa: 1 }, "sulla nocca": { nocca: 1, avanti: 40, zampaAlta: 0.62 } } },
  zara: felino(440, 480),
  lince: con(felino(480, 460), { "con la cesta": { inPiedi: 1, porta: "cesta", passo: 0.8 }, piccola: { piccola: 1, inPiedi: 1 } }),
  cervara: con(felino(480, 460), { "zampa al ciuffo": { zampaAlCiuffo: 1 }, "sta male": { male: 1 } }),
  leonessa: con(felino(680, 660), { "posa la zampa": { zampaA: [-20, -150, 190] }, "tende la zampa": { inPiedi: 1, zampaA: [-20, -110, 210] } }),
  toraki: felino(660, 640),
  brenta: con(lontra(), { "mani in alto": { mani: [[-34, -148, 40], [34, -148, 40]] }, "lega la rete": { rete: 1, mani: [[-8, -150, 62], [16, -92, 60]] } }),
  lontra: con(lontra({ seme: 3 }), { nuota: { nuota: 1, ritta: 0 } }),
  marmotta: { alto: 300, lungo: 300, pose: { ritta: { ritta: 1 }, "a quattro zampe": { ritta: 0 }, fischio: { ritta: 1, fischio: 1 } } },
  custode: { alto: 340, lungo: 560, pose: { seduto: {}, "in piedi": { seduto: 0, collo: 0.2 }, "collo su": { collo: 1 }, ...passo({ collo: 0.35 }), "di Rivalba": { rivalba: true } } },
  orso: con(tozzo(800, 760), { "con la fascia": { ritta: 0, fascia: 1 }, "ritto, con la fascia": { ritta: 1, fascia: 1 } }),
  tasso: con(tozzo(400, 460), { "mani giunte": { ritta: 1, mani: [[-9, -104, 56], [9, -100, 58]] } }),
  capocava: tozzo(440, 460),
  riccio: con(tozzo(270, 280), { "con la corda": { ritta: 0, corda: 1 } }),
  sorcio: tozzo(270, 300),
  fagotto: tozzo(310, 320),
  mastino: tozzo(760, 860),
  camoscio: { alto: 560, lungo: 700, pose: { fermo: {}, "in salita": { china: -0.25 }, balzo: { balzo: 1 }, "balzo, raccolto": { balzo: 1, raccolto: 1 } } },
  stambecco: zoccoli(620, 600),
  montanaro: con(zoccoli(680, 660), { "conta gli anelli": { conta: 3, zoccoloSu: 1 } }),
  giurato: con(zoccoli(560, 560), { "giovane, spinge": { giovane: 1, spinge: 1, polsi: 0 }, "coi polsi legati": { polsi: 5 } }),
  mulo: con(zoccoli(760, 860), { "basto carico": { basto: 2 }, "senza basto": { basto: 0 } }),
  bue: con(zoccoli(820, 960), { "senza giogo": { giogo: 0 }, "con la biscia": { biscia: 1 } }),
  bufalo: con(zoccoli(960, 1160), { cucciolo: { cucciolo: 1 } }),
  mercante: con(zoccoli(1560, 1100), { "senza carico": { carico: 0 } }),
  zolla: con(zoccoli(1300, 1500), { "proboscide tesa": { proboscide: [0, -60, 150], proboscideSu: 1 } }),
  ratto: { alto: 250, lungo: 260, pose: { fermo: {}, conta: { conta: 1 }, "si abbassa": { chiuso: 0.5 } } },
  rana: { alto: 110, lungo: 130, pose: { fermo: {}, canta: { gonfia: 1 }, "nell'acqua": { acqua: 1 } } },
  artiglio: con(uccello(480, 620), { stringe: { stringe: 1 } }),
  gracchio: con(uccello(230, 330), { "coda a ventaglio": { ventaglio: 0.6 } }),
  cecca: con(uccello(330, 420), { "si butta": { giu: 1 }, "coda a ventaglio": { ventaglio: 1, cresta: 1 } }),
  martin: con(uccello(210, 260), { tuffo: { tuffo: 1, busto: 1 } }),
  folaga: { alto: 220, lungo: 280, pose: { fermo: {}, ...passo(), chiama: { chiama: 1 } } },
  biscia: serpe(260, 460),
  bissa: serpe(420, 600),
  aspide: serpe(300, 500),
};

/** I otto lati: quasi di profilo, tre quarti, di fronte, tre quarti, profilo, di spalle a metà, di spalle. */
export const GIRI = [-1.35, -0.7, 0, 0.8, 1.57, 1.9, 2.4, 3.14] as const;
/** I fogli, in ordine: due pose per foglio. */
export const FOGLI: readonly { chi: string; pose: string[] }[] = Object.entries(SCHEDE).flatMap(([chi, s]) => {
  const p = Object.keys(s.pose);
  return Array.from({ length: Math.ceil(p.length / 2) }, (_, i) => ({ chi, pose: p.slice(i * 2, i * 2 + 2) }));
});
