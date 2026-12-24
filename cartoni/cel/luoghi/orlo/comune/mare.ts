// L'Orlo: le creste da cui si vede il Mare di Dentro, grande e fermo in fondo a tutto (ep06, ep08).

import type { Fotogramma, NomeLuce, Penna, Strato } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { type P, clamp, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata, sfuma } from "../../../motore/pittura";
import { dipingiCielo, dipingiNuvole } from "../../../attrezzi/mondo/cieli";
import { type Specchio, acquaViva, nebbia } from "../../../attrezzi/mondo/lago";
import { foschia } from "../../../attrezzi/mondo/natura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { cieloVivo } from "../../../attrezzi/mondo/tempesta";
import { P_LUNA, luna } from "../../vespro/comune/acqua";
import { abetaia, montagna } from "../../forterocca/comune/monti";
import { eNotte } from "../../forterocca/comune/pietra";

/** Il mare: l'orizzonte a `or`, i promontori lontani, il blu che si scurisce venendo verso di noi. */
function dipingiMare(l: NomeLuce, w: number, h: number, or: number, seme: number): HTMLCanvasElement {
  const k = tela(w, h);
  const c = contesto(k);
  const T = TAVOLOZZE[l];
  const t = tono(l);
  const r = dado(seme);
  const fondo = or + 330;
  const alba = l === "albaFredda" || l === "tramonto" || l === "albaLavata";
  const g = c.createLinearGradient(0, or, 0, fondo);
  g.addColorStop(0, mix(sfuma(T.acqua, 0.1), T.foschia.colore, 0.45));
  g.addColorStop(0.35, mix(sfuma(T.acqua, 0.4), eNotte(l) ? "#26386b" : "#3f8fb4", alba ? 0.1 : 0.4));
  g.addColorStop(1, mix(sfuma(T.acqua, 0.7), eNotte(l) ? "#1d2c58" : "#2f7a9c", alba ? 0.15 : 0.45));
  c.fillStyle = g;
  c.fillRect(0, or, w, h - or);
  for (let i = 0; i < w * 0.5; i++) {
    const v = Math.pow(r(), 1.3);
    pennellata(c, r() * w, lerp(or + 2, fondo, v), 60 + r() * 160, 1.6 + v * 6, 0, r() < 0.5 ? T.riflesso : t("#2d6f90"), r, 0.16 + 0.1 * v);
  }
  for (const [x, y, L, a] of [[0.16, 16, 260, 20], [0.33, 34, 170, 15], [0.71, 22, 330, 26], [0.88, 48, 210, 20]] as const) {
    const cx = x * w;
    c.fillStyle = mix(t("#6d8a86"), T.foschia.colore, 0.5);
    c.beginPath();
    c.moveTo(cx - L, or + y);
    c.quadraticCurveTo(cx - L * 0.3, or + y - a * 2, cx + L * 0.1, or + y - a);
    c.quadraticCurveTo(cx + L * 0.5, or + y - a * 1.4, cx + L, or + y);
    c.fill();
  }
  foschia(c, l, w, or + 6, 60, 50);
  return k;
}
export interface FondoMare {
  w: number;
  h: number;
  or: number;
  seme: number;
  nubi?: number;
  /** i monti che scendono al mare: da che parte, −1 sinistra, 1 destra, 0 tutti e due */
  monti?: -1 | 0 | 1;
  /** quanto è fermo: 1 = uno specchio (all'alba) */
  fermo?: number;
}
export function fondoDelMare(F: FondoMare): Strato[] {
  const { w, h, or } = F;
  const S: Specchio = { or: or + 4, fondo: or + 330, da: () => 0, a: () => w, seme: 3000 + F.seme, n: Math.round(w * 0.1 * (1 - 0.75 * (F.fermo ?? 0))), scala: 0.7, mille: 2 };
  const lati = F.monti ? [F.monti] : [-1, 1];
  return [
    { id: "cielo", p: 0.1, dipingi: (l) => dipingiCielo(l, { w, h, or }) },
    { id: "nuvole", p: 0.13, deriva: 2.2, dipingi: (l, n) => dipingiNuvole(l, n + (F.nubi ?? 0), { w, h, or }), vivo: (pn, f) => cieloVivo(pn, f, { w, or }) },
    {
      id: "luna",
      p: P_LUNA,
      dipingi(l) {
        const k = l === "notteLuna" ? tela(w / 2, h / 2) : tela(8, 8);
        const c = contesto(k);
        c.scale(0.5, 0.5);
        if (l === "notteLuna") luna(c, { w, or, x: w * 0.57, y: or * 0.42, r: 44, seme: 3001 });
        return k;
      },
    },
    {
      id: "mare",
      p: 0.18,
      dipingi: (l) => dipingiMare(l, w, h, or, 3003 + F.seme),
      vivo(pn: Penna, f: Fotogramma) {
        acquaViva(pn, f, S);
        nebbia(pn, f, { da: -200, a: w + 200, y: or + 40, h: 90, seme: 3005, forza: 0.5 });
      },
    },
    {
      // le creste che scendono all'acqua, da un lato e dall'altro, e la valle in basso
      id: "creste",
      p: 0.34,
      dipingi(l) {
        const k = tela(w, h);
        const c = contesto(k);
        for (const d of lati) {
          const X = (u: number) => (d < 0 ? u * w * 0.5 - 60 : w * (1 - u * 0.5) + 60);
          const pts = (Q: P[]): P[] => (d < 0 ? Q : [...Q].reverse()).map(([u, y]): P => [X(u), or + y]);
          montagna(c, l, { pts: pts([[0, -400], [0.16, -300], [0.3, -380], [0.42, -170], [0.54, -150], [0.64, 30], [0.75, 170], [0.84, 330], [0.92, 465]]), base: or + 460, seme: 3007 + d, velo: 0.26, neve: 0.12, scala: 1.1 });
          abetaia(c, l, { pts: pts([[0, 60], [0.2, 10], [0.42, 130], [0.6, 170], [0.8, 290], [0.96, 400], [1, 475]]), base: or + 470, seme: 3009 + d, velo: 0.12, scala: 0.9 });
        }
        const r = dado(3011);
        const t = tono(l);
        const T = TAVOLOZZE[l];
        const g = c.createLinearGradient(0, or + 330, 0, or + 420);
        const v = mix(t("#7f8f58"), T.foschia.colore, 0.2);
        g.addColorStop(0, `${v}00`);
        g.addColorStop(1, v);
        c.fillStyle = g;
        c.fillRect(0, or + 330, w, h);
        for (let i = 0; i < w * 0.8; i++) {
          const y = or + 370 + r() * 460;
          pennellata(c, r() * w, y, 60 + r() * 70, 8, (r() - 0.5) * 0.2, mix(t(mix("#5f7a4c", "#b9ae68", clamp(r()))), T.foschia.colore, 0.16), r, 0.4);
        }
        return k;
      },
    },
  ];
}
