// Il versante aperto: il mondo di Rocco. Erba corta e dorata fino in fondo all'aria,
// niente alberi, niente dove sparire. Si scende verso destra. Le due rocce tra cui Zara
// si tiene bassa (s05) stanno a sinistra, in alto: una dietro di lei e una davanti.

import type { Fotogramma, Luogo, NomeLuce, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { dipingiCielo, dipingiNuvole } from "../../attrezzi/mondo/cieli";
import { dipingiLontano, lontanoVivo } from "../soglia/comune/lontano";
import { type Masso, alPiede, stendiErba, masso, sottoI } from "../../attrezzi/mondo/natura";
import { type Verdi, colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { aria, cieloVivo } from "../../attrezzi/mondo/tempesta";

const W = 5200;
const H = 1900;
const OR = 900;
/** dove poggiano le zampe: dalla cima (sinistra) si scende verso l'Aperto (destra) */
const terra = (x: number) => 1130 + x * 0.075 + Math.sin(x * 0.0019 + 0.6) * 22;
const alto = (x: number) => terra(x) - 50 + Math.sin(x * 0.0047) * 8;

const VERDI: Verdi = { ombra: "#b8a24e", sole: "#deba5a", fondo: "#a68e42", secco: "#f3dc8c", punta: "#fff0b4" };
/** Dove si acquatta Zara, tra le due rocce. */
export const TRA_LE_ROCCE = { x: 900, y: terra(900) } as const;
const DIETRO: Masso[] = [
  { x: 640, y: terra(640) - 6, w: 250, h: 300, seme: 27, sagoma: [[-1, 0], [-0.95, 0.45], [-0.55, 0.86], [-0.05, 1], [0.42, 0.82], [0.72, 0.46], [1, 0]] },
  { x: 1190, y: terra(1190) - 14, w: 170, h: 170, seme: 28 },
  { x: 3500, y: terra(3500) - 16, w: 120, h: 78, seme: 31 },
  { x: 4420, y: terra(4420) - 20, w: 80, h: 50, seme: 34 },
];
const DAVANTI = { x: 1010, y: terra(1010) + 118, w: 270, h: 150, seme: 41 };
const prato = prateria(W, VERDI, {
  da: 0, a: W, alto, fondo: 1880, fitto: 13, h: [18, 58], seme: 83, libero: sottoI([...DIETRO, DAVANTI]),
  fiori: { quanti: 0.02, colori: ["#fffaf0", "#ffd24d"] },
});
const VISTA = { w: W, h: H, or: OR, riva: -700 };


const rocce = new Map<NomeLuce, HTMLCanvasElement>();
/** La roccia davanti a lei: sta sopra le figure, quindi non può stare nel fondale. */
function rocciaDavanti({ c }: Penna, f: Fotogramma): void {
  let k = rocce.get(f.fondale);
  if (!k) {
    k = tela(760, 330);
    const q = contesto(k);
    const m = { ...DAVANTI, x: 380, y: 270 };
    masso(q, f.fondale, m);
    alPiede(q, m, (_x, _y, v) => colorePrato(f.fondale, W, VERDI)(DAVANTI.x, DAVANTI.y, v), 40);
    rocce.set(f.fondale, k);
  }
  c.drawImage(k, DAVANTI.x - 380, DAVANTI.y - 270);
}

export const luogo: Luogo = {
  id: "soglia_aperto",
  misura: { w: W, h: H, cx: 2600, cy: 960, z0: 0.66, zMin: 0.6 },
  terra,
  suolo: { tipo: "erba" },
  strati: [
    { id: "cielo", p: 0.1, dipingi: (l) => dipingiCielo(l, { w: W, h: H, or: OR }) },
    { id: "nuvole", p: 0.16, deriva: 3.2, dipingi: (l, n) => dipingiNuvole(l, n + 1, { w: W, h: H, or: OR }), vivo: (pn, f) => cieloVivo(pn, f, { w: W, or: OR }) },
    { id: "lontano", p: 0.3, dipingi: (l) => dipingiLontano(l, VISTA), vivo: lontanoVivo(VISTA) },
    {
      id: "prato",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const colore = colorePrato(l, W, VERDI);
        stendiErba(c, { w: W, h: H, alto, colore, seme: 89 });
        for (const m of DIETRO) {
          masso(c, l, { ...m, muschio: 0.25 });
          alPiede(c, m, colore, 32);
        }
        return k;
      },
      vivo: prato.dietro,
    },
  ],
  vivo(pn, f) {
    rocciaDavanti(pn, f);
    prato.davanti(pn, f);
  },
  aria,
  primoPiano: ciuffi(["#8f8a3c", "#c2a24a", "#f4dc94"], 10),
};
