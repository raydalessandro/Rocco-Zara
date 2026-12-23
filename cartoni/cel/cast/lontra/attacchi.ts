// cartoni/cel/cast/lontra/attacchi.ts — come un arto nasce dal tronco. Vale per ogni corpo, anche i prossimi.
//
// Il difetto da non rifare: un braccio disegnato tutto intero sopra il petto. La spalla lontana sta
// DIETRO il corpo, e se la si disegna davanti si vede un salsicciotto col capo tondo, appoggiato lì.
// La regola (docs/CEL.md, «Come nasce un arto»):
//   1. la spalla è una massa del tronco: sta nella sua sagoma, col colore del pelo, e la macchia
//      chiara del petto le gira attorno;
//   2. l'arto si disegna due volte: intero sotto il tronco, e sopra solo da dove esce dal corpo;
//   3. dove la spalla è dalla nostra parte, nasce senza cucitura (`pezzoNascente`).
import type { Penna } from "../../motore/contratti";
import { Forma, type Pezzo, pezzo } from "../../motore/inchiostro";
import { type P, clamp, lerp } from "../../motore/numeri";
import { type Vista, pezzoNascente, servizio } from "../zara/pelle";

/** Quanto sporge dal tronco una sfera dell'arto: 0 è dentro o dietro, 1 è tutta fuori. `sopra`: ha il tronco sotto di sé. */
function sporge(V: Vista, tronco: readonly (readonly number[])[], q: P): { e: number; sopra: boolean } {
  const [x, y, z, k] = V.pro(q);
  let pelle = -Infinity;
  for (const [a, b, c, r] of tronco) {
    const d2 = r * r - (x - a) ** 2 - (y - b) ** 2;
    if (d2 > 0) pelle = Math.max(pelle, c + Math.sqrt(d2));
  }
  return { e: clamp((z + q[3] * k - pelle) / (q[3] * k)), sopra: pelle > -Infinity };
}

const aSchermo = (V: Vista, tronco: readonly P[]) => tronco.map((q) => {
  const [x, y, z, k] = V.pro(q);
  return [x, y, z, q[3] * k];
});
/**
 * La spalla a schermo [x, y, r], quanto se ne vede: da ricolorare col pelo sopra la macchia del petto,
 * per chi non ha spalle nella sagoma. Così l'arto affiora da un colore uguale al suo, senza sbavare.
 */
export function spallaInVista(V: Vista, tronco: readonly P[], q: P): number[] {
  const p = V.pro(q);
  return [p[0], p[1], q[3] * p[3] * clamp(sporge(V, aSchermo(V, tronco), q).e * 3)];
}

export interface Attacco {
  /** l'arto intero, da disegnare SOTTO il tronco */
  sotto: Forma;
  /** quello che esce dal corpo, da disegnare SOPRA; null se non passa davanti */
  sopra: Forma | null;
  /** la spalla è dalla nostra parte: il pezzo di sopra affiora dalla pelle */
  nasce: boolean;
  da: number[];
  a: number[];
}

/**
 * `tronco`: le sfere del corpo, comprese spalle e anche. `arto`: le sfere fitte dalla spalla alla
 * mano (la spina di un `Tubo`). A chi chiama resta di aggiungere mano e dita alle due forme.
 */
export function attacca(V: Vista, tronco: readonly P[], arto: readonly P[]): Attacco {
  const T = aSchermo(V, tronco);
  const S = arto.map((q) => sporge(V, T, q));
  const sfere = arto.map((q) => {
    const p = V.pro(q);
    return [p[0], p[1], q[3] * p[3]];
  });
  const n = arto.length - 1;
  let i0 = n + 1;
  while (i0 > 0 && S[i0 - 1].e > 0.04) i0--;
  const passa = S.slice(i0).some((q) => q.sopra);
  const nasce = i0 === 0;
  // appena fuori dal corpo se ne vede poco: il capo è sottile, non una palla
  const fuori = sfere.slice(i0).map(([x, y, r], j) => [x, y, r * lerp(0.35, 1, Math.sqrt(S[i0 + j].e))]);
  const da = sfere[Math.min(n, i0)];
  const a = sfere[Math.min(n, i0 + Math.round(n * (nasce ? 0.5 : 0.22)))];
  return { sotto: new Forma().catena(sfere), sopra: passa && fuori.length > 1 ? new Forma().catena(fuori) : null, nasce, da, a };
}

/** Disegna il pezzo di sopra: affiora dalla pelle, o esce da dietro il fianco. */
export function esce(pn: Penna, A: Attacco, o: Pezzo): void {
  if (!A.sopra) return;
  if (!A.nasce) return pezzo(pn, A.sopra, { ...o, sfuma: [A.da[0], A.da[1], A.a[0], A.a[1]] });
  const [x, y, r] = A.da;
  const l = Math.hypot(A.a[0] - x, A.a[1] - y) || 1;
  // comincia un poco prima della spalla, dalla parte opposta alla mano
  pezzoNascente(pn, A.sopra, o, [x - ((A.a[0] - x) / l) * r * 0.6, y - ((A.a[1] - y) / l) * r * 0.6], A.a);
}

/** Un punto della pelle si vede, o il corpo gli passa davanti? Per cinghie e collari: un giro non passa mai sopra la groppa. */
export function inVista(V: Vista, tronco: readonly P[], p: P, soglia = 3): boolean {
  const [x, y, z, k] = V.pro(p);
  return aSchermo(V, tronco).every(([a, b, c, r]) => {
    const d2 = r * r - (x - a) ** 2 - (y - b) ** 2;
    return d2 <= 0 || c + Math.sqrt(d2) < z + soglia * k;
  });
}
/** Il tratto più lungo di un giro che si vede tutto di fila. */
export function trattoInVista(V: Vista, tronco: readonly P[], giro: readonly P[], soglia?: number): number[][] {
  let [meglio, ora]: [P[], P[]] = [[], []];
  for (const p of giro) {
    if (inVista(V, tronco, p, soglia)) ora.push(p);
    else ora = [];
    if (ora.length > meglio.length) meglio = ora;
  }
  return meglio.map((p) => V.pro(p));
}

/** Una coda nasce dalla groppa come un arto: `sotto` intera sotto il tronco, `sopra` solo di spalle, senza il capo tondo. */
export function coda(pn: Penna, V: Vista, tronco: readonly P[], C: readonly P[], o: Pezzo): { sotto(): void; sopra(): void } {
  const A = attacca(V, tronco, C);
  return {
    sotto: () => pezzo(pn, A.sotto, o),
    sopra: () => {
      if (!A.sopra) return;
      const n = C.length - 1;
      const [q, m] = [V.pro(C[0]), V.pro(C[Math.max(1, Math.round(n * 0.45))])];
      const r = C[0][3] * q[3];
      const l = Math.hypot(m[0] - q[0], m[1] - q[1]);
      // guardata d'infilata non ha un verso: affiora dall'alto, come cade il pelo
      const u = l > r * 0.4 ? [(m[0] - q[0]) / l, (m[1] - q[1]) / l] : [0, 1];
      if (A.nasce) pezzoNascente(pn, A.sopra, o, [q[0] - u[0] * r * 0.9, q[1] - u[1] * r * 0.9], [q[0] + u[0] * r * 0.9, q[1] + u[1] * r * 0.9]);
      else esce(pn, A, o);
    },
  };
}

/**
 * Di spalle, a quattro zampe: la testa sta di là dal collo, e il collo di là dalla groppa. Si disegna il corpo, poi
 * la testa, poi si ripassa il corpo SENZA collo, solo dove copre la testa. Così il collo non finisce mai a cappuccio.
 */
export function oltreIlDorso(pn: Penna, testa: Forma | null, tronco: (pn: Penna) => void): void {
  if (!testa) return;
  // un filo più larga della testa: anche il suo contorno va coperto
  const larga = new Path2D();
  const w = pn.w * 1.8;
  for (let i = 0; i < 12; i++) larga.addPath(testa.p, new DOMMatrix([1, 0, 0, 1, Math.cos((i / 6) * Math.PI) * w, Math.sin((i / 6) * Math.PI) * w]));
  larga.addPath(testa.p);
  // su una tela a parte, ritagliata una volta sola: un clip dal vivo lascerebbe un filo d'inchiostro lungo il taglio
  const { c } = pn;
  const L = servizio(pn);
  const m = c.getTransform();
  const og = (w * 2 + 4) * m.a;
  const pende = [testa.b[0] * m.b, testa.b[2] * m.b];
  const x0 = Math.max(0, Math.floor(testa.b[0] * m.a + m.e - og));
  const y0 = Math.max(0, Math.floor(testa.b[1] * m.d + Math.min(...pende) + m.f - og));
  const x1 = Math.min(c.canvas.width, Math.ceil(testa.b[2] * m.a + m.e + og));
  const y1 = Math.min(c.canvas.height, Math.ceil(testa.b[3] * m.d + Math.max(...pende) + m.f + og));
  if (x1 <= x0 || y1 <= y0) return;
  L.save();
  L.setTransform(1, 0, 0, 1, 0, 0);
  L.beginPath();
  L.rect(x0, y0, x1 - x0, y1 - y0);
  L.clip();
  L.globalCompositeOperation = "source-over";
  L.clearRect(x0, y0, x1 - x0, y1 - y0);
  L.setTransform(m);
  tronco({ ...pn, c: L });
  L.globalCompositeOperation = "destination-in";
  L.fillStyle = "#000";
  L.fill(larga);
  L.restore();
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(L.canvas, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
  c.restore();
}

/**
 * Quanto si chiude l'occhio di chi volta la testa oltre il profilo, prima di sparire dietro la guancia: niente fessure
 * sul bordo, e niente musi ciechi. `a` è l'angolo dell'occhio dal naso, `d` il suo lato, `da` quando comincia: prima per gli occhi grandi.
 */
export const voltaOcchio = (vede: (n: P) => number, d: number, a: number, da = 0.3): number =>
  vede([0, 0, 1]) > 0 ? 0 : clamp((da - vede([d * Math.sin(a), 0, Math.cos(a)])) / 0.18);
