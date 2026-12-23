// Le zampe di Rocco e di Zolla viste da vicino e dall'alto, come `zampa` di Zara (ep10 s16, s17, s19), e la
// proboscide che si posa. (x, y) è dove poggiano le dita, `angolo` da dove arriva il braccio (0 = dal basso).
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, curva, dado, lerp } from "../motore/numeri";

export interface DatiZampeAlto {
  chi: "rocco" | "zolla" | "proboscide";
  x: number;
  y: number;
  angolo?: number;
  /** alzata dalla pietra, 0…1 */
  alza?: number;
  /** quanto preme, 0…1 */
  preme?: number;
  scala?: number;
}
const K = {
  rocco: { pelle: "#8a8378", chiara: "#a29a8d", unghia: "#cfc3ad", ink: "#35291f", piega: "rgba(66,54,46,.62)" },
  zolla: { pelle: "#7c7873", chiara: "#9c978f", unghia: "#c9c1b2", ink: "#26221f", piega: "rgba(44,39,37,.55)" },
};
function zampeAlto(pn: Penna, { chi, x, y, angolo = 0.5, alza = 0, preme = 0, scala: s = 1 }: DatiZampeAlto): void {
  const { c } = pn;
  const T = K[chi === "rocco" ? "rocco" : "zolla"];
  const [ca, sa] = [Math.cos(angolo), Math.sin(angolo)];
  const S = s * (1 + alza * 0.07);
  const su = -alza * 95 * s;
  const q = (a: number, f: number): P => [x + (a * ca + f * sa) * S, y + su + (a * sa - f * ca) * S];
  const b = (a: number, f: number, r: number): P => [...q(a, f), r * S];
  const k = 1 + preme * 0.07;
  const F = new Forma();
  let DITA: readonly P[] = [];
  if (chi === "rocco") {
    // tre dita larghe, ognuna con la sua unghia
    DITA = [[-60 * k, 0, 40], [0, 26 + preme * 3, 46], [60 * k, 0, 40]];
    F.catena([b(0, -34, 82 * k), b(0, -130, 70), b(4, -260, 82), b(8, -500, 104), b(6, -1300, 140)]);
  } else if (chi === "zolla") {
    // il piede tondo, a colonna, con cinque unghie in giro
    DITA = [[-78 * k, -34, 26], [-46 * k, 8, 29], [0, 24, 31], [46 * k, 8, 29], [78 * k, -34, 26]];
    F.catena([b(0, -48, 92 * k), b(0, -150, 88), b(0, -300, 98), b(6, -560, 118), b(4, -1300, 150)]);
  } else F.arto([b(0, 2, 30 * k), b(-6, -40, 36), b(8, -130, 42), b(0, -260, 52), b(-22, -460, 66), b(-10, -1300, 104)], 6).gusci([b(-6, 12, 22), b(-20, 34, 12)]).gusci([b(8, 12, 22), b(20, 30, 10)]);
  for (const [a, f, r] of DITA) F.gusci([b(a, f, r), b(a * 0.6, -50, 48)]);
  c.save();
  c.translate(-pn.luce.lato * (12 + alza * 46) * s, 15 - su + alza * 26);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = `rgba(104,88,108,${lerp(0.62, 0.3, alza)})`;
  c.fill(F.p);
  c.restore();
  const r = dado(chi === "rocco" ? 31 : 47);
  pezzo(pn, F, {
    base: T.pelle, ink: T.ink, luce: [18 * S, -18 * S], ombra: "rgb(184,164,172)",
    deco: (k2) => {
      // la schiena della zampa è più chiara, dove batte la luce
      tratto(k2, [q(0, 8), q(0, -200), q(4, -700)], (chi === "proboscide" ? 34 : 86) * S, T.chiara, [0.2, 0.2]);
      if (chi === "proboscide") {
        for (let i = 0; i < 26; i++) { const f = -26 - i * (17 + i * 0.5); const l = 40 + i * 2.6; tratto(k2, [q(-l, f + 8), q(0, f - 6), q(l, f + 8)], pn.w * (i % 3 ? 0.9 : 1.4), T.piega, [0.1, 0.1]); }
        tratto(k2, [q(-9, 20), q(0, 6), q(9, 18)], pn.w * 1.8, T.ink);
        return;
      }
      // le pieghe sopra il piede: due vere, e le altre appena accennate
      const l0 = chi === "rocco" ? 96 : 110;
      for (const [f, l, w] of [[-96, l0 * 0.9, 1.9], [-124, l0 * 0.86, 1.4], [-236, l0, 1.7], [-420, l0 * 1.1, 1.8], [-452, l0 * 1.05, 1.1]]) tratto(k2, [q(-l, f + 14), q(-l * 0.3, f - 5), q(l * 0.35, f - 3), q(l, f + 16)], pn.w * w, T.piega, [0.1, 0.1]);
      for (let i = 0; i < (chi === "rocco" ? 26 : 44); i++) { const [a, f] = [(r() - 0.5) * 150, -20 - r() * 640]; tratto(k2, [q(a - 9, f + 4), q(a, f - 3), q(a + 10, f + 3)], pn.w * 0.8, T.piega, [0, 0]); }
    },
  });
  // le unghie, coi solchi tra un dito e l'altro
  const largo = chi === "rocco" ? 0.76 : 0.74;
  for (const [a, f, ra] of DITA) {
    const v = a / 300;
    const u = (p: number, o: number): P => q(a + (p * Math.cos(v) + o * Math.sin(v)) * ra, f + (o * Math.cos(v) - p * Math.sin(v)) * ra);
    pezzo(pn, new Forma().poli(curva([u(-largo, 0.2), u(-largo * 0.75, 0.78), u(0, 1.04), u(largo * 0.75, 0.78), u(largo, 0.2), u(0, 0.02)], 5, true)), { base: T.unghia, ink: T.ink, w: pn.w * 0.85, luce: [5 * S, -6 * S] });
    tratto(c, [u(-0.36, 0.42), u(0, 0.34), u(0.32, 0.44)], 6 * S, "rgba(255,252,240,.8)");
  }
  for (let i = 0; i + 1 < DITA.length; i++) {
    const [m, f] = [(DITA[i][0] + DITA[i + 1][0]) / 2, (DITA[i][1] + DITA[i + 1][1]) / 2];
    tratto(c, [q(m * 1.05, f + 16), q(m * 0.95, f - 12), q(m * 0.8, f - 44)], pn.w * 1.8, T.ink, [0.9, 0]);
  }
}
export const inserto: Inserto<DatiZampeAlto> = { id: "zampe_alto", disegna: zampeAlto };
