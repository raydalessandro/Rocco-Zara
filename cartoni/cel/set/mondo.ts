// cartoni/cel/set/mondo.ts — un luogo in volume: quello che serve a dipingerlo da qualunque parte lo si guardi.
//
// Ogni luogo (luoghi/giro_*/mondo.ts) dà tre cose, ognuna dipinta una volta sola coi pennelli di sempre:
//   l'ORIZZONTE  una striscia che fa tutto il giro;
//   il TERRENO   il suolo visto dall'alto, che la camera guarda in prospettiva;
//   le PIANTE    ciuffi, sassi, alberi: sagome dipinte, ognuna al suo posto vero, sempre voltate verso di noi.
// E se vuole degli OGGETTI, che si dipingono da soli (un fuoco, un carico). Di giorno la luce è il sole; se c'è un LUME (un fuoco) il
// terreno, le piante e le ombre lo sentono da dove sta: ferma nel mondo, la luce non gira con la camera.

import type { Fotogramma } from "../motore/contratti";
import { Forma, contesto, pennino, tela } from "../motore/inchiostro";
import { TAU, clamp, curva, dado, lerp, liscio, mix, rgba } from "../motore/numeri";
import { pennellata } from "../motore/pittura";
import { type Obiettivo, orizzonte, vista } from "./camera";
import { type Lume, arriva, tinge } from "./lume";
import type { Masso, Quadro3D } from "./proietta";

type C = CanvasRenderingContext2D;
type Proietta = ReturnType<typeof vista>;

/** La striscia dell'orizzonte: larga, alta, e dove sta l'orizzonte. */
export const PW = 8192;
export const PH = 860;
export const OR = 700;

/** Una cosa che si dipinge da sola, al suo posto. */
export interface Oggetto {
  x: number;
  z: number;
  dipingi(c: C, q: { V: Proietta; Q: Quadro3D; luce: (x: number, z: number) => number }, f: Fotogramma): void;
}
export interface Volume {
  /** sotto a tutto, dove non arriva niente */
  base: string;
  /** la striscia comincia guardando da questa parte (0 = verso +z, π/2 = verso +x) */
  inizio: number;
  orizzonte(): HTMLCanvasElement;
  /** il colore del suolo in un punto; `u` a caso, 0…1 */
  terra(x: number, z: number, u: number): string;
  acqua?(x: number, z: number): boolean;
  piante(): Pianta[];
  oggetti?: readonly Oggetto[];
  /** quello che si muove lontano, prima delle piante */
  lontano?(c: C, q: { V: Proietta; Q: Quadro3D }, f: Fotogramma): void;
  /** davanti a tutto */
  aria?(c: C, q: { V: Proietta; Q: Quadro3D }, f: Fotogramma): void;
}

// --------------------------------------------------------------- il terreno --
interface Tessuto {
  px: Uint8ClampedArray;
  n: number;
  /** mezza larghezza nel mondo */
  m: number;
}
function dipingiTerra({ terra, acqua: bagnato = () => false }: Volume, n: number, m: number, tocchi: number, grande: number): Tessuto[] {
  const k = tela(n, n);
  const c = k.getContext("2d", { willReadFrequently: true })!;
  const s = n / (2 * m);
  const r = dado(29);
  const q = n / 96;
  for (let i = 0; i < 96; i++)
    for (let j = 0; j < 96; j++) {
      c.fillStyle = terra(((i + 0.5) * q) / s - m, ((j + 0.5) * q) / s - m, 0.5);
      c.fillRect(i * q, j * q, q + 1, q + 1);
    }
  for (let i = 0; i < tocchi; i++) {
    const x = (r() * 2 - 1) * m;
    const z = (r() * 2 - 1) * m;
    const acqua = bagnato(x, z);
    pennellata(c, (x + m) * s, (z + m) * s, grande * (0.6 + r()) * s * (acqua ? 1.8 : 1), grande * 0.3 * s, acqua ? (r() - 0.5) * 0.3 : r() * TAU, terra(x, z, r()), r, 0.62);
  }
  // versioni sempre più piccole, per chi sta lontano
  const out: Tessuto[] = [];
  let da = k;
  for (let l = 0, w = n; l < 5; l++, w /= 2) {
    if (l) {
      const g = tela(w, w);
      const gc = g.getContext("2d", { willReadFrequently: true })!;
      gc.imageSmoothingQuality = "high";
      gc.drawImage(da, 0, 0, w, w);
      da = g;
    }
    out.push({ px: da.getContext("2d")!.getImageData(0, 0, w, w).data, n: w, m });
  }
  return out;
}

// ---------------------------------------------------------------- le piante --
export interface Pianta {
  x: number;
  z: number;
  /** alta così, nel mondo */
  h: number;
  img: HTMLCanvasElement;
  /** quanto si piega al vento, e la sua fase */
  molle: number;
  fase: number;
  /** di quanti pixel dell'immagine sta sotto terra (3) */
  giu?: number;
  /** da quanto dietro la prima figura va fuori fuoco col fondo (700): meno, per una parete che le sta alle spalle */
  sfuma?: number;
}

/** Un ciuffo d'erba, dipinto una volta. */
export function ciuffo(col: string, seme: number, fiore?: string): HTMLCanvasElement {
  const k = tela(150, 130);
  const c = contesto(k);
  const r = dado(seme);
  const fili = 11;
  for (let i = 0; i < fili; i++) {
    const a = (i / (fili - 1) - 0.5) * 1.5 + (r() - 0.5) * 0.3;
    const l = (60 + r() * 56) * (1 - 0.3 * Math.abs(a));
    const x0 = 75 + (r() - 0.5) * 50;
    const punta = r() < 0.6 ? mix(col, "#f6e6a0", 0.2 + r() * 0.35) : mix(col, "#35502f", r() * 0.35);
    const g = c.createLinearGradient(0, 128, 0, 128 - l);
    g.addColorStop(0, rgba(col, 0));
    g.addColorStop(0.25, rgba(col, 0.9));
    g.addColorStop(1, punta);
    c.fillStyle = g;
    const x1 = x0 + Math.sin(a) * l * 0.8;
    const y1 = 128 - l;
    c.fill(pennino(curva([[x0, 129], [lerp(x0, x1, 0.35), lerp(129, y1, 0.55)], [x1, y1]], 5), 7.5, [0.9, 0])!);
    if (fiore && i % 4 === 1) {
      for (let p = 0; p < 6; p++) {
        c.fillStyle = mix(fiore, "#ffffff", r() * 0.3);
        c.beginPath();
        c.ellipse(x1 + Math.cos((p / 6) * TAU) * 6, y1 + Math.sin((p / 6) * TAU) * 5, 5.4, 3.6, (p / 6) * TAU, 0, TAU);
        c.fill();
      }
      c.fillStyle = "#e9b23c";
      c.beginPath();
      c.arc(x1, y1, 3.4, 0, TAU);
      c.fill();
    }
  }
  return k;
}


// ----------------------------------------------------------------- il lume --
/** Un'immagine dipinta, come si vede con `e` di luce del fuoco. */
export function illumina(img: HTMLCanvasElement, l: Lume, e: number, su?: C): HTMLCanvasElement {
  const c = su ?? contesto(tela(img.width, img.height));
  const { width: w, height: h } = img;
  const k = tinge(l, e);
  c.globalCompositeOperation = "copy";
  c.drawImage(img, 0, 0);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = `rgb(${k.map((v) => Math.round(255 * clamp(v))).join(",")})`;
  c.fillRect(0, 0, w, h);
  const oltre = k.map((v) => Math.round(110 * clamp(v - 1)));
  if (oltre.some((v) => v > 0)) {
    c.globalCompositeOperation = "lighter";
    c.fillStyle = `rgb(${oltre.join(",")})`;
    c.fillRect(0, 0, w, h);
  }
  c.globalCompositeOperation = "destination-in";
  c.drawImage(img, 0, 0);
  c.globalCompositeOperation = "source-over";
  return c.canvas;
}

// ------------------------------------------------------------------ dipinge --
interface Posata {
  p: Pianta;
  x: number;
  y: number;
  k: number;
  d: number;
  /** quante figure le stanno dietro: si dipinge dopo di loro */
  strato: number;
}
const servizio = new Map<string, C>();
const aServizio = (nome: string, w: number, h: number): C => {
  let c = servizio.get(nome);
  if (!c || c.canvas.width !== w) servizio.set(nome, (c = tela(w, h).getContext("2d", { willReadFrequently: nome === "terra" || nome === "buio" })!));
  return c;
};
/** Guardando da `giro`, che direzione del mondo c'è a x del quadro. */
const direzione = (o: Obiettivo, x: number) => o.giro + Math.PI - Math.atan((x - 960) / o.lente);

type Corpi = Quadro3D["corpi"];
/** Dove va a finire l'ombra di un punto: [x, z, quanto si allarga]. */
type Getta = (x: number, y: number, z: number) => [number, number, number];
const dalSole = (sole: Quadro3D["sole"], quota: number): Getta => {
  const via = [-Math.sin(sole.giro) * sole.lunga, -Math.cos(sole.giro) * sole.lunga];
  return (x, y, z) => [x + via[0] * (y - quota), z + via[1] * (y - quota), 1];
};
/** Il buio sotto la pancia: dove c'è un fuoco le ombre lunghe le fa già lui, sul terreno. */
const SOTTO: Getta = (x, _y, z) => [x, z, 0.9];
/** Il fuoco è basso, ma l'ombra di chi gli sta davanti non va all'infinito: è come se stesse un poco più in alto. */
const dalLume = (l: Lume): Getta => (x, y, z) => {
  const k = l.alta / Math.max(l.alta * 0.3, l.alta - y);
  return [l.x + (x - l.x) * k, l.z + (z - l.z) * k, Math.sqrt(k)];
};
/** Le sagome in ombra a terra, in un quadro largo `w`. */
function sagomeInOmbra(corpi: Corpi, V: Proietta, getta: Getta, quota: number, g: number): Path2D {
  const disco = ([x, y, z, r]: readonly number[]): number[][] => {
    const [sx, sz, k] = getta(x, y, z);
    return Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * TAU;
      const q = V(sx + Math.cos(a) * r * k, quota, sz + Math.sin(a) * r * k);
      return [q.x * g, q.y * g, 0.01];
    });
  };
  const F = new Path2D();
  for (const { catene } of corpi)
    for (const T of catene)
      for (let L = T.filter((q) => q[1] + q[3] >= quota), i = 0; i + 1 < L.length; i++) F.addPath(new Forma().gusci([...disco(L[i]), ...disco(L[i + 1])]).p);
  return F;
}
/** Le ombre: ogni palla del corpo scende a terra lungo i raggi del sole; e sotto le zampe, e sotto la pancia, il buio di chi tocca. */
function gettaOmbre(c: C, corpi: Corpi, V: Proietta, getta: Getta, quota: number, forza: number, tocca = 0.34): void {
  const w = 640;
  const S = aServizio("ombre", w, 360);
  S.setTransform(1, 0, 0, 1, 0, 0);
  S.clearRect(0, 0, w, 360);
  const g = w / 1920;
  S.filter = getta === SOTTO ? "blur(6px)" : "blur(2.2px)";
  S.fillStyle = `rgba(58,52,92,${forza})`;
  S.fill(sagomeInOmbra(corpi, V, getta, quota, g));
  S.filter = "blur(4px)";
  S.fillStyle = `rgba(44,40,60,${tocca})`;
  for (const { catene } of corpi)
    for (const L of catene)
      for (const [x, y, z, r] of L)
        if (y + r >= quota && y - quota - r < 14) {
          const F = new Forma().poli(Array.from({ length: 14 }, (_, i) => {
            const q = V(x + Math.cos((i / 14) * TAU) * r * 1.12, quota, z + Math.sin((i / 14) * TAU) * r * 1.12);
            return [q.x * g, q.y * g];
          }));
          // la sfocatura costa quanto la tela che vede: le basta quella attorno alla zampa
          const [x0, y0, x1, y1] = [Math.floor(F.b[0]) - 20, Math.floor(F.b[1]) - 20, Math.ceil(F.b[2]) + 20, Math.ceil(F.b[3]) + 20];
          if (x1 < 0 || y1 < 0 || x0 > w || y0 > 360) continue;
          S.save();
          S.beginPath();
          S.rect(x0, y0, x1 - x0, y1 - y0);
          S.clip();
          S.fill(F.p);
          S.restore();
        }
  S.filter = "none";
  c.drawImage(S.canvas, 0, 0, 1920, 1080);
}
/** Un masso, tondo: il fianco, il piano di sopra, e le pennellate ferme sulla pietra che girano con lui. */
function sasso(c: C, m: Masso, { o, sole, corpi }: Quadro3D): void {
  const V = vista(o);
  const r = dado(m.seme);
  const fase = [r() * TAU, r() * TAU, r() * TAU];
  const bordo = (a: number) => 1 + 0.07 * Math.sin(2 * a + fase[0]) + 0.05 * Math.sin(3 * a + fase[1]) + 0.025 * Math.sin(7 * a + fase[2]);
  // di fianco è pancione: più largo a metà, stretto in cima
  const fianco = (a: number, u: number) => {
    const q = m.r * bordo(a) * (1 + 0.16 * Math.sin(Math.PI * Math.min(1, 0.25 + 0.75 * (1 - u))));
    return V(m.x + Math.sin(a) * q, m.h * u, m.z + Math.cos(a) * q);
  };
  const N = 56;
  const giro = (u: number) => Array.from({ length: N }, (_, i) => fianco((i / N) * TAU, u));
  const sagoma = new Forma().gusci([0, 0.25, 0.5, 0.75, 1].flatMap((u) => giro(u).map((q) => [q.x, q.y, 0.01])));
  const sopra = new Forma().poli(giro(1).map((q) => [q.x, q.y]));
  const chiaro = (a: number) => 0.5 + 0.5 * Math.cos(a - sole.giro);
  const pietra = (l: number, u: number) => mix(mix("#5f6a72", "#8f8f84", u), mix("#a8a08c", "#d9cba6", u), l);
  const centro = V(m.x, m.h * 0.5, m.z);
  c.save();
  c.fillStyle = pietra(0.35, 0.4);
  c.fill(sagoma.p);
  c.clip(sagoma.p);
  for (let i = 0; i < 420; i++) {
    const a = r() * TAU;
    const u = r();
    const [largo, col, storto] = [0.1 + 0.16 * r(), r(), (r() - 0.5) * 0.5];
    // guarda verso di noi?
    const f = clamp((Math.cos(a - o.giro) + 0.12) / 0.4);
    if (f <= 0) continue;
    const q = fianco(a, u);
    c.globalAlpha = 0.5 * f;
    c.fillStyle = pietra(clamp(chiaro(a) * 0.9 + 0.12 * u - 0.05), col);
    c.beginPath();
    c.ellipse(q.x, q.y, Math.max(3, m.r * largo * q.k * Math.max(0.25, Math.cos(a - o.giro))), m.h * 0.12 * q.k, storto, 0, TAU);
    c.fill();
  }
  // l'erba gli sta addosso in basso
  c.globalAlpha = 0.45;
  const g = c.createLinearGradient(0, V(m.x, m.h * 0.45, m.z).y, 0, fianco(o.giro, 0).y);
  g.addColorStop(0, "rgba(70,86,58,0)");
  g.addColorStop(1, "rgba(58,74,48,1)");
  c.fillStyle = g;
  c.fillRect(centro.x - 3000, centro.y - 2000, 6000, 4000);
  c.globalAlpha = 1;
  c.fillStyle = "#cfc4a2";
  c.fill(sopra.p);
  c.clip(sopra.p);
  for (let i = 0; i < 260; i++) {
    const a = r() * TAU;
    const d = m.r * 1.1 * Math.sqrt(r());
    const q = V(m.x + Math.sin(a) * d, m.h, m.z + Math.cos(a) * d);
    const muschio = Math.sin(a * 1.9 + m.seme * 0.17 + 1.3 * Math.sin(d * 0.0117)) * 0.6 + Math.sin(d * 0.0306 + a) * 0.4 > 0.55;
    c.globalAlpha = 0.42;
    c.fillStyle = muschio ? mix("#93994f", "#b7b266", r()) : mix("#b9ad8b", "#e6dab6", r());
    const l = m.r * (0.08 + 0.13 * r()) * q.k;
    c.beginPath();
    c.ellipse(q.x, q.y, l, Math.max(2, (l * o.alta) / q.d), 0, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
  // chi ci sta sopra ci fa ombra
  c.globalCompositeOperation = "multiply";
  gettaOmbre(c, corpi, V, dalSole(sole, m.h), m.h, sole.forza);
  c.restore();
}


/** Il terreno, punto per punto del quadro: il suo colore di giorno, quanta luce del fuoco ci arriva, se c'è; e riga per riga il velo e l'aria. */
interface Campi {
  col: Float64Array;
  luce: Float64Array;
  c: Uint8Array;
  velato: Float64Array;
  aria: Float64Array;
  /** il colore dell'aria, colonna per colonna */
  base: Float64Array;
}

/** Quanti gradini di luce hanno i ciuffi. */
const LUCI = 10;

export function creaMondo(M: Volume): { dietro(c: C, Q: Quadro3D, f: Fotogramma): void; davanti(c: C, Q: Quadro3D, f: Fotogramma): void } {
  let striscia: HTMLCanvasElement | undefined;
  let vicino: Tessuto[] | undefined;
  let lontano: Tessuto[] | undefined;
  let piante: Pianta[] | undefined;
  let base: number[] | undefined;
  let campi: Campi | undefined;
  const orizzonteDipinto = () => (striscia ??= M.orizzonte());
  const inStriscia = (a: number) => (((a - M.inizio) / TAU) % 1 + 1) % 1;
  /**
   * Quello che cambia solo se si muove la camera: se la camera sta ferma non si rifà. Del cielo si tiene l'immagine; del terreno,
   * che accanto a un fuoco cambia luce a ogni fotogramma, si tengono i conti di ogni punto. Conta la camera, non il fotogramma
   * di prima: lo stesso quadro viene uguale da qualunque parte si cominci.
   */
  const fermo = { cielo: "", dipinto: undefined as C | undefined, conti: "", terra: "", tela: undefined as C | undefined };
  const accese = new Map<HTMLCanvasElement, HTMLCanvasElement[]>();
  const accesa = (img: HTMLCanvasElement, l: Lume, e: number): HTMLCanvasElement => {
    let v = accese.get(img);
    if (!v) accese.set(img, (v = []));
    const n = Math.round(clamp(e) * LUCI);
    return (v[n] ??= illumina(img, l, n / LUCI));
  };

  /** La base e il cielo: ridipinti se la camera si è mossa, se no presi com'erano. `c` è tutta da coprire. */
  function lassu(c: C, o: Obiettivo, su: number): void {
    const { width: w, height: h } = c.canvas;
    const chiave = [w, o.giro, o.lente, su].join();
    const nuovo = (d: C) => {
      d.fillStyle = M.base;
      d.fillRect(0, 0, 1920, 1080);
      cielo(d, o, su);
    };
    // la prima volta si dipinge al suo posto: se la camera gira, tenerne una copia non serve a nessuno
    if (fermo.cielo !== chiave) {
      fermo.cielo = chiave;
      if (fermo.dipinto) fermo.dipinto.canvas.dataset.di = "";
      return nuovo(c);
    }
    if (fermo.dipinto?.canvas.width !== w) fermo.dipinto = contesto(tela(w, h));
    const D = fermo.dipinto!;
    if (D.canvas.dataset.di !== chiave) {
      aSchermo(D, () => nuovo(D));
      D.canvas.dataset.di = chiave;
    }
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(D.canvas, 0, 0);
    c.restore();
  }

  function cielo(c: C, o: Obiettivo, su: number): void {
    const S = orizzonteDipinto();
    const passo = 16;
    const perRad = PW / TAU;
    for (let x = 0; x < 1920; x += passo) {
      // guardando verso il fondo, la destra del quadro gira all'indietro
      const u0 = inStriscia(direzione(o, x)) * PW;
      const u1 = inStriscia(direzione(o, x + passo)) * PW;
      const largo = (((u0 - u1) % PW) + PW) % PW;
      const t = Math.atan((x + passo / 2 - 960) / o.lente);
      const alto = o.lente / Math.cos(t) / perRad;
      c.save();
      c.beginPath();
      c.rect(x, 0, passo + 0.6, 1080);
      c.clip();
      // l'angolo cresce verso sinistra: la striscia si specchia
      c.translate(x + passo, su);
      c.scale(-passo / largo, alto);
      c.drawImage(S, u1 - 2, 0, largo + 4, PH, -2, -OR, largo + 4, PH);
      if (u1 + largo > PW) c.drawImage(S, 0, 0, largo + 4, PH, PW - u1, -OR, largo + 4, PH);
      c.restore();
    }
  }

  function suolo(c: C, Q: Quadro3D, su: number): void {
    const { o, lume } = Q;
    vicino ??= dipingiTerra(M, 4096, 2700, 70000, 62);
    lontano ??= dipingiTerra(M, 2048, 17000, 26000, 420);
    if (!base) {
      const q = contesto(tela(256, 1));
      q.drawImage(orizzonteDipinto(), 0, OR + 6, PW, 40, 0, 0, 256, 1);
      base = [...q.getImageData(0, 0, 256, 1).data];
    }
    const w = 1120;
    const h = 630;
    const t = (fermo.tela ??= tela(w, h).getContext("2d", { willReadFrequently: true })!);
    const camera = [o.giro, o.lontana, o.alta, o.mira, o.guarda, o.lente, lume && [lume.x, lume.z, lume.raggio]].join();
    const chiave = lume ? JSON.stringify([camera, lume, Q.corpi]) : camera;
    if (fermo.terra !== chiave) {
      fermo.terra = chiave;
      const q = 1920 / w;
      const T = (campi ??= { col: new Float64Array(w * h * 3), luce: new Float64Array(w * h), c: new Uint8Array(w * h), velato: new Float64Array(h), aria: new Float64Array(h), base: new Float64Array(w * 3) });
      if (fermo.conti !== camera) {
        fermo.conti = camera;
        conta(T, o, su, w, h, lume);
      }
      // dove i corpi fermano la luce del fuoco
      let buio: Uint8ClampedArray | undefined;
      if (lume) {
        const B = aServizio("buio", w, h);
        B.setTransform(1, 0, 0, 1, 0, 0);
        B.clearRect(0, 0, w, h);
        B.filter = "blur(5px)";
        B.fill(sagomeInOmbra(Q.corpi, vista(o), dalLume(lume), 0, w / 1920));
        B.filter = "none";
        buio = B.getImageData(0, 0, w, h).data;
      }
      const I = t.createImageData(w, h);
      const D = I.data;
      for (let j = Math.max(0, Math.floor(su / q)); j < h; j++) {
        const aria = T.aria[j];
        for (let i = 0, k = j * w; i < w; i++, k++) {
          if (!T.c[k]) continue;
          const e = k * 4;
          const acceso = lume && buio ? lume.forza * T.luce[k] * (1 - (0.92 * buio[e + 3]) / 255) : 0;
          for (let n = 0; n < 3; n++) {
            let col = T.col[k * 3 + n];
            if (lume) col *= lume.buio[n] + lume.caldo[n] * acceso;
            D[e + n] = lerp(col, T.base[i * 3 + n], aria);
          }
          D[e + 3] = T.velato[j];
        }
      }
      t.putImageData(I, 0, 0);
    }
    c.drawImage(t.canvas, 0, 0, w, h, 0, 0, 1920, 1080);
  }

  /** Per ogni punto del quadro: che pezzo di terreno ci cade, di che colore, e quanta aria c'è in mezzo. Dipende solo dalla camera. */
  function conta(T: Campi, o: Obiettivo, su: number, w: number, h: number, lume?: Lume): void {
    const q = 1920 / w;
    const cs = Math.cos(o.giro);
    const sn = Math.sin(o.giro);
    T.c.fill(0);
    // il colore dell'aria laggiù, fra un campione e l'altro: preso a gradini farebbe strisce in piedi
    for (let i = 0; i < w; i++) {
      const bu = inStriscia(direzione(o, (i + 0.5) * q)) * 256 + 255.5;
      const b = ((bu | 0) % 256) * 4;
      const b2 = (((bu | 0) + 1) % 256) * 4;
      for (let n = 0; n < 3; n++) T.base[i * 3 + n] = lerp(base![b + n], base![b2 + n], bu % 1);
    }
    /** La grandezza del tessuto che va bene a quella distanza. */
    const taglia = (V: Tessuto[], passo: number) => V[clamp(Math.floor(Math.log2(Math.max(1, (passo * V[0].n) / (2 * V[0].m)))), 0, V.length - 1)];
    const prende = ({ px, n, m }: Tessuto, x: number, z: number, out: Float64Array): boolean => {
      if (Math.abs(x) > m - 8 || Math.abs(z) > m - 8) return false;
      const fx = ((x + m) / (2 * m)) * n - 0.5;
      const fz = ((z + m) / (2 * m)) * n - 0.5;
      const ix = clamp(fx | 0, 0, n - 2);
      const iz = clamp(fz | 0, 0, n - 2);
      const ax = fx - ix;
      const az = fz - iz;
      const p = (iz * n + ix) * 4;
      const p2 = p + n * 4;
      for (let j = 0; j < 3; j++) out[j] = (px[p + j] * (1 - ax) + px[p + 4 + j] * ax) * (1 - az) + (px[p2 + j] * (1 - ax) + px[p2 + 4 + j] * ax) * az;
      return true;
    };
    const A = new Float64Array(3);
    const B = new Float64Array(3);
    for (let j = Math.max(0, Math.floor(su / q)); j < h; j++) {
      const y = (j + 0.5) * q - su;
      if (y <= 0.5) continue;
      const d = (o.alta * o.lente) / y;
      const zv = o.lontana - d;
      const passo = (d / o.lente) * q;
      const lungo = (passo * d) / o.alta; // di quanto si allunga in profondità
      const p = Math.sqrt(passo * lungo);
      const qui = taglia(vicino!, p);
      const laggiu = taglia(lontano!, p);
      // all'orizzonte la terra si scioglie nel dipinto, che lì sotto continua: niente riga
      T.velato[j] = 255 * liscio(clamp(y / 90));
      T.aria[j] = 1 - Math.exp(-Math.max(0, d - 1800) / 9000);
      for (let i = 0, k = j * w; i < w; i++, k++) {
        const xv = (((i + 0.5) * q - 960) * d) / o.lente;
        const x = o.mira[0] + xv * cs + zv * sn;
        const z = o.mira[1] - xv * sn + zv * cs;
        const v = clamp((2600 - Math.max(Math.abs(x), Math.abs(z))) / 500);
        const ok = v > 0 && prende(qui, x, z, A);
        if ((!ok || v < 1) && !prende(laggiu, clamp(x, -16900, 16900), clamp(z, -16900, 16900), B)) continue;
        for (let n = 0; n < 3; n++) T.col[k * 3 + n] = ok ? (v < 1 ? lerp(B[n], A[n], v) : A[n]) : B[n];
        T.c[k] = 1;
        if (lume) T.luce[k] = arriva({ ...lume, forza: 1 }, x, z);
      }
    }
  }

  /** Le stesse piante servono dietro, in mezzo e davanti alle figure: si cercano una volta per quadro. */
  let viste: { chiave: string; P: Posata[] } | undefined;
  function visibili(Q: Quadro3D): readonly Posata[] {
    const chiave = JSON.stringify([Q.o, Q.corpi, Q.massi]);
    if (viste?.chiave !== chiave) viste = { chiave, P: cerca(Q) };
    return viste.P;
  }
  function cerca({ o, corpi, massi }: Quadro3D): Posata[] {
    piante ??= M.piante();
    const V = vista(o);
    const figure = corpi.map((q) => V(q.x, 0, q.z).d);
    const out: Posata[] = [];
    for (const p of piante) {
      const v = V(p.x, 0, p.z);
      if (v.d < 240) continue;
      const alto = p.h * v.k;
      const largo = (alto * p.img.width) / p.img.height;
      if (alto < 5 || v.x < -largo || v.x > 1920 + largo || v.y - alto > 1090) continue;
      // sotto i corpi l'erba non c'è
      if (p.molle > 0 && corpi.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 0.62 * q.largo)) continue;
      if (massi.some((m) => Math.hypot(p.x - m.x, p.z - m.z) < m.r * 1.12)) continue;
      out.push({ p, ...v, strato: figure.filter((d) => d > v.d).length });
    }
    return out.sort((a, b) => b.d - a.d);
  }

  function pianta(c: C, { p, x, y, k }: Posata, f: Fotogramma, { corpi, lume }: Quadro3D): void {
    const t = f.mondo;
    const soffio = p.molle * (0.5 * Math.sin(t * 1.5 + p.x * 0.004 + p.z * 0.003) + 0.35 * Math.sin(t * 2.7 + p.fase) + 0.25);
    // accanto alle zampe l'erba è bassa
    const vicina = p.molle > 0 ? Math.min(1, ...corpi.map((q) => clamp(0.35 + (Math.hypot(p.x - q.x, p.z - q.z) / q.largo - 0.62) * 0.9))) : 1;
    const s = (p.h * k) / p.img.height;
    c.save();
    c.transform(s, 0, -soffio * s, s * vicina, x, y);
    // da troppo vicino si scioglie, invece di passare di colpo
    if (p.h * k > 260 && p.molle > 0.1) c.globalAlpha = clamp(1.6 - (p.h * k) / 430);
    // di notte l'erba lontana si perde nell'aria, come il terreno
    if (lume && p.molle > 0) c.globalAlpha *= clamp((p.h * k - 5) / 16);
    c.drawImage(lume ? accesa(p.img, lume, arriva(lume, p.x, p.z)) : p.img, -p.img.width / 2, -p.img.height + (p.giu ?? 3));
    c.restore();
  }

  function ombre(c: C, { o, sole, corpi, massi, lume }: Quadro3D): void {
    const sassi = massi.map((m) => ({ x: m.x, z: m.z, largo: m.r, catene: [[[m.x, 0, m.z, m.r * 1.1], [m.x, m.h * 0.75, m.z, m.r * 0.95]]] as Corpi[0]["catene"] }));
    c.save();
    c.globalCompositeOperation = "multiply";
    gettaOmbre(c, [...corpi, ...sassi], vista(o), lume ? SOTTO : dalSole(sole, 0), 0, lume ? 0.4 : sole.forza, lume ? 0.62 : 0.34);
    c.restore();
  }
  /** Piante, massi e oggetti di uno strato, dal più lontano. */
  function strato(c: C, Q: Quadro3D, f: Fotogramma, P: readonly Posata[]): void {
    const V = vista(Q.o);
    const d = Q.corpi.map((q) => V(q.x, 0, q.z).d);
    const luce = (x: number, z: number) => (Q.lume ? arriva(Q.lume, x, z) : 1);
    const cose = [
      ...Q.massi.map((m) => {
        // chi ci sta sopra gli sta sempre davanti
        const sopra = Q.corpi.findIndex((q) => Math.hypot(q.x - m.x, q.z - m.z) < m.r * 1.2);
        const dm = V(m.x, 0, m.z).d;
        const n = d.filter((v) => v > dm).length;
        return { d: dm, n: sopra < 0 ? n : Math.min(n, sopra), fai: () => sasso(c, m, Q) };
      }),
      ...(M.oggetti ?? []).map((q) => {
        const dq = V(q.x, 0, q.z).d;
        return { d: dq, n: d.filter((v) => v > dq).length, fai: () => q.dipingi(c, { V, Q, luce }, f) };
      }),
    ].filter((q) => q.n === Q.strato && q.d > 300);
    let i = 0;
    for (const s of cose.sort((a, b) => b.d - a.d)) {
      for (; i < P.length && P[i].d > s.d; i++) pianta(c, P[i], f, Q);
      s.fai();
    }
    for (; i < P.length; i++) pianta(c, P[i], f, Q);
  }

  return {
    dietro(c, Q, f) {
      const { o } = Q;
      const su = orizzonte(o);
      const V = vista(o);
      const P = visibili(Q).filter((p) => p.strato === 0);
      const prima = Math.min(...Q.corpi.map((q) => V(q.x, 0, q.z).d));
      const oltre = (p: Posata) => p.d > prima + (p.p.sfuma ?? 700);
      const lontane = (B: C) => {
        lassu(B, o, su);
        suolo(B, Q, su);
        M.lontano?.(B, { V, Q }, f);
        for (const p of P) if (oltre(p)) pianta(B, p, f, Q);
      };
      aSchermo(c, () => {
        if (Q.sfoca > 0.2) {
          const B = aServizio("fondo", 960, 540);
          aSchermo(B, () => lontane(B));
          // sfocando, i bordi diventano un poco trasparenti: sotto ci va lo stesso fondo, se no traspare il fotogramma di prima
          const orlo = Math.ceil(3 * Q.sfoca);
          for (const [x, y, w, h] of [[0, 0, 1920, orlo], [0, 1080 - orlo, 1920, orlo], [0, 0, orlo, 1080], [1920 - orlo, 0, orlo, 1080]]) c.drawImage(B.canvas, x / 2, y / 2, w / 2, h / 2, x, y, w, h);
          // un filo più grande: la sfocatura non deve scoprire i bordi
          c.filter = `blur(${(Q.sfoca * c.canvas.width) / 1920}px)`;
          c.drawImage(B.canvas, -8, -4.5, 1936, 1089);
          c.filter = "none";
        } else lontane(c);
        ombre(c, Q);
        strato(c, Q, f, P.filter((p) => !oltre(p)));
      });
    },
    davanti(c, Q, f) {
      const V = vista(Q.o);
      aSchermo(c, () => {
        strato(c, Q, f, visibili(Q).filter((p) => p.strato === Q.strato));
        if (Q.strato >= Q.corpi.length) M.aria?.(c, { V, Q }, f);
      });
    },
  };
}

/** Un quadro 1920×1080, qualunque sia la camera di chi chiama. */
export function aSchermo(c: C, fai: () => void): void {
  const k = c.canvas.width / 1920;
  c.save();
  c.setTransform(k, 0, 0, k, 0, 0);
  fai();
  c.restore();
}
