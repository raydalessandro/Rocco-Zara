// cartoni/cel/motore/palco.ts — dal fotogramma (dati) al quadro dipinto.
//
// L'ordine: strati del luogo per parallasse (con le cose lontane in mezzo) → riflessi
// nell'acqua → ombre a terra → figure, ognuna sulla sua tela col filo di luce → cose davanti, erba,
// ciuffi sfocati → aria (raggi, polline) → tinta e alone della luce → morbidezza
// e bordi → velo → titoli. Gira solo nel browser.

import type { Attore, Camera, Fotogramma, Inserto, Luce, Luogo, Penna, Pupazzo, Riflesso, Strato, TitoloInQuadro } from "./contratti";
import { FONT } from "../../motore/didascalie";
import { contesto, tela } from "./inchiostro";
import { TAU, clamp, dado, lerp, rgba } from "./numeri";

const W = 1920;
const H = 1080;
/** quanto si accorcia una figura riflessa nell'acqua */
const SCHIACCIA = 0.9;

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
  private figurina(a: Attore, f: Fotogramma, L: Luogo, w: number, acqua?: number): void {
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

  private attore(a: Attore, f: Fotogramma, L: Luogo, w: number): void {
    this.figurina(a, f, L, w);
    const { figura: F, filo: R, X } = this;
    const { width: pw, height: ph } = this.canvas;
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
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.drawImage(F.canvas, 0, 0);
    if (forza > 0) {
      const d = (3.2 + f.camera.z * 3.2) * this.k;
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
      X.globalAlpha = clamp(forza);
      X.drawImage(R.canvas, 0, 0);
      X.globalAlpha = 1;
    }
  }

  private penna(c: CanvasRenderingContext2D, luce: Luce, w: number): Penna {
    return { c, maschera: this.maschera, luce, w };
  }

  private cose(f: Fotogramma, L: Luogo, w: number, piano: "lontano" | "dietro" | "davanti", daP = 0, aP = 1): void {
    for (const cosa of f.cose) {
      if ((cosa.piano ?? "davanti") !== piano) continue;
      const p = piano === "lontano" ? (cosa.p ?? 0.5) : 1;
      if (piano === "lontano" && !(p >= daP && p < aP)) continue;
      const ins = this.disegni.inserti[cosa.tipo];
      if (!ins) throw new Error(`cosa sconosciuta: ${cosa.tipo}`);
      this.X.save();
      this.mondo(this.X, f.camera, L, p);
      ins.disegna(this.penna(this.X, f.luce, w), cosa.dati, f);
      this.X.restore();
    }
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

    X.save();
    this.mondo(X, f.camera, L);
    X.globalCompositeOperation = "multiply";
    for (const o of f.ombre) {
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
    for (const a of f.attori) if (!a.riflesso?.solo) this.attore(a, f, L, w);
    this.cose(f, L, w, "davanti");
    if (!vicino && L.vivo) {
      X.save();
      this.mondo(X, f.camera, L);
      L.vivo(this.penna(X, f.luce, w), f);
      X.restore();
    }

    this.schermo(X);
    const ciuffi = this.ciuffi.get(f.luogo);
    if (f.primoPiano && ciuffi) {
      const o = (f.camera.x - (L.misura.cx - 100)) * 0.35;
      const sw = Math.sin((f.mondo - f.t + f.q) * 1.4) * 14;
      const q = vicino ? 1 : 0.8;
      X.globalAlpha = 0.96;
      X.drawImage(ciuffi, -260 - o * 0.6 + sw, H - 300 * q, 900 * q, 520 * q);
      X.save();
      X.translate(W + 230 - o * 0.6 + sw, 0);
      X.scale(-1, 1);
      X.drawImage(ciuffi, 0, H - 250 * q, 900 * q, 520 * q);
      X.restore();
      X.globalAlpha = 1;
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

  private tinta({ tinta, alone }: Luce): void {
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
      const h = X.createRadialGradient(alone.x, alone.y, 20, alone.x, alone.y, alone.raggio);
      h.addColorStop(0, rgba(alone.colore, 1));
      h.addColorStop(1, rgba(alone.colore, 0));
      X.globalCompositeOperation = "screen";
      X.globalAlpha = clamp(alone.forza);
      X.fillStyle = h;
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
