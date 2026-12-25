// cartoni/cel/solido/pittore.ts — dalle superfici (maglia.ts) al quadro dipinto. Gira solo nel browser.
//
// Il mondo è fatto di volumi veri: la camera va dove vuole e niente può scattare, perché non c'è niente che cambia disegno da
// un'angolazione all'altra. L'aspetto (pigmento, luce, inchiostro, aria) lo danno i programmi di pennelli.ts.

import { type Maglia, PASSO } from "./maglia";
import { FINITURA, FOGLIO_V, OMBRA_F, OMBRA_V, PUNTI, VERTICI } from "./pennelli";
import { type Lume, type M4, type Nebbia, type Ora, type Ripresa, matriceSole, matrici } from "./quadro";
import type { V3 } from "./vet";
import { unita } from "./vet";

export interface DaDipingere {
  ripresa: Ripresa;
  ora: Ora;
  tempo: number;
  vento: V3;
  lumi?: readonly Lume[];
  nebbia?: Nebbia;
  /** dove poggia chi c'è: x, y, z, quanto è largo il contatto */
  piedi?: readonly (readonly [number, number, number, number])[];
  /** le ombre portate: attorno a che punto, e fin dove (m) */
  ombre?: { attorno: V3; raggio: number };
}
/** Una maglia già sulla scheda. */
export interface Caricata {
  vao: WebGLVertexArrayObject;
  n: number;
}
type G = WebGL2RenderingContext;
const LATO_BUIO = 2048;

class Programma {
  readonly p: WebGLProgram;
  private readonly u = new Map<string, WebGLUniformLocation | null>();
  constructor(
    private readonly g: G,
    v: string,
    f: string,
  ) {
    this.p = g.createProgram()!;
    for (const [tipo, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]] as const) {
      const x = g.createShader(tipo)!;
      g.shaderSource(x, s);
      g.compileShader(x);
      if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(`pennello: ${g.getShaderInfoLog(x)}`);
      g.attachShader(this.p, x);
    }
    g.linkProgram(this.p);
    if (!g.getProgramParameter(this.p, g.LINK_STATUS)) throw new Error(`pennello: ${g.getProgramInfoLog(this.p)}`);
  }
  usa(): this {
    this.g.useProgram(this.p);
    return this;
  }
  private dove(n: string): WebGLUniformLocation | null {
    if (!this.u.has(n)) this.u.set(n, this.g.getUniformLocation(this.p, n));
    return this.u.get(n)!;
  }
  /** Un numero, un vettore (di 2, 3 o 4), una matrice. */
  dai(valori: Record<string, number | readonly number[] | M4>): this {
    const { g } = this;
    for (const [n, x] of Object.entries(valori)) {
      const l = this.dove(n);
      if (typeof x === "number") g.uniform1f(l, x);
      else if (x.length === 16 && x instanceof Float32Array) g.uniformMatrix4fv(l, false, x);
      else if (x.length === 2) g.uniform2fv(l, x as number[]);
      else if (x.length === 3) g.uniform3fv(l, x as number[]);
      else g.uniform4fv(l, x as number[]);
    }
    return this;
  }
  interi(valori: Record<string, number>): this {
    for (const [n, x] of Object.entries(valori)) this.g.uniform1i(this.dove(n), x);
    return this;
  }
  tanti(n: string, quanti: 3 | 4, x: number[]): this {
    if (x.length) this.g[quanti === 3 ? "uniform3fv" : "uniform4fv"](this.dove(`${n}[0]`), x);
    return this;
  }
}

export class Pittore {
  readonly tela: HTMLCanvasElement;
  private readonly g: G;
  private readonly corpo: Programma;
  private readonly ombra: Programma;
  private readonly fine: Programma;
  private readonly quadro: { fb: WebGLFramebuffer; tinta: WebGLTexture; forma: WebGLTexture; fondo: WebGLTexture };
  private readonly buio: { fb: WebGLFramebuffer; t: WebGLTexture };
  private readonly foglio: WebGLVertexArrayObject;
  private readonly visi: WebGLTexture;
  private mobile?: { v: WebGLBuffer; t: WebGLBuffer; vao: WebGLVertexArrayObject };

  /** `fitto`: quanti punti veri per ogni punto del quadro (i bordi vengono lisci perché poi si rimpicciolisce) */
  constructor(
    readonly w: number,
    readonly h: number,
    readonly fitto = 2,
  ) {
    this.tela = document.createElement("canvas");
    this.tela.width = Math.round(w * fitto);
    this.tela.height = Math.round(h * fitto);
    const g = this.tela.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!g) throw new Error("qui non c'è WebGL 2: il mondo in volume non si può dipingere");
    this.g = g;
    this.corpo = new Programma(g, VERTICI, PUNTI);
    this.ombra = new Programma(g, OMBRA_V, OMBRA_F);
    this.fine = new Programma(g, FOGLIO_V, FINITURA);
    const [W, H] = [this.tela.width, this.tela.height];
    const tinta = this.immagine(g.RGBA8, W, H, g.RGBA, g.UNSIGNED_BYTE);
    const forma = this.immagine(g.RGBA8, W, H, g.RGBA, g.UNSIGNED_BYTE);
    const fondo = this.immagine(g.DEPTH_COMPONENT32F, W, H, g.DEPTH_COMPONENT, g.FLOAT);
    const fb = g.createFramebuffer()!;
    g.bindFramebuffer(g.FRAMEBUFFER, fb);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tinta, 0);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, g.TEXTURE_2D, forma, 0);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, fondo, 0);
    g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]);
    this.quadro = { fb, tinta, forma, fondo };
    const t = this.immagine(g.DEPTH_COMPONENT24, LATO_BUIO, LATO_BUIO, g.DEPTH_COMPONENT, g.UNSIGNED_INT);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_FUNC, g.LEQUAL);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    const fo = g.createFramebuffer()!;
    g.bindFramebuffer(g.FRAMEBUFFER, fo);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0);
    g.drawBuffers([g.NONE]);
    this.buio = { fb: fo, t };
    this.foglio = g.createVertexArray()!;
    g.bindVertexArray(this.foglio);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const q = g.getAttribLocation(this.fine.p, "p");
    g.enableVertexAttribArray(q);
    g.vertexAttribPointer(q, 2, g.FLOAT, false, 0, 0);
    this.visi = this.immagine(g.RGBA8, 1, 1, g.RGBA, g.UNSIGNED_BYTE);
    g.bindVertexArray(null);
  }

  private immagine(dentro: number, w: number, h: number, come: number, tipo: number): WebGLTexture {
    const { g } = this;
    const t = g.createTexture()!;
    g.bindTexture(g.TEXTURE_2D, t);
    g.texImage2D(g.TEXTURE_2D, 0, dentro, w, h, 0, come, tipo, null);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    return t;
  }
  private colonne(): void {
    const { g } = this;
    [3, 3, 3, 3, 2].reduce((da, n, i) => {
      g.enableVertexAttribArray(i);
      g.vertexAttribPointer(i, n, g.FLOAT, false, PASSO * 4, da * 4);
      return da + n;
    }, 0);
  }
  /** Mette sulla scheda una maglia che non cambia. */
  carica(m: Maglia): Caricata {
    const { g } = this;
    const vao = g.createVertexArray()!;
    g.bindVertexArray(vao);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, m.v.subarray(0, m.nv * PASSO), g.STATIC_DRAW);
    this.colonne();
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ELEMENT_ARRAY_BUFFER, m.t.subarray(0, m.nt), g.STATIC_DRAW);
    g.bindVertexArray(null);
    return { vao, n: m.nt };
  }
  /** Quella che cambia a ogni fotogramma: i personaggi. */
  private aggiorna(m: Maglia): Caricata {
    const { g } = this;
    this.mobile ??= { v: g.createBuffer()!, t: g.createBuffer()!, vao: g.createVertexArray()! };
    g.bindVertexArray(this.mobile.vao);
    g.bindBuffer(g.ARRAY_BUFFER, this.mobile.v);
    g.bufferData(g.ARRAY_BUFFER, m.v.subarray(0, m.nv * PASSO), g.DYNAMIC_DRAW);
    this.colonne();
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.mobile.t);
    g.bufferData(g.ELEMENT_ARRAY_BUFFER, m.t.subarray(0, m.nt), g.DYNAMIC_DRAW);
    g.bindVertexArray(null);
    return { vao: this.mobile.vao, n: m.nt };
  }
  /** I visi dipinti: quattro per tela (in basso a sinistra, a destra, sopra…). */
  mettiVisi(k: HTMLCanvasElement): void {
    const { g } = this;
    g.bindTexture(g.TEXTURE_2D, this.visi);
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, k);
    g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }

  dipingi(d: DaDipingere, ferme: readonly Caricata[], mobile: Maglia): HTMLCanvasElement {
    const { g } = this;
    const [W, H] = [this.tela.width, this.tela.height];
    const prop = W / H;
    const tutte = [...ferme, ...(mobile.nt ? [this.aggiorna(mobile)] : [])];
    const M = matrici(d.ripresa, prop);
    const sole = unita(d.ora.sole);
    const vento = d.vento as readonly number[];
    const tira = () => {
      for (const { vao, n } of tutte) {
        g.bindVertexArray(vao);
        g.drawElements(g.TRIANGLES, n, g.UNSIGNED_INT, 0);
      }
    };
    g.disable(g.CULL_FACE);
    g.enable(g.DEPTH_TEST);
    // le ombre portate
    const vs = matriceSole(sole, d.ombre?.attorno ?? [0, 0, 0], d.ombre?.raggio ?? 1);
    if (d.ombre) {
      g.bindFramebuffer(g.FRAMEBUFFER, this.buio.fb);
      g.viewport(0, 0, LATO_BUIO, LATO_BUIO);
      g.clear(g.DEPTH_BUFFER_BIT);
      g.enable(g.POLYGON_OFFSET_FILL);
      g.polygonOffset(1.5, 3);
      this.ombra.usa().dai({ vs, tempo: d.tempo, vento });
      tira();
      g.disable(g.POLYGON_OFFSET_FILL);
    }
    // i punti
    g.bindFramebuffer(g.FRAMEBUFFER, this.quadro.fb);
    g.viewport(0, 0, W, H);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const lumi = Array.from({ length: 4 }, (_, i) => d.lumi?.[i] ?? { dove: [0, 0, 0], colore: [0, 0, 0], raggio: 0 });
    const piedi = (d.piedi ?? []).slice(0, 12);
    this.corpo
      .usa()
      .dai({ vp: M.vp, vs, tempo: d.tempo, vento, occhio: d.ripresa.da, sole, cLuce: d.ora.luce, cOmbra: d.ora.ombra, cTerra: d.ora.terra, dx: M.destra, su: M.su, passoBuio: 1 / LATO_BUIO, conBuio: d.ombre ? 1 : 0 })
      .tanti("lumeP", 4, lumi.flatMap((l) => [...l.dove, l.raggio]))
      .tanti("lumeC", 3, lumi.flatMap((l) => [...l.colore]))
      .tanti("piedi", 4, piedi.flat())
      .interi({ buio: 0, visi: 1, quantiPiedi: piedi.length });
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(g.TEXTURE_2D, this.buio.t);
    g.activeTexture(g.TEXTURE1);
    g.bindTexture(g.TEXTURE_2D, this.visi);
    tira();
    // la finitura
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.disable(g.DEPTH_TEST);
    [this.quadro.tinta, this.quadro.forma, this.quadro.fondo].forEach((t, i) => {
      g.activeTexture(g.TEXTURE0 + i);
      g.bindTexture(g.TEXTURE_2D, t);
    });
    const { cielo, aria } = d.ora;
    const n = d.nebbia;
    this.fine
      .usa()
      .interi({ tinta: 0, forma: 1, fondo: 2 })
      .dai({
        occhio: d.ripresa.da, dx: M.destra, su: M.su, av: M.avanti, apre: [d.ripresa.apre * prop, d.ripresa.apre], px: [1 / W, 1 / H], riga: (1.15 * this.fitto * this.w) / 1920, sole,
        cLuce: d.ora.luce, cAlto: cielo.alto, cBasso: cielo.basso, cNuvole: [...cielo.nuvole, cielo.quante], aria: [...aria.colore, aria.metri], alone: d.ora.alone,
        nebbia: n ? [...n.colore, n.metri] : [0, 0, 0, 0], nebbiaQ: n ? [n.quota, n.sfuma] : [0, 1], tempo: d.tempo, piani: [0.08, 24000],
      });
    g.bindVertexArray(this.foglio);
    g.drawArrays(g.TRIANGLES, 0, 3);
    g.bindVertexArray(null);
    g.activeTexture(g.TEXTURE0);
    g.finish();
    return this.tela;
  }
}
