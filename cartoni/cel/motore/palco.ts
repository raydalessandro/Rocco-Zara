// cartoni/cel/motore/palco.ts — dal fotogramma (dati) al quadro dipinto.
//
// Con `f.peso` (motore/peso.ts, terreno.ts) sotto le figure ci sono le loro ombre vere e il terreno cede.
//
// L'ordine: strati del luogo per parallasse (con le cose lontane in mezzo) → riflessi
// nell'acqua → ombre a terra → figure, ognuna sulla sua tela col filo di luce → cose davanti, erba,
// ciuffi sfocati → aria (raggi, polline) → tinta e alone della luce → morbidezza
// e bordi → velo → titoli. Gira solo nel browser.

import type { Appoggio, Attore, Camera, Fotogramma, Inserto, Luce, Luogo, OmbraATerra, Penna, PesoFigura, Pupazzo, Riflesso, Strato, Suolo, TitoloInQuadro } from "./contratti";
import { FONT } from "../../motore/didascalie";
import { contesto, tela } from "./inchiostro";
import { ADDOSSO } from "./luci";
import { TAU, clamp, dado, lerp, mix, rgba } from "./numeri";
import { Colori, affonda, coloreOmbra, contatto, orma, perColore, piediDallaSagoma, portata, sotto, sottoIlCorpo } from "./terreno";

const W = 1920;
const H = 1080;
/** quanto si accorcia una figura riflessa nell'acqua */
const SCHIACCIA = 0.9;
/** la tela delle ombre a terra: piccola, tanto sono morbide */
const OMBRE = { w: 640, h: 360 };
/** la sagoma di una figura per la sua ombra: vede il doppio del quadro, così chi è a metà fuori ha l'ombra intera */
const SAGOMA = { w: 720, h: 405, largo: 2 };
/** l'alone della luce si fa a metà misura: è tutto sfumato */
const ALONE = { w: 960, h: 540 };
const DURO: Suolo = { tipo: "duro" };

/** Una figura a terra, pronta da posare: la sua sagoma e dove tocca. */
interface Posata {
  sagoma: CanvasRenderingContext2D;
  /** quanto è alta (px del mondo) */
  alta: number;
  /** dove sta sulla tela, col margine per l'inchiostro e il filo di luce: x, y, larga, alta (px veri) */
  dove: Riquadro;
}
type Riquadro = readonly [number, number, number, number];

/** I disegni che servono, per nome (li mette insieme gira.ts, dalle cartelle). */
export interface Disegni {
  cast: Record<string, Pupazzo>;
  luoghi: Record<string, Luogo>;
  inserti: Record<string, Inserto>;
}

interface Dipinto {
  id: string;
  p: number;
  deriva: number;
  nitido: HTMLCanvasElement;
  sfocato: HTMLCanvasElement;
  vivo?: Strato["vivo"];
}

const POLLINE = (() => {
  const r = dado(19);
  return Array.from({ length: 60 }, () => [r() * 2100, r() * 1080, r() * TAU, 0.6 + r() * 1.6, 12 + r() * 26]);
})();

export class Palco {
  private readonly X: CanvasRenderingContext2D;
  private readonly figura: CanvasRenderingContext2D;
  private readonly filo: CanvasRenderingContext2D;
  private readonly maschera: CanvasRenderingContext2D;
  private readonly piccola: CanvasRenderingContext2D;
  /** solo col peso: le ombre a terra, e una sagoma per figura */
  private ombre?: CanvasRenderingContext2D;
  private readonly sagome: CanvasRenderingContext2D[] = [];
  /** la maschera delle sagome, della loro misura: i pupazzi si fidano che le due tele siano uguali */
  private mascherina?: CanvasRenderingContext2D;
  private readonly tinte = new Map<Dipinto, Colori>();
  /** l'alone, e la sagoma di tutte le figure del quadro: si fanno solo se la luce ha un alone */
  private alone?: { velo: CanvasRenderingContext2D; figure: CanvasRenderingContext2D };
  /** il quadro che esce in una dissolvenza: si fa solo se serve */
  private uscente?: CanvasRenderingContext2D;
  private readonly dipinti = new Map<string, Dipinto[]>();
  private readonly ciuffi = new Map<string, HTMLCanvasElement | null>();
  /** pixel veri per pixel del quadro 1920×1080 */
  private readonly k: number;

  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly disegni: Disegni,
  ) {
    this.k = canvas.width / W;
    const nuova = () => contesto(tela(canvas.width, canvas.height));
    this.X = contesto(canvas);
    this.figura = nuova();
    this.filo = nuova();
    this.maschera = nuova();
    this.piccola = contesto(tela(480, 270));
  }

  private luogo(id: string): Luogo {
    const l = this.disegni.luoghi[id];
    if (!l) throw new Error(`luogo sconosciuto: ${id}`);
    return l;
  }

  /** Dipinge gli strati di un luogo sotto una luce, una volta sola. */
  prepara(f: Pick<Fotogramma, "luogo" | "fondale" | "cielo">): Dipinto[] {
    const chiave = `${f.luogo}/${f.fondale}/${f.cielo}`;
    let d = this.dipinti.get(chiave);
    if (!d) {
      const L = this.luogo(f.luogo);
      d = L.strati.map((s) => {
        const nitido = s.dipingi(f.fondale, f.cielo);
        const sfocato = tela(nitido.width / 2, nitido.height / 2);
        const c = contesto(sfocato);
        c.filter = "blur(5px)";
        c.drawImage(nitido, 0, 0, sfocato.width, sfocato.height);
        // uno strato che gira si sfoca anche a cavallo del bordo, se no nella giunta si vede una riga
        if (s.deriva) for (const x of [-sfocato.width, sfocato.width]) c.drawImage(nitido, x, 0, sfocato.width, sfocato.height);
        return { id: s.id, p: s.p, deriva: s.deriva ?? 0, nitido, sfocato, vivo: s.vivo?.bind(s) };
      });
      this.dipinti.set(chiave, d);
      this.ciuffi.set(f.luogo, L.primoPiano?.() ?? null);
    }
    return d;
  }

  /** Coordinate di schermo (1920×1080). */
  private schermo(c: CanvasRenderingContext2D): void {
    c.setTransform(this.k, 0, 0, this.k, 0, 0);
  }
  /** Coordinate del mondo viste dalla camera, a una parallasse data. */
  private mondo(c: CanvasRenderingContext2D, cam: Camera, L: Luogo, p = 1): void {
    const m = L.misura;
    const z = p === 1 ? cam.z : m.z0 * Math.pow(cam.z / m.z0, p);
    const x = lerp(m.cx, cam.x, p);
    const y = lerp(m.cy, cam.y, p);
    const { k } = this;
    c.setTransform(z * k, 0, 0, z * k, (W / 2 - x * z) * k, (H / 2 - y * z) * k);
  }

  private strato(s: Dipinto, f: Fotogramma, L: Luogo): void {
    const m = L.misura;
    const z = Math.max(m.zMin, m.z0 * Math.pow(f.camera.z / m.z0, s.p));
    const hw = W / 2 / z;
    const hh = H / 2 / z;
    const dx = s.deriva ? f.mondo * s.deriva + f.nuvole : 0;
    // le nuvole girano: lo strato si ripete, così la deriva non finisce mai contro il bordo
    const mod = (v: number) => ((v % m.w) + m.w) % m.w;
    const cx = s.deriva ? mod(lerp(m.cx, f.camera.x, s.p) - dx - hw) + hw : clamp(lerp(m.cx, f.camera.x, s.p), hw, m.w - hw);
    const cy = clamp(lerp(m.cy, f.camera.y, s.p), hh, m.h - hh);
    const img = f.fuoco === "figure" || (f.fuoco === "terra" && s.p < 1) ? s.sfocato : s.nitido;
    const ix = img.width / m.w;
    const iy = img.height / m.h;
    this.schermo(this.X);
    this.X.drawImage(img, (cx - hw) * ix, (cy - hh) * iy, 2 * hw * ix, 2 * hh * iy, 0, 0, W, H);
    if (s.deriva && cx + hw > m.w) this.X.drawImage(img, (cx - hw - m.w) * ix, (cy - hh) * iy, 2 * hw * ix, 2 * hh * iy, 0, 0, W, H);
  }

  /**
   * Disegna un personaggio, da solo, sulla tela delle figure. Con `acqua` lo mette dove, girando
   * poi la tela sottosopra, cade il suo riflesso: chi disegna i pezzi vuole sempre il mondo dritto.
   */
  private figurina(a: Attore, f: Fotogramma, L: Luogo, w: number, acqua?: number, inclina = 0): void {
    const pu = this.disegni.cast[a.chi];
    if (!pu) throw new Error(`personaggio sconosciuto: ${a.chi}`);
    const F = this.figura;
    F.setTransform(1, 0, 0, 1, 0, 0);
    F.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.mondo(F, f.camera, L);
    F.save();
    if (acqua !== undefined) {
      const { x, y, z } = f.camera;
      const { k } = this;
      F.setTransform(z * k, 0, 0, z * k * SCHIACCIA, (W / 2 - x * z) * k, (H / 2 - (acqua * (1 + SCHIACCIA) - y) * z) * k);
      F.beginPath();
      F.rect(-1e5, -1e5, 2e5, acqua + 1e5);
      F.clip();
    }
    // il pendio: le zampe seguono il terreno e le gambe restano dritte
    if (inclina) F.transform(1, inclina, 0, 1, 0, -inclina * a.x);
    if (a.finoA !== undefined) {
      F.beginPath();
      F.rect(-1e5, -1e5, 2e5, a.finoA + 1e5);
      F.clip();
    }
    pu.disegna(this.penna(F, f.luce, w), { x: a.x, y: a.y, s: pu.scala * (a.scala ?? 1), t: f.q }, a.posa);
    F.restore();
  }

  /** L'immagine nell'acqua: niente filo di luce, i bordi che si perdono, un tremolio a strisce. */
  private riflesso(a: Attore, r: Riflesso, f: Fotogramma, L: Luogo, w: number): void {
    const forza = clamp(r.forza ?? 0.75);
    if (forza <= 0) return;
    this.figurina(a, f, L, w, r.y);
    const { figura: F, filo: R, X, k } = this;
    const { width: pw, height: ph } = this.canvas;
    const { z, y: cy } = f.camera;
    const sfuma = clamp(r.sfuma);
    R.save();
    if (r.y !== undefined) R.setTransform(1, 0, 0, -1, 0, ph);
    // dentro si sfoca poco, sui bordi molto: si perde il contorno prima della faccia
    R.globalCompositeOperation = "copy";
    R.filter = sfuma > 0 ? `blur(${sfuma * 7 * z * k}px)` : "none";
    R.drawImage(F.canvas, 0, 0);
    if (sfuma > 0) {
      R.globalCompositeOperation = "destination-in";
      for (const q of [26, 14]) {
        R.filter = `blur(${sfuma * q * z * k}px)`;
        R.drawImage(F.canvas, 0, 0);
      }
    }
    R.restore();
    const onda = clamp(r.onda ?? 0.25) * 16 * z * k;
    const passo = Math.max(1, Math.round(3 * k));
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.globalAlpha = forza;
    for (let y = 0; y < ph; y += passo) {
      // le onde stanno nel mondo, non sullo schermo: se la camera si muove restano al loro posto
      const q = cy + (y / k - H / 2) / z;
      const dx = onda * (Math.sin(q * 0.05 + f.mondo * 1.5) * 0.65 + Math.sin(q * 0.117 - f.mondo * 2.3) * 0.35);
      const h = Math.min(passo, ph - y);
      X.drawImage(R.canvas, 0, y, pw, h, dx, y, pw, h);
    }
    X.globalAlpha = 1;
  }

  // -------------------------------------------------------------- il peso --
  /** Le sagome di chi è a terra, e le zampe di chi non le dichiara. Prima degli strati: l'erba deve saperlo. */
  private posa(f: Fotogramma, w: number): (Posata | null)[] {
    const P = f.peso;
    if (!P) return [];
    return f.attori.map((a, n) => {
      const p = P.figure[n];
      const pu = this.disegni.cast[a.chi];
      if (!p?.aTerra || !pu) return null;
      const S = (this.sagome[n] ??= tela(SAGOMA.w, SAGOMA.h).getContext("2d", { willReadFrequently: true })!);
      const { x, y, z } = f.camera;
      const k = (z * SAGOMA.w) / (W * SAGOMA.largo);
      const [ox, oy] = [SAGOMA.w / 2 - x * k, SAGOMA.h / 2 - y * k];
      S.setTransform(1, 0, 0, 1, 0, 0);
      S.clearRect(0, 0, SAGOMA.w, SAGOMA.h);
      S.setTransform(k, 0, 0, k, ox, oy);
      S.save();
      if (p.inclina) S.transform(1, p.inclina, 0, 1, 0, -p.inclina * a.x);
      pu.disegna({ c: S, maschera: (this.mascherina ??= contesto(tela(SAGOMA.w, SAGOMA.h))), luce: f.luce, w }, { x: a.x, y: a.y, s: pu.scala * (a.scala ?? 1), t: f.q }, a.posa);
      S.restore();
      const px = S.getImageData(0, 0, SAGOMA.w, SAGOMA.h).data;
      const visti = piediDallaSagoma(px, SAGOMA.w, SAGOMA.h);
      p.appoggi ??= visti.appoggi.map((q) => ({ x: (q.x - ox) / k, y: (q.y - oy) / k, r: q.r / k, carico: q.carico }));
      return { sagoma: S, alta: visti.alto / k, dove: this.riquadro(px, f.camera.z) };
    });
  }

  /** Il riquadro della figura sulla tela vera, letto dalla sagoma: fuori di lì non c'è niente da ricalcare. */
  private riquadro(px: Uint8ClampedArray, z: number): Riquadro {
    let [x0, y0, x1, y1] = [SAGOMA.w, SAGOMA.h, -1, -1];
    for (let y = 0, i = 3; y < SAGOMA.h; y++)
      for (let x = 0; x < SAGOMA.w; x++, i += 4)
        if (px[i]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          y1 = y;
        }
    const { width: pw, height: ph } = this.canvas;
    // la sagoma vede `largo` volte il quadro, col centro nello stesso punto
    const q = (SAGOMA.largo * pw) / SAGOMA.w;
    const og = 2 * q + (8 + z * 4) * this.k;
    const X = (v: number) => (v - SAGOMA.w / 2) * q + pw / 2;
    const Y = (v: number) => (v - SAGOMA.h / 2) * q + ph / 2;
    const [a, b] = [Math.max(0, Math.floor(X(x0) - og)), Math.max(0, Math.floor(Y(y0) - og))];
    return [a, b, Math.max(0, Math.min(pw, Math.ceil(X(x1 + 1) + og)) - a), Math.max(0, Math.min(ph, Math.ceil(Y(y1 + 1) + og)) - b)];
  }

  /** Il riquadro di quello che c'è su una tela, al pixel: fuori di lì è vuota. */
  private occupa(c: CanvasRenderingContext2D): Riquadro {
    const { width: w, height: h } = this.canvas;
    const px = new Uint32Array(c.getImageData(0, 0, w, h).data.buffer);
    const piena = (y: number) => {
      for (let i = y * w, fine = i + w; i < fine; i++) if (px[i]) return true;
      return false;
    };
    let [y0, y1] = [0, h - 1];
    while (y0 < h && !piena(y0)) y0++;
    if (y0 === h) return [0, 0, 0, 0];
    while (!piena(y1)) y1--;
    let [x0, x1] = [w, -1];
    for (let y = y0; y <= y1; y++) {
      const r = y * w;
      for (let x = 0; x < x0; x++) if (px[r + x]) x0 = x;
      for (let x = w - 1; x > x1; x--) if (px[r + x]) x1 = x;
    }
    return [x0, y0, x1 + 1 - x0, y1 + 1 - y0];
  }

  private suolo(L: Luogo, x: number, y: number): Suolo {
    return (typeof L.suolo === "function" ? L.suolo(x, y) : L.suolo) ?? DURO;
  }

  /** I colori di uno strato dipinto, letti una volta. */
  private coloriDi(d: Dipinto): Colori {
    let t = this.tinte.get(d);
    if (!t) {
      const c = tela(160, 90).getContext("2d", { willReadFrequently: true })!;
      c.imageSmoothingQuality = "high";
      c.drawImage(d.sfocato, 0, 0, 160, 90);
      this.tinte.set(d, (t = new Colori(c.getImageData(0, 0, 160, 90).data, 160, 90)));
    }
    return t;
  }
  /** Di che colore è il terreno in un punto del mondo. */
  private coloreSuolo(strati: readonly Dipinto[], L: Luogo, x: number, y: number): string {
    for (const d of [...strati].reverse()) {
      if (d.p !== 1) continue;
      const c = this.coloriDi(d).a(x / L.misura.w, y / L.misura.h);
      if (c) return c;
    }
    return "#8a8a80";
  }

  /** Le ombre a terra: quella portata, che si allunga via dalla luce, e il buio sotto ogni zampa. */
  private ombreVere(f: Fotogramma, L: Luogo, posate: readonly (Posata | null)[]): void {
    const { X } = this;
    const O = (this.ombre ??= contesto(tela(OMBRE.w, OMBRE.h)));
    const { x, y, z } = f.camera;
    const k = (z * OMBRE.w) / W;
    const { lunga, forza, morbida } = portata(f.luce);
    const vicino = f.fuoco === "figure" ? 1.6 : 1;
    O.setTransform(1, 0, 0, 1, 0, 0);
    O.clearRect(0, 0, OMBRE.w, OMBRE.h);
    const nelMondo = () => O.setTransform(k, 0, 0, k, OMBRE.w / 2 - x * k, OMBRE.h / 2 - y * k);
    f.attori.forEach((a, n) => {
      const q = posate[n];
      const p = f.peso!.figure[n];
      if (!q) return;
      const piedi = p.appoggi ?? [];
      if (forza > 0 && piedi.length) {
        // la figura si sdraia a terra girando attorno alla linea delle sue zampe
        const peso = piedi.reduce((s, v) => s + v.carico * v.r, 0) || 1;
        const base = piedi.reduce((s, v) => s + (v.y - p.inclina * (v.x - a.x)) * v.carico * v.r, 0) / peso;
        const di = -f.luce.lato * lunga;
        const giu = 0.13 + 0.13 * lunga;
        const m = p.inclina;
        nelMondo();
        // h = quanto un punto sta sopra la linea; va in (x + di·h, linea(x + di·h) + giu·h)
        // linea(x) = base + m·(x − a.x);  h = linea(x) − y
        const h0 = base - m * a.x;
        O.transform(1 + di * m, m + m * di * m + giu * m, -di, -m * di - giu, di * h0, h0 + m * di * h0 + giu * h0);
        const ks = (z * SAGOMA.w) / (W * SAGOMA.largo);
        O.globalAlpha = forza;
        O.filter = `blur(${((3 + 16 * morbida) * vicino * k * Math.max(0.35, q.alta / 700)).toFixed(2)}px)`;
        O.drawImage(q.sagoma.canvas, x - SAGOMA.w / 2 / ks, y - SAGOMA.h / 2 / ks, SAGOMA.w / ks, SAGOMA.h / ks);
        O.filter = "none";
        O.globalAlpha = 1;
      }
    });
    // qui conta solo quanto è fitta: il colore si dà alla fine, uno per tutte
    nelMondo();
    f.peso!.figure.forEach((p, n) => {
      if (!posate[n] || !p.appoggi) return;
      sottoIlCorpo(O, p.appoggi);
      for (const v of p.appoggi) contatto(O, v);
    });
    if (f.peso!.terreno) this.senzaOmbra(L);
    this.oltreLOrlo(L);
    this.tingiOmbre(coloreOmbra(f.luce));
    this.schermo(X);
    X.save();
    X.globalCompositeOperation = "multiply";
    X.drawImage(O.canvas, 0, 0, W, H);
    X.restore();
  }

  /** Tra un sasso e l'altro, e sopra il loro dorso, non c'è niente su cui cada un'ombra. */
  private senzaOmbra({ tratti, terra }: Luogo): void {
    if (!tratti) return;
    const O = this.ombre!;
    O.save();
    O.globalCompositeOperation = "destination-out";
    for (let n = 1; n < tratti.length; n++) {
      const [da, a] = [tratti[n - 1].a, tratti[n].da];
      if (a - da < 20) continue; // due gradini accostati: tra loro non c'è vuoto
      const G = O.createLinearGradient(da - 6, 0, a + 6, 0);
      const bordo = Math.min(0.45, 34 / (a - da + 12));
      for (const [u, k] of [[0, 0], [bordo, 1], [1 - bordo, 1], [1, 0]]) G.addColorStop(u, `rgba(0,0,0,${k})`);
      O.fillStyle = G;
      O.fillRect(da - 6, -4000, a - da + 12, 9000);
    }
    // il dorso sta un poco sopra la linea su cui si cammina
    O.fillStyle = "rgba(0,0,0,0.5)";
    for (const { da, a } of tratti) {
      for (const sopra of [30, 38, 46, 54]) {
        O.beginPath();
        O.moveTo(da, -4000);
        for (let u = 0; u <= 1; u += 0.125) O.lineTo(lerp(da, a, u), terra(lerp(da, a, u)) - sopra);
        O.lineTo(a, -4000);
        O.fill();
      }
    }
    O.restore();
  }

  /** Oltre il bordo del suolo (un molo) c'è l'acqua, più in basso: l'ombra di chi sta sopra non ci arriva. */
  private oltreLOrlo({ orlo, misura }: Luogo): void {
    if (!orlo) return;
    const O = this.ombre!;
    O.save();
    O.globalCompositeOperation = "destination-out";
    O.fillStyle = "rgba(0,0,0,0.5)";
    for (const sotto of [0, 4, 8, 12, 16]) {
      O.beginPath();
      O.moveTo(0, 9000);
      for (let x = 0; x <= misura.w; x += 20) O.lineTo(x, orlo(x) + sotto);
      O.lineTo(misura.w, 9000);
      O.fill();
    }
    O.restore();
  }

  private tingiOmbre(colore: string): void {
    const O = this.ombre!;
    O.setTransform(1, 0, 0, 1, 0, 0);
    O.globalCompositeOperation = "source-in";
    O.fillStyle = colore;
    O.fillRect(0, 0, OMBRE.w, OMBRE.h);
    O.globalCompositeOperation = "source-over";
  }

  /** L'erba davanti alle zampe, da sola su una tela: così l'ombra cade anche sui fili, e non sulle figure. */
  private erbaInOmbra(f: Fotogramma, L: Luogo, strati: readonly Dipinto[], w: number): void {
    const { figura: F, X } = this;
    F.setTransform(1, 0, 0, 1, 0, 0);
    F.clearRect(0, 0, this.canvas.width, this.canvas.height);
    F.save();
    this.mondo(F, f.camera, L);
    L.vivo!(this.penna(F, f.luce, w), f);
    F.restore();
    this.tingiOmbre(perColore(this.coloreSuolo(strati, L, f.camera.x, f.attori[0]?.y ?? f.camera.y), coloreOmbra(f.luce)));
    this.schermo(F);
    F.globalCompositeOperation = "source-atop";
    F.drawImage(this.ombre!.canvas, 0, 0, W, H);
    F.globalCompositeOperation = "source-over";
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.drawImage(F.canvas, 0, 0);
    if (f.luce.alone.forza > 0) this.scopri();
  }

  /** Il terreno che cede, prima delle figure: le impronte e le conche. */
  private cede(f: Fotogramma, L: Luogo, strati: readonly Dipinto[]): void {
    if (!f.peso || !L.suolo) return;
    const { X } = this;
    X.save();
    this.mondo(X, f.camera, L);
    const con = (q: { x: number; y: number }) => [this.suolo(L, q.x, q.y), this.coloreSuolo(strati, L, q.x, q.y + 20)] as const;
    for (const o of f.peso.orme) orma(X, o, ...con(o), f.luce);
    f.peso.figure.forEach((p) => p.appoggi?.forEach((q: Appoggio, i) => sotto(X, q, ...con(q), f.luce, f.mondo, i * 0.29)));
    X.restore();
  }

  /** Il luogo addosso alla figura: dal basso il colore del terreno, dall'alto un poco di cielo, buio dove tocca. */
  private addosso(a: Attore, p: PesoFigura, alta: number, f: Fotogramma, L: Luogo, strati: readonly Dipinto[]): void {
    const F = this.figura;
    const terra = this.coloreSuolo(strati, L, a.x, a.y + 30);
    const cielo = this.coloriDi(strati[0]).a(0.5, 0.3) ?? terra;
    F.save();
    this.mondo(F, f.camera, L);
    F.globalCompositeOperation = "source-atop";
    const fondo = Math.max(a.y, ...(p.appoggi ?? []).map((q) => q.y));
    const g = F.createLinearGradient(0, fondo, 0, fondo - alta);
    g.addColorStop(0, rgba(terra, 0.22));
    g.addColorStop(0.22, rgba(terra, 0.12));
    g.addColorStop(0.5, rgba(terra, 0));
    g.addColorStop(0.7, rgba(cielo, 0));
    g.addColorStop(1, rgba(cielo, 0.1));
    const buio = F.createLinearGradient(0, fondo, 0, fondo - alta * 0.16);
    const o = mix(coloreOmbra(f.luce), terra, 0.25);
    buio.addColorStop(0, rgba(o, 0.42));
    buio.addColorStop(1, rgba(o, 0));
    for (const s of [g, buio]) {
      F.fillStyle = s;
      F.fillRect(f.camera.x - 1e4, f.camera.y - 1e4, 2e4, 2e4);
    }
    F.restore();
  }

  /** La notte e il fuoco addosso alla figura, moltiplicati sui suoi colori. */
  private lume({ da, a, tinte, accende }: NonNullable<Attore["lume"]>, dentro: (c: CanvasRenderingContext2D) => void): void {
    const { figura: F, filo: R } = this;
    dentro(R);
    R.globalCompositeOperation = "copy";
    R.drawImage(F.canvas, 0, 0);
    R.restore();
    dentro(F);
    this.schermo(F);
    const passa = (come: GlobalCompositeOperation, colori: readonly string[]) => {
      const g = F.createLinearGradient(da, 0, a, 0);
      colori.forEach((t, i) => g.addColorStop(i / (colori.length - 1), t));
      F.globalCompositeOperation = come;
      F.fillStyle = g;
      F.fillRect(0, 0, W, H);
    };
    passa("multiply", tinte);
    if (accende) passa("color-dodge", accende);
    // fuori dalla figura non resta niente
    F.setTransform(1, 0, 0, 1, 0, 0);
    F.globalCompositeOperation = "destination-in";
    F.drawImage(R.canvas, 0, 0);
    F.restore();
  }

  private attore(a: Attore, tutti: Fotogramma, L: Luogo, w: number, strati: readonly Dipinto[], p?: PesoFigura, q?: Posata | null): void {
    const f = a.luce ? { ...tutti, luce: { ...tutti.luce, ...a.luce } } : tutti;
    this.figurina(a, f, L, w, undefined, p?.inclina);
    const { figura: F, filo: R, X } = this;
    const { width: pw, height: ph } = this.canvas;
    // le passate sulla figura intera si fermano al suo riquadro
    const dove = q?.dove ?? this.occupa(F);
    if (!dove[2] || !dove[3]) return;
    const dentro = (c: CanvasRenderingContext2D) => {
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.beginPath();
      c.rect(...dove);
      c.clip();
    };
    if (p && q) {
      dentro(F);
      this.addosso(a, p, q.alta, f, L, strati);
      F.restore();
    }
    if (a.lume) this.lume(a.lume, dentro);
    this.schermo(F);
    if (a.ombraAddosso) {
      const o = a.ombraAddosso;
      F.save();
      F.globalCompositeOperation = "source-atop";
      F.globalAlpha = o.forza;
      F.fillStyle = o.colore ?? "rgb(70,78,140)";
      F.beginPath();
      F.moveTo(o.x + 260, 0);
      F.lineTo(3000, 0);
      F.lineTo(3000, H);
      F.lineTo(o.x, H);
      F.fill();
      F.restore();
    }
    // il filo di luce: la sagoma meno sé stessa spostata lontano dalla luce
    const forza = (a.bordo ?? 0.9) * f.luce.filo.forza;
    if (forza > 0) {
      const d = (3.2 + f.camera.z * 3.2) * this.k;
      dentro(R);
      R.globalCompositeOperation = "copy";
      R.drawImage(F.canvas, 0, 0);
      R.globalCompositeOperation = "destination-out";
      R.drawImage(F.canvas, -d * f.luce.lato, d * 0.75);
      // dove il quadro taglia la figura non c'è un bordo da illuminare: sulle due strisce
      // rimaste scoperte la sagoma si sposta solo lungo la striscia
      const [sx, sy] = [Math.ceil(d), Math.ceil(d * 0.75)];
      const x = f.luce.lato > 0 ? pw - sx : 0;
      R.drawImage(F.canvas, x, 0, sx, ph - sy, x, sy, sx, ph - sy);
      R.drawImage(F.canvas, f.luce.lato > 0 ? sx : 0, 0, pw - sx, sy, f.luce.lato > 0 ? 0 : sx, 0, pw - sx, sy);
      R.fillRect(x, 0, sx, sy);
      R.globalCompositeOperation = "source-in";
      R.fillStyle = f.luce.filo.colore;
      R.fillRect(0, 0, pw, ph);
      R.restore();
    }
    // la zampa affonda dopo che la luce ha trovato i suoi bordi: dove la copre il terreno non c'è un filo da accendere
    if (p && q && L.suolo)
      for (const c of forza > 0 ? [F, R] : [F]) {
        c.save();
        this.mondo(c, f.camera, L);
        affonda(c, p.appoggi ?? [], (v) => this.suolo(L, v.x, v.y));
        c.restore();
      }
    dentro(X);
    X.drawImage(F.canvas, 0, 0);
    if (forza > 0) {
      X.globalAlpha = clamp(forza);
      X.drawImage(R.canvas, 0, 0);
    }
    X.restore();
    if (f.luce.alone.forza > 0) this.alone?.figure.drawImage(F.canvas, 0, 0, ALONE.w, ALONE.h);
  }

  private penna(c: CanvasRenderingContext2D, luce: Luce, w: number): Penna {
    return { c, maschera: this.maschera, luce, w };
  }

  private cose(f: Fotogramma, L: Luogo, w: number, piano: "lontano" | "dietro" | "tra" | "davanti", daP = 0, aP = 1, dopo = 0): void {
    const X = this.X;
    for (const cosa of f.cose) {
      if ((cosa.piano ?? "davanti") !== piano || (piano === "tra" && cosa.dopo !== dopo)) continue;
      const p = piano === "lontano" ? (cosa.p ?? 0.5) : 1;
      if (piano === "lontano" && !(p >= daP && p < aP)) continue;
      const ins = this.disegni.inserti[cosa.tipo];
      if (!ins) throw new Error(`cosa sconosciuta: ${cosa.tipo}`);
      const dipingi = (c: CanvasRenderingContext2D) => {
        c.save();
        this.mondo(c, f.camera, L, p);
        ins.disegna(this.penna(c, f.luce, w), cosa.dati, f);
        c.restore();
      };
      dipingi(X);
      if ((piano === "tra" || piano === "davanti")) this.copre(f, dipingi);
    }
  }

  /**
   * Quello che passa davanti alle figure le copre anche per l'alone: se no la sagoma di chi sta seduto in barca
   * resta stampata sullo scafo. Si ridisegna da solo su una tela pulita, e si toglie dalle figure.
   */
  private copre(f: Fotogramma, dipingi: (c: CanvasRenderingContext2D) => void): void {
    if (!(f.luce.alone.forza > 0 && f.attori.length)) return;
    const F = this.figura;
    F.setTransform(1, 0, 0, 1, 0, 0);
    F.clearRect(0, 0, this.canvas.width, this.canvas.height);
    F.save();
    dipingi(F);
    F.restore();
    this.scopri();
  }
  /** Toglie dalla sagoma delle figure quello che c'è sulla tela di servizio. */
  private scopri(): void {
    const S = this.alone!.figure;
    S.globalCompositeOperation = "destination-out";
    S.drawImage(this.figura.canvas, 0, 0, ALONE.w, ALONE.h);
    S.globalCompositeOperation = "source-over";
  }

  disegna(f: Fotogramma): void {
    const { X } = this;
    if (f.uscente) {
      this.quadro(f.uscente.quadro);
      this.uscente ??= contesto(tela(this.canvas.width, this.canvas.height));
      this.uscente.globalCompositeOperation = "copy";
      this.uscente.drawImage(this.canvas, 0, 0);
    }
    this.quadro(f);
    if (f.uscente && this.uscente) {
      X.setTransform(1, 0, 0, 1, 0, 0);
      X.globalAlpha = clamp(f.uscente.forza);
      X.drawImage(this.uscente.canvas, 0, 0);
      X.globalAlpha = 1;
      this.schermo(X);
    }
    for (const ti of f.titoli ?? []) this.titolo(ti);
  }

  /** Tutto il quadro di un taglio, titoli esclusi. */
  private quadro(f: Fotogramma): void {
    const { X } = this;
    const L = this.luogo(f.luogo);
    const strati = this.prepara(f);
    const vicino = f.fuoco === "figure";
    // l'inchiostro si assottiglia piano quando ci si avvicina
    const w = (3.5 * Math.pow(f.camera.z, 0.45)) / f.camera.z;
    X.globalAlpha = 1;
    X.globalCompositeOperation = "source-over";
    X.filter = "none";

    const posate = this.posa(f, w);
    let p = 0;
    for (const s of strati) {
      this.cose(f, L, w, "lontano", p, s.p);
      this.strato(s, f, L);
      if (s.vivo && !(vicino && s.p === 1)) {
        X.save();
        this.mondo(X, f.camera, L, s.p);
        s.vivo(this.penna(X, f.luce, w), f);
        X.restore();
      }
      p = s.p;
    }
    for (const a of f.attori) if (a.riflesso) this.riflesso(a, a.riflesso, f, L, w);

    if (f.peso) {
      this.cede(f, L, strati);
      this.ombreVere(f, L, posate);
    }
    // col peso le ellissi messe a mano sotto le figure non servono più: resta quello che è ombra di altro
    const diQualcuno = (o: OmbraATerra) => f.attori.some((a, n) => posate[n] && Math.abs(a.x - o.x) < o.a + 80 && Math.abs(a.y - o.y) < 90);
    const ombre = f.peso ? f.ombre.filter((o) => !diQualcuno(o)) : f.ombre;
    X.save();
    this.mondo(X, f.camera, L);
    X.globalCompositeOperation = "multiply";
    for (const o of ombre) {
      const g = X.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, `rgba(70,84,92,${o.forza})`);
      g.addColorStop(0.72, `rgba(70,84,92,${o.forza * 0.85})`);
      g.addColorStop(1, "rgba(70,84,92,0)");
      X.save();
      X.translate(o.x, o.y);
      X.scale(o.a, o.b);
      X.fillStyle = g;
      X.beginPath();
      X.arc(0, 0, 1, 0, TAU);
      X.fill();
      X.restore();
    }
    X.restore();

    this.cose(f, L, w, "dietro");
    if (f.luce.alone.forza > 0) {
      this.alone ??= { velo: contesto(tela(ALONE.w, ALONE.h)), figure: contesto(tela(ALONE.w, ALONE.h)) };
      this.alone.figure.clearRect(0, 0, ALONE.w, ALONE.h);
    }
    f.attori.forEach((a, n) => {
      const p = f.peso?.figure[n];
      if (!a.riflesso?.solo) this.attore(a, f, L, w, strati, p, posate[n]);
      this.cose(f, L, w, "tra", 0, 1, n);
    });
    this.cose(f, L, w, "davanti");
    if (!vicino && L.vivo && f.peso && this.suolo(L, f.camera.x, f.attori[0]?.y ?? f.camera.y).tipo === "erba") this.erbaInOmbra(f, L, strati, w);
    else if (!vicino && L.vivo) {
      X.save();
      this.mondo(X, f.camera, L);
      L.vivo(this.penna(X, f.luce, w), f);
      X.restore();
      this.copre(f, (c) => {
        this.mondo(c, f.camera, L);
        L.vivo!(this.penna(c, f.luce, w), f);
      });
    }

    this.schermo(X);
    const ciuffi = this.ciuffi.get(f.luogo);
    if (f.primoPiano && ciuffi) {
      const o = (f.camera.x - (L.misura.cx - 100)) * 0.35;
      const sw = Math.sin((f.mondo - f.t + f.q) * 1.4) * 14;
      const q = vicino ? 1 : 0.8;
      const dipingi = (c: CanvasRenderingContext2D) => {
        this.schermo(c);
        c.globalAlpha = 0.96;
        c.drawImage(ciuffi, -260 - o * 0.6 + sw, H - 300 * q, 900 * q, 520 * q);
        c.save();
        c.translate(W + 230 - o * 0.6 + sw, 0);
        c.scale(-1, 1);
        c.drawImage(ciuffi, 0, H - 250 * q, 900 * q, 520 * q);
        c.restore();
        c.globalAlpha = 1;
      };
      dipingi(X);
      this.copre(f, dipingi);
    }

    if (L.aria) {
      X.save();
      L.aria(this.penna(X, f.luce, w), f);
      X.restore();
    }
    this.aria(f, vicino);
    this.tinta(f.luce);
    this.finitura();

    if (f.velo && f.velo.forza > 0) {
      X.globalAlpha = clamp(f.velo.forza);
      X.fillStyle = f.velo.colore;
      X.fillRect(0, 0, W, H);
      X.globalAlpha = 1;
    }
  }

  /** Un titolo, sopra a tutto: una velatura che lo stacca dal cielo, e le righe con la loro ombra. */
  private titolo({ forza, righe }: TitoloInQuadro): void {
    const { X, k } = this;
    const alto = Math.min(...righe.map((r) => r.y - r.corpo));
    const basso = Math.max(...righe.map((r) => r.y));
    X.save();
    X.save();
    X.translate(W / 2, (alto + basso) / 2);
    X.scale(820, (basso - alto) / 2 + 170);
    const g = X.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "rgba(38,24,30,.42)");
    g.addColorStop(0.5, "rgba(38,24,30,.24)");
    g.addColorStop(1, "rgba(38,24,30,0)");
    X.globalAlpha = clamp(forza);
    X.fillStyle = g;
    X.fillRect(-1, -1, 2, 2);
    X.restore();
    X.textAlign = "center";
    X.shadowColor = "rgba(26,20,12,.6)";
    X.shadowBlur = 12 * k;
    X.shadowOffsetY = 3 * k;
    for (const r of righe) {
      X.globalAlpha = r.forza;
      X.font = `${r.corsivo ? "italic " : ""}${r.peso ?? 400} ${r.corpo}px ${FONT}`;
      X.letterSpacing = `${r.spaziatura ?? 0}px`;
      X.fillStyle = r.colore ?? "#fbf5e6";
      X.fillText(r.testo, W / 2, r.y + (1 - r.forza) * 12);
    }
    X.restore();
  }

  /** Raggi e polline. */
  private aria({ luce, mondo: t }: Fotogramma, vicino: boolean): void {
    const { X } = this;
    X.save();
    X.globalCompositeOperation = "screen";
    if (luce.lato < 0) {
      X.translate(W, 0);
      X.scale(-1, 1);
    }
    if (luce.raggi > 0)
      for (let i = 0; i < 4; i++) {
        const a = (0.05 + 0.025 * Math.sin(t * 0.5 + i * 2)) * luce.raggi;
        const x = 1500 + i * 170;
        const g = X.createLinearGradient(x, 0, x - 700, 1000);
        g.addColorStop(0, `rgba(255,226,150,${a * 1.5})`);
        g.addColorStop(1, "rgba(255,226,150,0)");
        X.fillStyle = g;
        X.beginPath();
        X.moveTo(x, -20);
        X.lineTo(x + 90 + i * 14, -20);
        X.lineTo(x - 560 + i * 30, 1100);
        X.lineTo(x - 820 + i * 20, 1100);
        X.fill();
      }
    if (luce.polline > 0)
      for (const [x, y, f, r, v] of POLLINE) {
        const px = ((((x - t * v * 1.6) % 2100) + 2100) % 2100) - 60;
        const py = y + Math.sin(t * 0.8 + f) * 24;
        X.fillStyle = `rgba(255,238,180,${(0.35 + 0.3 * Math.sin(t * 1.7 + f)) * luce.polline})`;
        X.beginPath();
        X.arc(px, py, r * (vicino ? 1.8 : 1.1), 0, TAU);
        X.fill();
      }
    X.restore();
  }

  private tinta({ tinta, alone, satura = 1 }: Luce): void {
    const { X } = this;
    X.save();
    if (tinta.forza > 0) {
      const g = X.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, tinta.alto);
      g.addColorStop(0.5, tinta.mezzo);
      g.addColorStop(1, tinta.basso);
      X.globalCompositeOperation = "multiply";
      X.globalAlpha = clamp(tinta.forza);
      X.fillStyle = g;
      X.fillRect(0, 0, W, H);
    }
    if (alone.forza > 0) {
      const { velo: V, figure } = this.alone!;
      V.setTransform(ALONE.w / W, 0, 0, ALONE.h / H, 0, 0);
      const h = V.createRadialGradient(alone.x, alone.y, 20, alone.x, alone.y, alone.raggio);
      h.addColorStop(0, rgba(alone.colore, 1));
      h.addColorStop(1, rgba(alone.colore, 0));
      V.globalCompositeOperation = "copy";
      V.fillStyle = h;
      V.fillRect(0, 0, W, H);
      // la luce sta dietro alle figure: addosso ne arriva poca, se no sbiadiscono nel cielo
      V.globalCompositeOperation = "destination-out";
      V.globalAlpha = 1 - clamp(alone.addosso ?? ADDOSSO);
      V.drawImage(figure.canvas, 0, 0, W, H);
      V.globalAlpha = 1;
      X.globalCompositeOperation = "screen";
      X.globalAlpha = clamp(alone.forza);
      X.drawImage(V.canvas, 0, 0, W, H);
    }
    if (satura < 1) {
      X.globalCompositeOperation = "saturation";
      X.globalAlpha = clamp(1 - satura);
      X.fillStyle = "#808080";
      X.fillRect(0, 0, W, H);
    }
    X.restore();
  }

  /** La morbidezza della pellicola e i bordi un po' più scuri. */
  private finitura(): void {
    const { X, piccola: S } = this;
    S.globalCompositeOperation = "copy";
    S.filter = "blur(7px)";
    S.drawImage(this.canvas, 0, 0, 480, 270);
    S.filter = "none";
    X.save();
    X.globalCompositeOperation = "soft-light";
    X.globalAlpha = 0.34;
    X.drawImage(S.canvas, 0, 0, W, H);
    X.globalCompositeOperation = "screen";
    X.globalAlpha = 0.1;
    X.drawImage(S.canvas, 0, 0, W, H);
    X.globalAlpha = 1;
    X.globalCompositeOperation = "multiply";
    const v = X.createRadialGradient(960, 500, 560, 960, 540, 1180);
    v.addColorStop(0, "rgb(255,255,255)");
    v.addColorStop(1, "rgb(196,178,190)");
    X.fillStyle = v;
    X.fillRect(0, 0, W, H);
    X.restore();
  }
}
