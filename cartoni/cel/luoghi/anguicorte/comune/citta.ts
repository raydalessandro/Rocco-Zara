// Anguicorte: pietra tagliata, posata dritta, senza una curva concessa (ep10, ep11). E dentro
// ogni soglia, murati capovolti, i pezzi del Luogo che sta sotto.

import type { NomeLuce } from "../../../motore/contratti";
import { type P, clamp, curva, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import type { Quota } from "../../../attrezzi/mondo/natura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { LUCE_GELO } from "../../forterocca/comune/fuochi";
import { type Muro, eNotte, muro } from "../../forterocca/comune/pietra";
import { lastra } from "./lastre";

type C = CanvasRenderingContext2D;
export { LUCE_GELO };
/** Il grigio della città, quello del palazzo, e la pietra antica, più calda. */
export const GRIGIA = ["#5d616a", "#92959d", "#d3d3ce"] as const;
export const NOBILE = ["#747680", "#b0b0b4", "#efebdf"] as const;
/** I frammenti murati: la stessa pietra antica, ingrigita dagli anni nel muro. */
export const MURATA = [0, 1, 2].map((i) => mix(GRIGIA[i], ["#75644e", "#b7a07b", "#ecdcb4"][i], 0.24)) as [string, string, string];
export const ANTICA = ["#75644e", "#b7a07b", "#ecdcb4"] as const;
/** Di notte e con le albe fredde la brina è già dipinta. */
export const gelata = (l: NomeLuce): number => (eNotte(l) ? 0.6 : l === "albaLavata" || l === "albaFredda" ? 0.9 : 0);

export const muraglia = (c: C, l: NomeLuce, o: Omit<Muro, "vecchio">): void => muro(c, l, { tinta: [...GRIGIA], gelo: gelata(l) * 0.8, ...o, vecchio: 0.03 });

/** Il selciato: file dritte fino in fondo, lastre larghe ognuna a modo suo. `liscio` 0…1: dove i passi l'hanno consumato. */
export function selciato(c: C, l: NomeLuce, o: { da: number; a: number; alto: Quota; fondo: number; seme: number; prima?: number; ultima?: number; gelo?: number; tinta?: readonly [string, string, string]; liscio?(x: number, y: number): number; perde?: number; tiene?: P }): void {
  // `perde`: negli ultimi tot px le lastre si diradano, e sotto resta quello che c'è già dipinto; `tiene`: la lastra sotto quel punto resta
  const rada = o.perde ?? 0;
  const s0 = dado(o.seme + 1);
  const sw = dado(o.seme + 2);
  const t = tono(l);
  const r = dado(o.seme);
  const T = o.tinta ?? GRIGIA;
  const F = TAVOLOZZE[l].foschia.colore;
  const y0 = Math.min(o.alto(o.da), o.alto((o.da + o.a) / 2), o.alto(o.a));
  c.save();
  c.beginPath();
  c.moveTo(o.da, o.fondo);
  for (let x = o.da; x <= o.a; x += 14) c.lineTo(x, o.alto(x));
  c.lineTo(o.a, o.fondo);
  c.closePath();
  c.fillStyle = t(mix(T[0], "#3a3b44", 0.4));
  if (!rada) c.fill();
  c.clip();
  let s = 0;
  const [p, u] = [o.prima ?? 18, o.ultima ?? 96];
  const tot = o.fondo - y0;
  for (let j = 0; s < tot + 200; j++) {
    const h = lerp(p, u, clamp(s / tot));
    let w = 0;
    for (let x = o.da - h * 3 * sw(); x < o.a; x += w) {
      w = h * (2 + sw() * 2.3);
      const cx = x + w / 2;
      const y = o.alto(clamp(cx, o.da, o.a)) + s;
      // l'ultima lastra di ogni fila è intera: mai un taglio dritto
      const q = o.tiene;
      const resta = q && q[0] >= x && q[0] < x + w && q[1] >= y && q[1] < y + h;
      if (rada && !resta && (x + w > o.a || s0() < clamp((x + w - o.a + rada) / rada) ** 1.6)) continue;
      // ogni lastra segue la salita
      const inclina = (o.alto(clamp(x + w, o.da, o.a)) - o.alto(clamp(x, o.da, o.a))) / w;
      c.save();
      c.transform(1, inclina, 0, 1, 0, -inclina * cx);
      const L = o.liscio?.(cx, y + h / 2) ?? 0;
      const k = 0.42 + r() * 0.16 + L * 0.26;
      const col = mix(k < 0.5 ? mix(T[0], T[1], k * 2) : mix(T[1], T[2], k * 2 - 1), ANTICA[1], L * 0.3);
      const m = 1.2 + h * 0.03;
      if (rada) {
        c.fillStyle = t(mix(T[0], "#3a3b44", 0.4));
        c.fillRect(x - 1, y - 1, w + 2, h + 2);
      }
      c.fillStyle = t(col);
      c.beginPath();
      c.roundRect(x + m, y + m, w - 2 * m, h - 2 * m, [0, 1, 2, 3].map(() => h * (0.05 + sw() * 0.2)));
      c.fill();
      const n = Math.min(22, 4 + Math.round((w * h) / 900));
      for (let i = 0; i < n; i++) {
        // macchie corte e storte: le righe lunghe sembrano legno
        const pw = Math.min(w * 0.24, h * 0.7, 44);
        pennellata(c, x + m + pw * 0.7 + r() * Math.max(0, w - 2 * m - pw * 1.4), y + h * (0.28 + r() * 0.44), pw, Math.min(16, h * 0.26), (r() - 0.5) * 0.9, t(mix(col, r() < 0.5 ? T[2] : T[0], 0.25 + r() * 0.2)), r, 0.4);
      }
      c.fillStyle = t(mix(col, "#ffffff", 0.3));
      c.fillRect(x + m + h * 0.2, y + m, w - 2 * m - h * 0.4, Math.max(1, h * 0.05));
      if (o.gelo) for (let i = 0; i < (w / 18) * o.gelo * (1 - L * 0.6); i++) pennellata(c, x + r() * w, y + (r() < 0.6 ? r() * h * 0.2 : r() * h), 26 + r() * 40, 3 + r() * h * 0.08, 0, mix(t("#eef4fa"), F, 0.2), r, 0.6);
      c.restore();
    }
    s += h;
  }
  // l'usura non rispetta i giunti: passate morbide sopra le lastre
  if (o.liscio) for (let i = 0; i < ((o.a - o.da) * tot) / 900; i++) {
    const x = lerp(o.da, o.a, r());
    const q = r() * tot;
    const y = o.alto(x) + q;
    const L = clamp(o.liscio(x, y));
    if (r() < L) pennellata(c, x, y, lerp(50, 110, q / tot), lerp(6, 20, q / tot), 0, t(mix(ANTICA[1], "#efe6d2", 0.2 + r() * 0.6)), r, 0.2 * L);
  }
  c.restore();
}

/** Una crepa nel selciato: sottile, storta, in mezzo a tutto quel dritto. */
export function crepa(c: C, l: NomeLuce, pts: readonly P[], g: number): void {
  const t = tono(l);
  const Q = curva([...pts], 3);
  for (const [dy, w, col] of [[g * 0.5, g * 1.3, "#f3f3ee"], [0, g, "#2f2c33"]] as const) {
    c.fillStyle = t(col);
    c.beginPath();
    const su: P[] = [];
    Q.forEach((q, i) => {
      const u = i / (Q.length - 1);
      const k = w * Math.sin(Math.PI * clamp(u * 0.96 + 0.02)) ** 0.7 * (0.7 + 0.3 * Math.sin(i * 2.1));
      c.lineTo(q[0], q[1] + dy - k / 2);
      su.push([q[0], q[1] + dy + k / 2]);
    });
    su.reverse().forEach((q) => c.lineTo(q[0], q[1]));
    c.fill();
  }
}

export type Segno = "spirale" | "nuvola" | "onda";
/** Un segno antico, a conche: la stessa mano delle Coppelle e delle Pietre Incise. In −1…1, scalato da `R`. */
export function segno(c: C, l: NomeLuce, che: Segno, R: number, forza = 1, tinte: readonly [string, string, string] = ["#fff3d0", "#5e4e40", "#806a52"]): void {
  const t = tono(l);
  const conca = (x: number, y: number, g: number) => {
    const s = g * R;
    c.fillStyle = t(tinte[0]);
    c.globalAlpha = 0.75 * forza;
    c.beginPath();
    c.ellipse(x * R + s * 0.16, y * R + s * 0.24, s, s, 0, 0, 7);
    c.fill();
    c.globalAlpha = forza;
    c.fillStyle = t(tinte[1]);
    c.beginPath();
    c.ellipse(x * R, y * R, s, s, 0, 0, 7);
    c.fill();
    c.fillStyle = t(tinte[2]);
    c.beginPath();
    c.ellipse(x * R + s * 0.18, y * R + s * 0.24, s * 0.68, s * 0.66, 0, 0, 7);
    c.fill();
  };
  c.save();
  if (che === "spirale") {
    conca(0, 0, 0.1);
    let a = 0.6;
    for (let i = 0; i < 25; i++) {
      const d = 0.2 + a * 0.056;
      conca(Math.cos(a) * d, Math.sin(a) * d, 0.052);
      a += 0.165 / d;
    }
  } else if (che === "nuvola") {
    for (let i = 0; i < 17; i++) {
      const u = Math.PI * (1 + i / 16);
      const k = 1 + 0.16 * Math.abs(Math.sin(u * 3));
      conca(Math.cos(u) * 0.78 * k, -0.16 + Math.sin(u) * 0.5 * k, 0.05);
    }
    for (let i = 0; i < 10; i++) conca(-0.7 + (i / 9) * 1.4, -0.1, 0.045);
    // le gocce: lunghe, sotto la nuvola
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 6 - (j % 2); i++) {
        const [x, y] = [(-0.55 + (i + (j % 2) * 0.5) * 0.22) * R, (0.16 + j * 0.27) * R];
        for (const [d, g, col] of [[0.012, 0.062, tinte[0]], [0, 0.05, tinte[1]]] as const) {
          c.strokeStyle = t(col);
          c.lineWidth = g * R;
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(x + d * R, y + d * R);
          c.lineTo(x + d * R - 0.03 * R, y + (0.12 + d) * R);
          c.stroke();
        }
      }
  } else for (let j = 0; j < 3; j++) for (let i = 0; i < 13; i++) conca(-0.9 + i * 0.15, -0.36 + j * 0.36 + Math.sin(i * 1.05) * 0.1, 0.05);
  c.restore();
}
/** Un frammento murato: la pietra antica tagliata netta, grigia come il muro, col segno. `capovolto` com'è in città. */
export function frammento(c: C, l: NomeLuce, o: { x: number; y: number; w: number; h: number; che: Segno; seme: number; capovolto?: boolean; R?: number; dx?: number; dy?: number }): void {
  const t = tono(l);
  const r = dado(o.seme);
  const { x, y, w, h } = o;
  c.save();
  // la malta attorno, come tra gli altri blocchi, e la pietra dentro il muro
  const g = clamp(h * 0.022, 3, 13);
  c.fillStyle = t("#4a4a54");
  c.beginPath();
  c.roundRect(x - w / 2 - g, y - h / 2 - g, w + 2 * g, h + 2 * g, g);
  c.fill();
  c.clip(lastra(c, l, { x: x - w / 2, y: y - h / 2, w, h, usura: 0.4, tinta: MURATA, chiaro: 0.54 }, r));
  c.translate(x + (o.dx ?? 0), y + (o.dy ?? 0));
  if (o.capovolto !== false) c.rotate(Math.PI);
  segno(c, l, o.che, o.R ?? h * 0.46, 1, ["#f1efe8", "#4b4850", "#6b6669"]);
  c.restore();
}
/** Una soglia: la lastra davanti a una porta. `rango` 0 l'ultima della città … 1 il palazzo. */
export function soglia(c: C, l: NomeLuce, o: { x: number; y: number; w: number; h: number; rango: number; seme: number; che?: Segno }): void {
  const t = tono(l);
  const r = dado(o.seme);
  const { x, y, w, h, rango } = o;
  const chiara = mix("#9a958c", "#f3ecdb", rango);
  c.fillStyle = "rgba(38,36,46,.4)";
  c.fillRect(x - w / 2 - 6, y + h - 4, w + 12, 16);
  c.fillStyle = t(chiara);
  c.fillRect(x - w / 2, y, w, h);
  for (let i = 0; i < (w * h) / 260; i++) pennellata(c, x - w / 2 + 34 + r() * (w - 68), y + r() * h, 60, 7, 0, t(mix(chiara, r() < 0.5 ? "#ffffff" : "#6d6a70", 0.3 * (1.2 - rango))), r, 0.45);
  c.fillStyle = t(mix(chiara, "#4c4a55", 0.42));
  c.fillRect(x - w / 2, y + h * 0.62, w, h * 0.38);
  c.fillStyle = t("#fffaf0");
  c.fillRect(x - w / 2, y, w, 3 + rango * 3);
  if (o.che) frammento(c, l, { x, y: y + h * 0.5, w: h * 2.6, h: h * 0.86, che: o.che, seme: o.seme + 1, R: h * 0.5, dy: -h * 0.12 });
}
export interface Palazzo {
  x: number;
  y: number;
  w: number;
  h: number;
  seme: number;
  piani: number;
  rango: number;
  porta?: number;
  che?: Segno;
  tinta?: readonly [string, string, string];
}
/** Una casa della città: facciata a filo, finestre in riga, la porta con la sua soglia. */
export function palazzo(c: C, l: NomeLuce, o: Palazzo): void {
  const t = tono(l);
  const r = dado(o.seme);
  const { x, y, w, h } = o;
  const T = o.tinta ?? ([0, 1, 2].map((i) => mix(GRIGIA[i], NOBILE[i], o.rango)) as [string, string, string]);
  muraglia(c, l, { da: x - w / 2, a: x + w / 2, alto: () => y - h, fondo: y, corso: Math.max(20, h * 0.045), seme: o.seme, tinta: [...T] });
  const g = c.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, "rgba(255,248,226,.1)");
  g.addColorStop(1, "rgba(52,50,66,.2)");
  c.fillStyle = g;
  c.fillRect(x - w / 2, y - h, w, h);
  // la cornice, e le fasce tra un piano e l'altro
  const fascia = (yy: number, hh: number, sp: number) => {
    c.fillStyle = "rgba(42,40,52,.34)";
    c.fillRect(x - w / 2, yy + hh, w, hh * 0.7);
    c.fillStyle = t(mix(T[1], T[2], 0.55));
    c.fillRect(x - w / 2 - sp, yy, w + 2 * sp, hh);
    c.fillStyle = t(gelata(l) ? "#f2f6fb" : T[2]);
    c.fillRect(x - w / 2 - sp, yy, w + 2 * sp, hh * 0.3);
  };
  const ph = (h * 0.94) / (o.piani + 0.6);
  const pw = o.porta ?? 0;
  for (let j = 0; j < o.piani; j++) {
    const n = Math.max(2, Math.round(w / 170));
    for (let i = 0; i < n; i++) {
      const fx = x - w / 2 + ((i + 0.5) * w) / n;
      const fy = y - h * 0.04 - (j + 0.9) * ph;
      if (pw && j === 0 && Math.abs(fx - x) < pw * 0.5 + 46) continue;
      const [fw, fh] = [Math.min(58, w * 0.13), ph * 0.42];
      c.fillStyle = t(T[2]);
      c.fillRect(fx - fw / 2 - 8, fy - fh / 2 - 10, fw + 16, 10);
      c.fillRect(fx - fw / 2 - 8, fy + fh / 2, fw + 16, 8);
      c.fillStyle = eNotte(l) && r() < 0.3 ? "#d99b52" : t("#383a47");
      c.fillRect(fx - fw / 2, fy - fh / 2, fw, fh);
      c.fillStyle = "rgba(20,20,32,.4)";
      c.fillRect(fx - fw / 2, fy - fh / 2, fw, fh * 0.16);
    }
    if (j) fascia(y - h * 0.04 - j * ph - ph * 0.42, 9, 3);
  }
  fascia(y - h, 20, 12);
  if (!pw) return;
  const H = Math.min(h * 0.7, pw * 1.5);
  const s = 16 + o.rango * 22;
  c.fillStyle = t(mix(T[1], T[2], 0.7));
  c.fillRect(x - pw / 2 - s, y - H - s, pw + 2 * s, H + s);
  c.fillStyle = "rgba(42,40,52,.3)";
  c.fillRect(x - pw / 2 - 5, y - H - 5, pw + 10, H + 5);
  c.fillStyle = t("#2f2e3a");
  c.fillRect(x - pw / 2, y - H, pw, H);
  for (let i = 0; i < 40; i++) pennellata(c, x + (r() - 0.5) * pw * 0.9, y - r() * H * 0.94, 90, 16, Math.PI / 2, t(mix("#2b2933", "#5a4c48", r())), r, 0.5);
  soglia(c, l, { x, y: y - 14, w: pw * 1.36, h: 40 + o.rango * 26, rango: o.rango, seme: o.seme + 5, che: o.che });
}
/** La città da lontano: quartieri a strati, uno sull'altro, e in cima il palazzo. In px attorno a `x`. */
export function profiloDiCitta(c: C, l: NomeLuce, o: { x: number; y: number; w: number; h: number; seme: number; velo: number }): void {
  const r = dado(o.seme);
  const t = tono(l);
  const F = TAVOLOZZE[l].foschia.colore;
  const bianco = gelata(l) > 0;
  for (let j = 0; j < 5; j++) {
    const u = j / 4;
    const base = o.y - (1 - u) * o.h * 0.62;
    const largo = o.w * lerp(0.2, 1, u);
    for (let x = o.x - largo / 2; x < o.x + largo / 2; ) {
      const w = o.h * (0.12 + r() * 0.14);
      const h = o.h * (j ? 0.2 + r() * 0.13 : 0.4);
      const k = 0.4 + r() * 0.4;
      const velo = o.velo + (1 - u) * 0.14;
      c.fillStyle = mix(t(mix(GRIGIA[0], GRIGIA[2], k)), F, velo);
      c.fillRect(x, base - h, w, h + o.h * 0.2);
      c.fillStyle = mix(t(bianco ? "#f4f7fb" : mix("#63656f", "#b9b8b4", k)), F, velo * 0.8);
      c.fillRect(x - 2, base - h, w + 4, h * 0.09 + 2);
      c.fillStyle = mix(t("#3e404d"), F, velo);
      const g = Math.max(2, w * 0.09);
      for (let i = 1; i < 4; i++) for (let q = 1; q < 3; q++) if (r() < 0.8) c.fillRect(x + (w * i) / 4 - g / 2, base - h * (1 - q * 0.28), g, g * 1.7);
      x += w * 0.98;
    }
  }
}
/** Le mura: una riga dritta, coi contrafforti a passo uguale. */
export function mura(c: C, l: NomeLuce, o: { da: number; a: number; cima: number; base: number; seme: number; passo: number; corso: number; velo?: number; vani?: readonly (readonly [number, number])[] }): void {
  const t = tono(l);
  const F = TAVOLOZZE[l].foschia.colore;
  const H = o.base - o.cima;
  const pezzi: [number, number][] = [];
  let da = o.da;
  for (const [x0, x1] of o.vani ?? []) {
    pezzi.push([da, x0]);
    da = x1;
  }
  pezzi.push([da, o.a]);
  pezzi.forEach(([x0, x1], i) => {
    muraglia(c, l, { da: x0, a: x1, alto: () => o.cima, fondo: o.base, corso: o.corso, seme: o.seme + i });
    c.fillStyle = t(gelata(l) ? "#f2f6fb" : GRIGIA[2]);
    c.fillRect(x0, o.cima - H * 0.02, x1 - x0, H * 0.026);
  });
  for (let x = Math.ceil(o.da / o.passo) * o.passo; x < o.a; x += o.passo) {
    if (!pezzi.some(([x0, x1]) => x > x0 && x + H * 0.13 < x1)) continue;
    muraglia(c, l, { da: x, a: x + H * 0.13, alto: () => o.cima + H * 0.07, fondo: o.base, corso: o.corso * 1.2, seme: o.seme + x });
    c.fillStyle = "rgba(38,38,52,.26)";
    c.fillRect(x + H * 0.13, o.cima + H * 0.07, H * 0.045, H * 0.93);
  }
  if (o.velo) {
    c.save();
    c.globalCompositeOperation = "source-atop";
    c.globalAlpha = o.velo;
    c.fillStyle = F;
    c.fillRect(o.da, o.cima - H * 0.1, o.a - o.da, H * 1.2);
    c.restore();
  }
}
