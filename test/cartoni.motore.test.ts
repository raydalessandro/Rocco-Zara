// test/cartoni.motore.test.ts — il MOTORE del cartone, da solo (senza episodi).
//
// Il motore sta in piedi da solo: questi test non importano nessun episodio
// (quelli hanno i loro, in test/cartoni.episodi.test.ts, che li scopre da sé).
// Qui: l'invariante madre del seme (stesso copione, stesso tempo → stesso
// fotogramma e stessa colonna sonora, byte per byte), gli attrezzi, i luoghi,
// le voci (grammelot, tempi, narratrice), la serie (le puntate dal grafo della
// saga) e i cancelli del canone che valgono per tutto il codice: ancore colore
// dei pupazzi, lessico, anti-New-Age.
// Un episodio di prova piccolo piccolo, scritto qui, fa girare il montaggio.

import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { CECCA_ANCORE, martinPescatore } from "../cartoni/cast/fauna";
import { CERVARA_ANCORE } from "../cartoni/cast/cervara";
import { BRENTA_ANCORE, REMOLO_ANCORE, lince, lontra, lontraCheNuota, rana, scagliaDiRemo, testuggine } from "../cartoni/cast/laghi";
import { ROCCO_ANCORE } from "../cartoni/cast/rocco";
import { VOCI } from "../cartoni/cast/voci";
import { ZARA_ANCORE } from "../cartoni/cast/zara";
import { wav } from "../cartoni/audio/colonna";
import { ambiente, effetto } from "../cartoni/audio/effetti";
import { riprese } from "../cartoni/audio/narratrice";
import { suonaBattuta } from "../cartoni/audio/grammelot";
import { Bus, SR, arpa } from "../cartoni/audio/sintesi";
import { SOGLIA } from "../cartoni/luoghi/soglia";
import { caso, elemento, fnv1a32 } from "../cartoni/motore/caso";
import { type Titolo, aCapo } from "../cartoni/motore/didascalie";
import { aSchermo, inSvg, matriceLivello } from "../cartoni/motore/fotogramma";
import { type Episodio, durata, fotogramma, perVersione, postoA, scaletta, suoni } from "../cartoni/motore/montaggio";
import { segmenta, sillabe, sillabeParola } from "../cartoni/motore/parola";
import { Defs } from "../cartoni/motore/svg";
import { anticipo, assesto, ease, molla, traccia } from "../cartoni/motore/tempo";
import { battito, saccade, vitaCamera } from "../cartoni/motore/vita";
import { beccheggio, catenaInseguitrice, molleggio } from "../cartoni/cast/anatomia";
import { rocco } from "../cartoni/cast/rocco";
import { zara } from "../cartoni/cast/zara";
import { cameraViva, type Inquadratura } from "../cartoni/motore/montaggio";
import { METEO_SERENO, piegaErba, pieghaDiPassaggio } from "../cartoni/scene/meteo";
import { type Battute, type Narrazione, boccaBattuta, boccaRipresa, chiaveClip, conVoce, daNarrare, daRecitare, impronta, pianifica } from "../cartoni/motore/voce";
import { type Brani, postiDeiBrani, versiCantati } from "../cartoni/audio/brani";
import { DURATA_EPISODIO, film, puntataDi, puntate, titoliVolumi, titoloDallaProsa } from "../cartoni/motore/serie";
import { FINE_NODI, insertoCorda, insertoNodino, insertoPietra } from "../cartoni/scene/inserti";
import { custodiaDelPegno, galleggia, riflesso } from "../cartoni/scene/lago";
import { APPRODO, COPPELLE, CUORE, LAGO_VESPRO, ORLO, RIVA, RIVALBA, RIVE, RIVE_BASSE, nelVarco, sulMassoDelConsiglio, sullaPasserella } from "../cartoni/luoghi/rivalba";
import type { OpzPalco, Piena } from "../cartoni/scene/luogo";
import * as TEMI from "../cartoni/audio/temi";
import { LUCI } from "../cartoni/scene/luci";
import { palcoscenico } from "../cartoni/scene/palcoscenico";
import { boscoLontano, collineLontane, nuvole, ombraPortata, primoPiano } from "../cartoni/scene/pittura";

const ROOT = process.cwd();
const leggi = (p: string) => readFileSync(join(ROOT, p), "utf8");

// ------------------------------------------------ l'episodio di prova --
const { scena, R, Z } = palcoscenico(SOGLIA);
const PROVA: Episodio = {
  id: "prova",
  titolo: "Prova",
  prosa: "(nessuna)",
  sfondo: "#1d1b17",
  inquadrature: [
    {
      id: "a",
      titolo: "Due in cima",
      pagina: 1,
      durata: 6,
      didascalie: [
        { da: 0.5, a: 2.5, pagina: 1, testo: "«Sei piccola,» disse lui.", chi: "rocco" },
        { da: 3, a: 5.5, pagina: 1, testo: "«Sono giovane.»", chi: "zara" },
      ],
      suoni: [{ t: 1, nome: "passi", durata: 2, ritmo: 1.5 }],
      disegna(t, defs, v) {
        const cam = { x: 0, y: -150, zoom: 1.2 };
        const L = LUCI.giorno;
        const att = Z(-310, { t, andatura: "fermo", bocca: v.bocca("zara") }, 1, L, defs) + R(240, { t, andatura: "fermo", bocca: v.bocca("rocco") }, -1, L, defs);
        return { cam, livelli: scena(t, defs, { mondo: v.t, cam, luce: L, attori: att }) };
      },
    },
    {
      id: "b",
      titolo: "La collina",
      pagina: 1,
      durata: 4,
      entrata: { tipo: "dissolvenza", durata: 0.8 },
      didascalie: [{ da: 0.5, a: 3.5, pagina: 1, testo: "La collina restò indietro." }],
      disegna(t, defs, v) {
        const cam = { x: -200, y: 100, zoom: 0.4 };
        return { cam, livelli: scena(t, defs, { mondo: v.t, cam, luce: LUCI.tramonto }) };
      },
    },
  ],
};

describe("cartoni — determinismo", () => {
  it("la versione film salta i titoli e la coda dell'episodio da solo, e il resto non cambia", () => {
    const riga = [{ testo: "x", corpo: 40, y: 400 }];
    const [a, b] = PROVA.inquadrature;
    const titoli: Titolo[] = [{ da: 0, a: 1, righe: riga }, { da: 1, a: 2, righe: riga, solo: "episodio" }, { da: 2, a: 3, righe: riga, solo: "film" }];
    const ep: Episodio = { ...PROVA, inquadrature: [{ ...a, titoli }, { ...b, solo: "episodio" }] };
    const [solo, film] = [perVersione(ep, "episodio"), perVersione(ep, "film")];
    expect(solo.inquadrature.map((q) => q.id)).toEqual(["a", "b"]);
    expect(film.inquadrature.map((q) => q.id)).toEqual(["a"]);
    expect(solo.inquadrature[0].titoli!.map((x) => x.da)).toEqual([0, 1]);
    expect(film.inquadrature[0].titoli!.map((x) => x.da)).toEqual([0, 2]);
    expect(scaletta(film)[0].fine).toBe(scaletta(solo)[0].fine);
    // in mezzo non si può: sposterebbe i tempi di voci e musica
    expect(() => perVersione({ ...ep, inquadrature: [{ ...a, solo: "episodio" }, b] }, "film")).toThrow(/in fondo/);
  });

  it("un'inquadratura senza `disegna` (motore nuovo) prende le voci e i tempi come le altre; se la si chiede alla prima versione, dice dove si gira", () => {
    const senza: Episodio = { ...PROVA, inquadrature: PROVA.inquadrature.map(({ disegna: _, ...q }) => q) };
    const [a, b] = [PROVA, senza].map((ep) => conVoce(ep, { voci: VOCI }));
    expect(b.inquadrature.every((q) => q.disegna === undefined)).toBe(true);
    expect(scaletta(b).map((p) => [p.inizio, p.fine])).toEqual(scaletta(a).map((p) => [p.inizio, p.fine]));
    expect(b.voci).toEqual(a.voci);
    expect(() => fotogramma(b, 1)).toThrow(/cel\/gira/);
  });

  it("stesso tempo → stesso fotogramma, byte per byte (anche con le voci)", () => {
    for (const ep of [PROVA, conVoce(PROVA, { voci: VOCI })]) {
      const sc = scaletta(ep);
      for (const p of sc) {
        const t = p.inizio + p.q.durata * 0.37;
        expect(inSvg(fotogramma(ep, t, sc))).toBe(inSvg(fotogramma(ep, t, sc)));
      }
    }
  });

  it("i generatori con lo stesso nome danno la stessa sequenza; quelli per elemento non dipendono dall'ordine", () => {
    const a = caso("prova");
    const b = caso("prova");
    for (let i = 0; i < 50; i++) expect(a()).toBe(b());
    const s = fnv1a32("famiglia");
    const primo = elemento(s, 7)();
    elemento(s, 3)();
    expect(elemento(s, 7)()).toBe(primo);
  });

  it("niente Math.random né orologi nel codice che disegna e suona", () => {
    const vietati = /Math\.random|Date\.now|performance\.now|new Date\(/;
    const trovati: string[] = [];
    const cammina = (d: string) => {
      for (const n of readdirSync(join(ROOT, d)).sort()) {
        const p = `${d}/${n}`;
        if (statSync(join(ROOT, p)).isDirectory()) {
          if (n !== "render" && n !== "out" && n !== "dist") cammina(p);
        } else if (n.endsWith(".ts")) {
          readFileSync(join(ROOT, p), "utf8")
            .split("\n")
            .forEach((r, i) => {
              if (vietati.test(r)) trovati.push(`${p}:${i + 1}`);
            });
        }
      }
    };
    cammina("cartoni");
    expect(trovati).toEqual([]);
  });

  it("i grilli della notte: dove non ci sono, l'ambiente resta quello di prima campione per campione; dove ci sono, si sentono", () => {
    const aria = (grilli?: number) => () => ({ vento: 0.1, pioggia: 0, lago: 0.2, ...(grilli === undefined ? {} : { grilli }) });
    const suona = (grilli?: number) => {
      const b = new Bus(3);
      ambiente(b, aria(grilli));
      return Buffer.from(b.l.buffer);
    };
    expect(suona(0).equals(suona())).toBe(true);
    expect(suona(0.8).equals(suona())).toBe(false);
  });

  it("le rane e l'acqua che corre (ep04): dove non ci sono, l'ambiente resta quello di prima campione per campione; dove ci sono, si sentono; e quando il coro riprende, prima era silenzio", () => {
    const suona = (aria: (t: number) => Record<string, number>) => {
      const b = new Bus(3);
      ambiente(b, (t) => ({ vento: 0.1, pioggia: 0.2, lago: 0.2, ...aria(t) }));
      return b.l;
    };
    const uguali = (a: Float32Array, b: Float32Array, da = 0, a1 = a.length) => Buffer.from(a.buffer, da * 4, (a1 - da) * 4).equals(Buffer.from(b.buffer, da * 4, (a1 - da) * 4));
    const base = suona(() => ({}));
    expect(uguali(suona(() => ({ rane: 0, corrente: 0 })), base)).toBe(true);
    expect(uguali(suona(() => ({ rane: 1 })), base)).toBe(false);
    expect(uguali(suona(() => ({ corrente: 0.8 })), base)).toBe(false);
    // il coro riprende a 1,5 s: prima, niente rane; dopo, il coro
    const riprende = suona((t) => ({ rane: t < 1.5 ? 0 : 1 }));
    expect(uguali(riprende, base, 0, Math.floor(1.5 * SR))).toBe(true);
    expect(uguali(riprende, base, Math.floor(1.6 * SR))).toBe(false);
  });

  it("l'eco di una battuta (ep06): prima che torni non cambia niente, poi la voce torna più piano; e l'evviva dall'acqua è più piano di quello in piazza", () => {
    const voce = Float32Array.from({ length: Math.floor(0.4 * SR) }, (_, i) => 0.3 * Math.sin((2 * Math.PI * 440 * i) / SR));
    const e = { q: "s01", tg: 0.2, durata: 0.4, tipo: "battuta" as const, chi: "fagotto", testo: "Trovata!", didascalia: 0, segmento: 0, clip: { file: "a.ogg", durata: 0.4, testo: "Trovata!" } };
    const suona = (eco?: { dopo: number; forza: number }) => {
      const b = new Bus(3);
      riprese(b, [{ ...e, ...(eco ? { eco } : {}) }], new Map([["a.ogg", voce]]));
      return b.l;
    };
    const energia = (x: Float32Array, da: number, a: number) => x.slice(Math.floor(da * SR), Math.floor(a * SR)).reduce((s, v) => s + v * v, 0);
    const senza = suona();
    const con = suona({ dopo: 1, forza: 0.5 });
    expect(energia(con, 0, 1.15)).toBeCloseTo(energia(senza, 0, 1.15), 6);
    expect(energia(con, 1.2, 1.6)).toBeGreaterThan(energia(senza, 1.2, 1.6) * 2);
    expect(energia(con, 1.2, 1.6)).toBeLessThan(energia(con, 0.2, 0.6));
    const grido = (nome: string) => {
      const b = new Bus(2);
      effetto(b, nome, 0.1);
      return energia(b.l, 0, 2);
    };
    expect(grido("evviva-eco")).toBeGreaterThan(0);
    expect(grido("evviva-eco")).toBeLessThan(grido("evviva") / 2);
  });

  it("la colonna sonora è deterministica (strumenti, effetti, grammelot)", () => {
    const suona = () => {
      const b = new Bus(1.5);
      arpa(b, 0.1, 62, 0.8, -0.3);
      effetto(b, "crack", 0.5);
      effetto(b, "fischio", 0.9, 1, 0.4);
      return wav(b);
    };
    const x = suona();
    const y = suona();
    expect(x.length).toBe(44 + Math.ceil(1.5 * SR) * 4);
    expect(Buffer.from(x).equals(Buffer.from(y))).toBe(true);
    expect(String.fromCharCode(...x.slice(0, 4))).toBe("RIFF");
    const p = pianifica("Dove passo io, passi tu.", VOCI.zara);
    expect(Buffer.from(suonaBattuta(p, VOCI.zara).buffer).equals(Buffer.from(suonaBattuta(p, VOCI.zara).buffer))).toBe(true);
  });
});

describe("cartoni — montaggio", () => {
  const sc = scaletta(PROVA);

  it("le inquadrature sono in fila, senza buchi, e la durata torna", () => {
    let t = 0;
    for (const p of sc) {
      expect(p.inizio).toBeCloseTo(t, 9);
      t = p.fine;
    }
    expect(durata(PROVA)).toBeCloseTo(t, 9);
  });

  it("postoA trova l'inquadratura giusta anche sui bordi", () => {
    for (const p of sc) {
      expect(postoA(sc, p.inizio).q.id).toBe(p.q.id);
      expect(postoA(sc, p.fine - 1e-6).q.id).toBe(p.q.id);
    }
  });

  it("apre e chiude sul nero; ogni fotogramma è SVG ben chiuso", () => {
    expect(fotogramma(PROVA, 0, sc).velo?.opacita).toBeCloseTo(1, 3);
    expect(fotogramma(PROVA, durata(PROVA), sc).velo?.opacita ?? 0).toBeGreaterThan(0.95);
    for (const t of [0.7, 3, 6.3, 8]) {
      const svg = inSvg(fotogramma(PROVA, t, sc));
      expect((svg.match(/<g[ >]/g) ?? []).length).toBe((svg.match(/<\/g>/g) ?? []).length);
      expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
});

describe("cartoni — attrezzi e luoghi", () => {
  it("traccia: vale la prima chiave prima, l'ultima dopo, e interpola in mezzo", () => {
    const f = traccia([
      [0, 10],
      [1, 20, ease.lineare],
      [2, 0],
    ]);
    expect(f(-1)).toBe(10);
    expect(f(0.5)).toBeCloseTo(15, 9);
    expect(f(3)).toBe(0);
  });

  it("la camera: aSchermo e matriceLivello dicono la stessa cosa", () => {
    const cam = { x: 120, y: -80, zoom: 1.7 };
    const [sx, sy] = aSchermo(cam, 1, 300, 40);
    const m = matriceLivello(cam, 1).match(/matrix\(([^)]+)\)/)![1].split(" ").map(Number);
    expect(m[0] * 300 + m[2] * 40 + m[4]).toBeCloseTo(sx, 0);
    expect(m[1] * 300 + m[3] * 40 + m[5]).toBeCloseTo(sy, 0);
  });

  it("il suolo di un luogo è continuo e passa dai punti del profilo", () => {
    for (let x = -5000; x < 5000; x += 7) expect(Math.abs(SOGLIA.quota(x + 1) - SOGLIA.quota(x))).toBeLessThan(3);
    for (const [x, y] of SOGLIA.profilo) expect(SOGLIA.quota(x)).toBeCloseTo(y, 6);
  });

  it("le didascalie vanno a capo in al più tre righe", () => {
    expect(aCapo("Uno scatto, il luccichio nel becco, e via bassa sopra il canneto, verso sud, senza finire né la frase né il lavoro.").length).toBeLessThanOrEqual(3);
  });
});

describe("cartoni — pupazzi e camera vivi (il movimento)", () => {
  /** La testa di un pupazzo: dove sta e di quanto è girata (l'ultimo gruppo translate/rotate/scale della testa). */
  const testa = (svg: string, scala: string) => {
    const m = [...svg.matchAll(new RegExp(`translate\\(([-\\d.]+) ([-\\d.]+)\\)rotate\\(([-\\d.]+)\\)scale\\(${scala}\\)`, "g"))];
    expect(m.length).toBeGreaterThan(0);
    const u = m[m.length - 1];
    return { x: Number(u[1]), y: Number(u[2]), ang: Number(u[3]) };
  };

  it("nel passo il bacino sale e scende e il tronco beccheggia (a fasi diverse la posa cambia; i piedi in appoggio no)", () => {
    // il molleggio: due appoggi per ciclo, sotto a 0 e 0,5, sopra a 0,25 e 0,75; la durezza non cambia dove
    for (const d of [0.55, 1, 1.4]) {
      expect(molleggio(0, 6, d)).toBeCloseTo(3, 9);
      expect(molleggio(0.5, 6, d)).toBeCloseTo(3, 9);
      expect(molleggio(0.25, 6, d)).toBeCloseTo(-3, 9);
      for (let f = 0; f < 1; f += 0.01) expect(Math.abs(molleggio(f, 6, d))).toBeLessThanOrEqual(3 + 1e-9);
    }
    // a sasso: col fondo secco il corpo sta più a lungo in basso
    expect(molleggio(0.1, 6, 0.55)).toBeLessThan(molleggio(0.1, 6, 1));
    // il beccheggio cambia segno nel ciclo
    expect(beccheggio(0.1, 2) * beccheggio(0.35, 2)).toBeLessThan(0);
    // sui pupazzi: la testa sta ad altezze diverse e gira di gradi diversi a fasi diverse del passo
    const L = LUCI.giorno;
    const campione = (chi: "zara" | "rocco", f: number) => {
      const defs = new Defs("p-");
      const svg = chi === "zara" ? zara({ t: 1, andatura: "passo", fase: f }, { defs, luce: L, id: "z" }) : rocco({ t: 1, andatura: "passo", fase: f }, { defs, luce: L, id: "r" });
      return { ...testa(svg, chi === "zara" ? "1.26" : "[\\d.]+ 1.16"), svg };
    };
    for (const chi of ["zara", "rocco"] as const) {
      const fasi = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];
      const ys = fasi.map((f) => campione(chi, f).y);
      expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(2);
      const angs = fasi.map((f) => campione(chi, f).ang);
      expect(Math.max(...angs) - Math.min(...angs)).toBeGreaterThan(1.5);
    }
  });

  it("la coda insegue: a un cambio brusco la punta arriva dopo la base (e va oltre)", () => {
    const gradino = (t: number) => (t >= 0 ? 1 : 0);
    const a = catenaInseguitrice(gradino, 6, 0.05, 0.1); // la base è già partita, la punta no
    expect(a[0]).toBe(1);
    expect(a[5]).toBe(0);
    const b = catenaInseguitrice(gradino, 6, 1, 0.1); // a regime: la punta è andata oltre
    expect(b[0]).toBe(1);
    expect(b[5]).toBeGreaterThan(1);
    // la punta arriva esattamente dopo (n−1)·ritardo
    expect(catenaInseguitrice(gradino, 6, 0.49, 0.1)[5]).toBe(0);
    expect(catenaInseguitrice(gradino, 6, 0.51, 0.1)[5]).toBeGreaterThan(0);
  });

  it("anticipo, assesto e molla sono puri, stanno in 0..1 e tornano a riposo", () => {
    for (let t = -3; t < 6; t += 0.013) {
      for (const v of [anticipo(t, 2, 0.6), assesto(t, 2, 0.8), molla(t, 2, 0.8, 2)]) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
      expect(anticipo(t, 2, 0.6)).toBe(anticipo(t, 2, 0.6));
    }
    expect(anticipo(2, 2, 0.6)).toBeCloseTo(1, 6); // raccolta massima all'istante dello scatto
    expect(anticipo(1.3, 2, 0.6)).toBe(0);
    expect(anticipo(2.5, 2, 0.6)).toBe(0);
    expect(assesto(2.1, 2, 0.8)).toBeGreaterThan(0.2); // cede subito dopo l'arrivo
    expect(assesto(1.9, 2, 0.8)).toBe(0);
    expect(assesto(2.9, 2, 0.8)).toBe(0);
    expect(molla(2.8, 2, 0.8)).toBeCloseTo(0, 9);
  });

  it("la vita da fermi è seminata: due istanze non battono le ciglia né guardano in sincrono, e ognuna è sempre uguale a se stessa", () => {
    let uguali = 0;
    let n = 0;
    for (let t = 0; t < 60; t += 0.05) {
      expect(battito(t, 1)).toBe(battito(t, 1));
      expect(saccade(t, 7)).toBe(saccade(t, 7));
      if (battito(t, 1) > 0.5 && battito(t, 2) > 0.5) uguali++;
      if (battito(t, 1) > 0.5) n++;
    }
    expect(n).toBeGreaterThan(5);
    expect(uguali).toBeLessThan(n / 2);
  });

  it("la micro-vita della camera è deterministica, resta nei limiti, sparisce con `fissa` e scala a zero quando la camera corre", () => {
    for (let t = 0; t < 40; t += 0.37) {
      const v = vitaCamera("s14", t);
      expect(v).toEqual(vitaCamera("s14", t));
      expect(Math.abs(v.dx)).toBeLessThanOrEqual(6);
      expect(Math.abs(v.dy)).toBeLessThanOrEqual(6);
      expect(Math.abs(v.z - 1)).toBeLessThanOrEqual(0.005);
      const corre = vitaCamera("s14", t, 5000);
      expect(Math.abs(corre.dx)).toBeLessThan(0.06);
      expect(Math.abs(corre.z - 1)).toBeLessThan(0.0001);
    }
    // due inquadrature non derivano allo stesso modo
    expect(vitaCamera("s14", 3).dx).not.toBeCloseTo(vitaCamera("s19", 3).dx, 3);
    // nel montaggio: ferma → la camera deriva un poco; fissa → resta quella; in corsa → quasi niente
    const ferma: Inquadratura = { id: "f", titolo: "", pagina: 1, durata: 5, disegna: () => ({ cam: { x: 100, y: -50, zoom: 1.5 }, livelli: [{ id: "a", contenuto: "<g/>" }] }) };
    const fissa: Inquadratura = { ...ferma, id: "g", disegna: () => ({ cam: { x: 100, y: -50, zoom: 1.5, fissa: true }, livelli: [{ id: "a", contenuto: "<g/>" }] }) };
    const corre: Inquadratura = { ...ferma, id: "h", disegna: (t) => ({ cam: { x: 100 + 400 * t, y: -50, zoom: 1.5 }, livelli: [{ id: "a", contenuto: "<g/>" }] }) };
    const macro: Inquadratura = { ...ferma, id: "m", disegna: () => ({ cam: { x: 0, y: 0, zoom: 1 }, livelli: [{ id: "a", contenuto: "<g/>", schermo: true }] }) };
    let mossa = 0;
    for (const t of [0.5, 1.7, 3.1]) {
      const c = cameraViva(ferma, ferma.disegna!(t, new Defs(), { t, bocca: () => 0 }), t);
      mossa = Math.max(mossa, Math.abs(c.x - 100) * 1.5, Math.abs(c.y + 50) * 1.5);
      expect(Math.abs(c.x - 100) * 1.5).toBeLessThanOrEqual(6);
      expect(cameraViva(fissa, fissa.disegna!(t, new Defs(), { t, bocca: () => 0 }), t)).toEqual({ x: 100, y: -50, zoom: 1.5, fissa: true });
      const k = cameraViva(corre, corre.disegna!(t, new Defs(), { t, bocca: () => 0 }), t);
      expect(Math.abs(k.x - (100 + 400 * t)) * 1.5).toBeLessThan(0.05);
      const m = cameraViva(macro, macro.disegna!(t, new Defs(), { t, bocca: () => 0 }), t);
      expect(m.vitaSchermo).toBeDefined();
      expect(m.x).toBe(0);
    }
    expect(mossa).toBeGreaterThan(0.5);
  });

  it("i passaggi piegano l'erba vicina e non quella lontana: via da chi passa davanti, strascico dietro", () => {
    const p = { x: 1000, raggio: 150, forza: 1, verso: 1 as const };
    expect(pieghaDiPassaggio(1060, p)).toBeGreaterThan(0.3); // davanti: via da lui (verso +x)
    expect(pieghaDiPassaggio(940, p)).toBeLessThan(-0.3); // dietro: via da lui (verso −x)
    expect(pieghaDiPassaggio(3000, p)).toBe(0);
    expect(pieghaDiPassaggio(-500, p)).toBe(0);
    // lo strascico dietro è più lungo della campana davanti
    expect(Math.abs(pieghaDiPassaggio(1000 - 300, p))).toBeGreaterThan(Math.abs(pieghaDiPassaggio(1000 + 300, p)));
    // nel kit: con o senza passaggi, lontano l'erba è la stessa; vicino no
    expect(piegaErba(4000, 1, METEO_SERENO, [p])).toBe(piegaErba(4000, 1, METEO_SERENO));
    expect(piegaErba(1080, 1, METEO_SERENO, [p])).not.toBe(piegaErba(1080, 1, METEO_SERENO));
    // girato dall'altra parte, davanti è a sinistra
    expect(pieghaDiPassaggio(940, { ...p, verso: -1 })).toBeLessThan(-0.3);
  });
});

describe("cartoni — il lago (ep02): la riva, le barche, i riflessi, la corda sul legno", () => {
  it("l'orlo, l'approdo, Rivalba e le Coppelle: suolo continuo; all'orlo le cose stanno dove la prosa le vuole (il molo e la barca sull'acqua, la tana e il masso all'asciutto)", () => {
    for (const L of [ORLO, APPRODO, RIVALBA, COPPELLE]) {
      for (let x = -3000; x < 6000; x += 7) expect(Math.abs(L.quota(x + 1) - L.quota(x)), `${L.id} x=${x}`).toBeLessThan(3);
      for (const [x, y] of L.profilo) expect(L.quota(x)).toBeCloseTo(y, 6);
    }
    const q = LAGO_VESPRO.quota; // y cresce verso il basso: sotto il pelo dell'acqua = quota > q
    for (const x of [RIVA.molo[0], RIVA.molo[1] - 60, RIVA.barca, RIVA.largo]) expect(ORLO.quota(x), `acqua a x=${x}`).toBeGreaterThan(q);
    for (const x of [RIVA.custode, RIVA.tana, RIVA.ciglio, ...RIVA.secche, RIVA.reti]) expect(ORLO.quota(x), `asciutto a x=${x}`).toBeLessThan(q);
    expect(RIVA.molo[0]).toBeLessThan(RIVA.molo[1]);
  });

  it("Rivalba (ep03): i Massi del Consiglio escono dall'acqua uno accanto all'altro, il più alto è quello da cui si parla; passerelle, molo e barca sull'acqua, la tana e il sentiero all'asciutto", () => {
    const q = LAGO_VESPRO.quota;
    const alte = CUORE.massi.map(([, , h]) => h);
    expect(Math.max(...alte)).toBe(alte[CUORE.alto]);
    CUORE.massi.forEach(([x, w], i) => {
      expect(RIVALBA.quota(x), `sotto il masso ${i} c'è acqua`).toBeGreaterThan(q);
      expect(sulMassoDelConsiglio(i)[1], `la cima del masso ${i} sta sopra l'acqua`).toBeLessThan(q);
      if (i > 0) {
        const [xp, wp] = CUORE.massi[i - 1];
        const salto = x - w / 2 - (xp + wp / 2);
        expect(salto, `tra il masso ${i - 1} e il ${i}: un passo`).toBeGreaterThan(20);
        expect(salto, `tra il masso ${i - 1} e il ${i}: un passo`).toBeLessThan(110);
      }
    });
    for (const [a, b] of CUORE.passerelle) for (const x of [a, (a + b) / 2, b]) expect(RIVALBA.quota(x), `acqua sotto la passerella a x=${x}`).toBeGreaterThan(q);
    for (const x of [CUORE.molo[0], CUORE.barca, CUORE.barca - CUORE.lunghezzaBarca / 2 - 40, CUORE.barca + CUORE.lunghezzaBarca / 2]) expect(RIVALBA.quota(x), `acqua a x=${x}`).toBeGreaterThan(q);
    for (const x of [CUORE.molo[0] + 10, CUORE.fondoPasserella]) expect(sullaPasserella(x)).toBeLessThan(q);
    for (const x of [CUORE.tana, CUORE.sentiero[0], CUORE.sentiero[1]]) expect(RIVALBA.quota(x), `asciutto a x=${x}`).toBeLessThan(q);
  });

  it("una barca a galla dondola poco, sempre uguale per lo stesso nome; la calma la ferma", () => {
    for (let t = 0; t < 60; t += 0.37) {
      const a = galleggia(t, "barca");
      expect(Math.abs(a.dy)).toBeLessThan(5);
      expect(Math.abs(a.ang)).toBeLessThan(1.5);
      expect(galleggia(t, "barca")).toEqual(a);
      const ferma = galleggia(t, "barca", 0);
      expect(Math.abs(ferma.dy) + Math.abs(ferma.ang)).toBe(0);
    }
  });

  it("il riflesso: capovolto attorno al pelo dell'acqua, solo sotto; sfumato ai bordi se serve", () => {
    const defs = new Defs("");
    const r = riflesso(defs, "prova", '<circle cx="0" cy="850" r="20"/>', 900, { t: 1, opacita: 0.6, sfuma: { c: [0, 850], r: 100 } });
    expect(r).toContain("translate(0 1800)scale(1 -1)");
    expect(r).toContain("clip-path");
    expect(r).toContain("mask=");
    expect(riflesso(new Defs(""), "vuoto", "", 900, { t: 1 })).toBe("");
  });

  it("la corda sul legno o nell'involto non ha le conche della pietra (quelle sono di ep01); il nodo nuovo c'è solo quando lo si fa", () => {
    const testo = (o: Partial<Parameters<typeof insertoCorda>[0]>) =>
      insertoCorda({ t: 1, luce: LUCI.giorno, defs: new Defs(""), srotolata: 1, lettura: -1, spinta: 0, ...o })
        .map((l) => l.contenuto)
        .join("");
    expect(testo({})).toContain("conca");
    expect(testo({ fondo: "legno" })).not.toContain("conca");
    expect(testo({ fondo: "foglie" })).not.toContain("conca");
    const senza = testo({ fondo: "legno", nuovi: [{ u: FINE_NODI + 0.05, fatto: 0 }] });
    const con = testo({ fondo: "legno", nuovi: [{ u: FINE_NODI + 0.05, fatto: 1 }] });
    expect(senza).toBe(testo({ fondo: "legno" }));
    expect(con.length).toBeGreaterThan(senza.length);
    expect(testo({ fondo: "legno", zampeLontra: { u: FINE_NODI + 0.1, strappo: 0.4, lavora: 1 } })).not.toMatch(/NaN|undefined|Infinity/);
  });

  it("la piena (ep04): l'acqua alta sta davanti a tutto, col pelo dove dice il livello, ma solo dove il suolo è sotto il pelo; senza piena non c'è", () => {
    const V = palcoscenico(RIVALBA);
    const cam = { x: CUORE.riva, y: 800, zoom: 0.5 };
    const livelli = (piena?: Piena) => V.scena(1, new Defs(""), { cam, luce: LUCI.notte, piena });
    expect(livelli().some((l) => l.id === "piena")).toBe(false);
    const P: Piena = { livello: 40, corrente: 0.4 };
    const liv = livelli(P).find((l) => l.id === "piena");
    expect(liv).toBeDefined();
    expect(liv!.contenuto).not.toMatch(/NaN|undefined|Infinity/);
    const d = liv!.contenuto.match(/ d="M([^"]+)Z"/)![1];
    const pts = d.split("L").map((c) => c.trim().split(/[ ,]+/).map(Number));
    const sopra = pts.slice(0, pts.length / 2);
    const sotto = pts.slice(pts.length / 2).reverse();
    const yF = LAGO_VESPRO.quota - P.livello;
    let asciutto = 0;
    sopra.forEach(([x, y], i) => {
      expect(Math.abs(y - yF), `il pelo della piena a x=${x}`).toBeLessThan(4);
      if (x >= CUORE.riva && RIVALBA.quota(x) + 3 < y) {
        asciutto++;
        expect(sotto[i][1], `x=${x}: sull'asciutto la piena non c'è`).toBeCloseTo(y, 1);
      } else expect(sotto[i][1], `x=${x}: sotto il pelo, l'acqua`).toBeGreaterThan(y);
    });
    expect(asciutto, "la camera guarda anche la riva asciutta").toBeGreaterThan(3);
  });

  it("le rive basse (ep04): le tane stanno nell'argine sopra il pelo dell'acqua, fuori dal varco; il varco è una bocca nell'argine, col fondo tra la cima e l'acqua", () => {
    const q = LAGO_VESPRO.quota;
    for (let x = -3000; x < 3000; x += 7) expect(Math.abs(RIVE_BASSE.quota(x + 1) - RIVE_BASSE.quota(x)), `x=${x}`).toBeLessThan(3);
    const fondo = nelVarco()[1];
    const cima = RIVE_BASSE.quota(RIVE.varco + RIVE.mezzoVarco + 300);
    expect(cima, "la cima dell'argine sta più su del fondo del varco").toBeLessThan(fondo - 40);
    expect(fondo, "il fondo del varco sta sopra l'acqua di sempre: ci passa la piena, non la calma").toBeLessThan(q);
    expect(Math.abs(q - fondo - RIVE.sogliaVarco)).toBeLessThan(2);
    for (const [x, w] of RIVE.tane) {
      expect(Math.abs(x - RIVE.varco), `la tana a x=${x} sta fuori dal varco`).toBeGreaterThan(RIVE.mezzoVarco + w / 2);
      expect(RIVE_BASSE.quota(x), `sopra la tana a x=${x} c'è l'argine`).toBeLessThan(q - RIVE.sogliaTane - 30);
    }
    expect(RIVE.tane[RIVE.crolla], "la tana che cede è una delle tane").toBeDefined();
  });

  it("i pupazzi e gli attrezzi di ep04 (la lince che porta, la rana, Rèmolo, la lontra che nuota o morde il remo, la custodia, gli inserti del nodo) sono ben disegnati e sempre uguali", () => {
    const disegni = (t: number) => {
      const defs = new Defs("");
      const ctx = (id: string) => ({ luce: LUCI.notte, defs, id });
      return [
        lince({ t, modo: "in piedi", seme: "a", porta: "cucciolo", fase: t, ampiezza: 1, bagnata: 1, trema: 0.5 }, ctx("l1")),
        lince({ t, modo: "in piedi", seme: "b", porta: "cesta", volo: 0.7 }, ctx("l2")),
        rana({ t, canta: 1, seme: "r" }, ctx("r")),
        testuggine({ t, collo: 0.8, liscio: true, respiro: 0.6, cenno: 0.5, fase: t * 0.3, bocca: 0.4 }, ctx("t")),
        lontraCheNuota({ t, seme: "n", travolta: 0.7, bocca: 0.5 }, ctx("n")),
        lontra({ t, zampe: "asta", morde: 0.8, scheggia: 1 }, ctx("b")),
        lontra({ t, zampe: "ferme", seme: "gente", bocca: 0.5 }, ctx("g")),
        custodiaDelPegno(LUCI.alba, defs, "c", Math.min(1, t / 3)),
        scagliaDiRemo(LUCI.alba, [0, 0], -10),
        ...insertoNodino({ t, luce: LUCI.alba, defs, zampa: Math.min(1, t / 2), spinta: 0.5 }).map((l) => l.contenuto),
        ...insertoCorda({ t, luce: LUCI.alba, defs, srotolata: 1, lettura: -1, spinta: 0.2, fondo: "coppelle", nuovi: [{ u: 0.68, fatto: Math.min(1, t / 3), tipo: "corda", pegno: "remo" }], zampeZara: { u: 0.68, lavora: 1, stringe: Math.min(1, t / 3) } }).map((l) => l.contenuto),
      ].join("") + defs.markup();
    };
    for (const t of [0, 1.3, 2.7, 7.9]) {
      const d = disegni(t);
      expect(d).not.toMatch(/NaN|undefined|Infinity/);
      expect(disegni(t)).toBe(d);
    }
  });

  it("il martin pescatore posato (anche offeso e bagnato) è ben disegnato e sempre uguale", () => {
    const ctx = { luce: LUCI.giorno, defs: new Defs(""), id: "mp" };
    for (const t of [0, 1.3, 7.9]) {
      const d = martinPescatore({ t, modo: "posato", offeso: 1, bagnato: 1 }, ctx);
      expect(d).not.toMatch(/NaN|undefined|Infinity/);
      expect(martinPescatore({ t, modo: "posato", offeso: 1, bagnato: 1 }, ctx)).toBe(d);
    }
  });
});

describe("cartoni — il palco vivo: nuvole nel mondo, profondità, ombre portate, primo piano sfocato", () => {
  const opz = (cam: { x: number; y: number; zoom: number }, t = 1, luce = LUCI.giorno): OpzPalco => ({ luogo: SOGLIA, cam, t, luce, meteo: METEO_SERENO, defs: new Defs("") });

  it("le nuvole stanno nel mondo: due camere vedono cieli diversi, la stessa camera lo stesso; col tempo derivano senza sparire", () => {
    const a = nuvole(opz({ x: 0, y: -150, zoom: 1.2 }), 0);
    const b = nuvole(opz({ x: 2600, y: -150, zoom: 1.2 }), 0);
    expect(a.length).toBeGreaterThan(200);
    expect(b.length).toBeGreaterThan(200);
    expect(a).not.toBe(b);
    expect(nuvole(opz({ x: 0, y: -150, zoom: 1.2 }), 0)).toBe(a);
    const dopo = nuvole(opz({ x: 0, y: -150, zoom: 1.2 }, 40), 0);
    expect(dopo.length).toBeGreaterThan(200);
    expect(dopo).not.toBe(a);
  });

  it("l'ombra portata sta dal lato opposto alla luce e si allunga con la radenza; di notte è appena un velo", () => {
    const centro = (luce: typeof LUCI.giorno, verso: 1 | -1 = 1) => {
      const d = ombraPortata(new Defs(""), "x", luce, { larghezza: 50, lunghezza: 100, verso }).match(/ d="M(-?[\d.]+) (-?[\d.]+)a(-?[\d.]+) /)!;
      const rx = Number(d[3]);
      return { cx: Number(d[1]) + rx, rx };
    };
    expect(centro({ ...LUCI.giorno, lato: 1 }).cx).toBeLessThan(0);
    expect(centro({ ...LUCI.giorno, lato: -1 }).cx).toBeGreaterThan(0);
    // un disegno specchiato (verso −1): l'ombra resta dal lato giusto a schermo
    expect(centro({ ...LUCI.giorno, lato: 1 }, -1).cx).toBeGreaterThan(0);
    expect(centro({ ...LUCI.giorno, radenza: 0.9 }).rx).toBeGreaterThan(centro({ ...LUCI.giorno, radenza: 0.1 }).rx);
    expect(Math.abs(centro({ ...LUCI.giorno, radenza: 0.9 }).cx)).toBeGreaterThan(Math.abs(centro({ ...LUCI.giorno, radenza: 0.1 }).cx));
    const op = (luce: typeof LUCI.giorno) => {
      const defs = new Defs("");
      ombraPortata(defs, "x", luce, { larghezza: 50, lunghezza: 100 });
      return Number(defs.markup().match(/stop-opacity="([\d.]+)"/)![1]);
    };
    expect(op(LUCI.notte)).toBeGreaterThan(0);
    expect(op(LUCI.notte)).toBeLessThan(op(LUCI.giorno) * 0.5);
  });

  it("il livello di primo piano ha il filtro di sfocatura, e nessun altro livello lo ha", () => {
    const V = palcoscenico(SOGLIA);
    for (const primo of [true, "erba", "foglie"] as const) {
      const defs = new Defs("");
      const liv = V.scena(1, defs, { cam: { x: 0, y: -150, zoom: 1.2 }, luce: LUCI.giorno, primo });
      const pp = liv.find((l) => l.id === "primo")!;
      expect(pp, String(primo)).toBeDefined();
      expect(pp.filtro).toMatch(/^url\(#/);
      expect(pp.contenuto.length).toBeGreaterThan(100);
      for (const l of liv) if (l.id !== "primo") expect(l.filtro, l.id).toBeUndefined();
      expect((defs.markup().match(/feGaussianBlur/g) ?? []).length).toBe(1);
    }
    const senza = V.scena(1, new Defs(""), { cam: { x: 0, y: -150, zoom: 1.2 }, luce: LUCI.giorno });
    expect(senza.some((l) => l.id === "primo")).toBe(false);
    expect(senza.every((l) => !l.filtro)).toBe(true);
  });

  it("l'ombra del versante lungo il profilo non fa cuciture: stop in ordine, mai due uguali, salti d'opacità piccoli (a ogni zoom)", () => {
    const V = palcoscenico(SOGLIA);
    for (const cam of [{ x: -665, y: 238, zoom: 0.23 }, { x: -20, y: -60, zoom: 0.98 }, { x: -34, y: -172, zoom: 1.78 }, { x: 250, y: -110, zoom: 1.2 }]) {
      const defs = new Defs("");
      V.scena(1, defs, { cam, luce: LUCI.giorno });
      const grad = defs.markup().match(/<linearGradient id="suolo-ombra"[^>]*>(.*?)<\/linearGradient>/)![1];
      const stop = [...grad.matchAll(/offset="([\d.]+)"[^>]*stop-opacity="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
      expect(stop.length, `zoom ${cam.zoom}`).toBeGreaterThan(20);
      for (let i = 1; i < stop.length; i++) {
        expect(stop[i][0], `zoom ${cam.zoom}: offset ${i}`).toBeGreaterThan(stop[i - 1][0]);
        expect(Math.abs(stop[i][1] - stop[i - 1][1]), `zoom ${cam.zoom}: salto allo stop ${i}`).toBeLessThan(0.06);
      }
    }
  });

  it("i pennelli nuovi sono deterministici (stesso input → stessa stringa) e senza caso di sistema", () => {
    const o = opz({ x: -600, y: 200, zoom: 0.5 }, 2.3, LUCI.tramonto);
    const colline = [{ seme: "prova/colline", base: 500, alt: 150, col: "#4f5f3a", fos: 0.4, x0: -9000, x1: 9000, alberi: 0.8 }];
    const bosco = { seme: "prova/bosco", base: 430, alt: 60, col: "#4f5f3a", fos: 0.3, x0: -9000, x1: 9000 };
    const una = () => [collineLontane(o, 0.45, colline), boscoLontano(o, 0.4, bosco), primoPiano(o, 1.9, "foglie"), ombraPortata(o.defs, "p", o.luce, { larghezza: 30, lunghezza: 80, pendenza: 0.2 })].join("|");
    const d = una();
    expect(d).toBe(una());
    expect(d.split("|").every((x) => x.length > 100)).toBe(true);
    expect(d).not.toMatch(/NaN|undefined|Infinity/);
    expect(leggi("cartoni/scene/pittura.ts")).not.toMatch(/Math\.random|Date\.now/);
  });
});

describe("cartoni — i temi della serie (cartoni/audio/temi.ts): la musica che torna", () => {
  const temi = Object.entries(TEMI).filter(([, v]) => Array.isArray(v)) as [string, readonly unknown[]][];

  it("ogni tema è fatto bene: note in fila, durate positive, dentro l'estensione degli strumenti", () => {
    expect(temi.length).toBeGreaterThanOrEqual(8);
    for (const [nome, tema] of temi) {
      if (typeof tema[0] === "number") {
        for (const m of tema as number[]) expect(m, nome).toBeGreaterThanOrEqual(24);
        continue; // un ostinato nel basso: una nota per battito
      }
      let prima = -1;
      for (const [b, d, m] of tema as [number, number, number][]) {
        expect(b, nome).toBeGreaterThanOrEqual(prima);
        expect(d, nome).toBeGreaterThan(0);
        expect(m, nome).toBeGreaterThanOrEqual(48);
        expect(m, nome).toBeLessThanOrEqual(96);
        prima = b;
      }
    }
  });

  it("il riflesso è il tema del lago capovolto, Cervara quello di Zara (specchi diatonici attorno al Re)", () => {
    const scala = [62, 64, 66, 67, 69, 71, 73]; // Re maggiore
    const grado = (m: number) => {
      const o = Math.floor((m - 62) / 12);
      const i = scala.indexOf(m - 12 * o);
      expect(i, `nota ${m} fuori dalla scala`).toBeGreaterThanOrEqual(0);
      return o * 7 + i;
    };
    const nota = (g: number) => scala[((g % 7) + 7) % 7] + 12 * Math.floor(g / 7);
    const asse = grado(74);
    expect(TEMI.RIFLESSO.length).toBe(TEMI.LAGO.length);
    TEMI.LAGO.forEach(([b, d, m], i) => expect(TEMI.RIFLESSO[i]).toEqual([b, d, nota(2 * asse - grado(m))]));
    // Cervara è lo specchio di Zara: le sue note capovolte, e lente il doppio
    expect(TEMI.CERVARA.length).toBe(TEMI.ZARA.length);
    TEMI.ZARA.forEach(([b, d, m], i) => expect(TEMI.CERVARA[i]).toEqual([b * 2, d * 2, nota(2 * asse - grado(m))]));
  });
});

describe("cartoni — la parola: chi parla, e con che sillabe", () => {
  it("una didascalia si spezza in narrazione e battute (con chi le dice)", () => {
    const s = segmenta("«Anch'io,» disse il rinoceronte, e girò la testa. «Rocco.»", "rocco");
    expect(s.map((x) => [x.tipo, x.chi, x.testo])).toEqual([
      ["battuta", "rocco", "Anch'io,"],
      ["narrazione", "narratrice", "disse il rinoceronte, e girò la testa."],
      ["battuta", "rocco", "Rocco."],
    ]);
    expect(segmenta("«No,» disse Zara.", ["zara"])[0].chi).toBe("zara");
    expect(segmenta("«Ora tocca a te,» aveva detto lui.")[0].chi).toBe("narratrice");
    expect(segmenta("La collina restò indietro.")).toEqual([{ tipo: "narrazione", testo: "La collina restò indietro.", chi: "narratrice" }]);
  });

  it("le sillabe italiane (alla buona, quanto basta al ritmo)", () => {
    expect(sillabeParola("collina")).toEqual(["col", "li", "na"]);
    expect(sillabeParola("Spondalta")).toEqual(["Spon", "dal", "ta"]);
    expect(sillabeParola("aspetta")).toEqual(["a", "spet", "ta"]);
    expect(sillabeParola("sopra")).toEqual(["so", "pra"]);
    expect(sillabeParola("giovane")).toEqual(["gio", "va", "ne"]);
  });

  it("accento e punteggiatura: l'accento scritto vince; la domanda e la frase tronca si vedono", () => {
    const s = sillabe("La conosci? Così—");
    expect(s.find((x) => x.testo === "sì")?.tonica).toBe(true);
    expect(s.find((x) => x.testo === "sci")?.pausa).toBe("domanda");
    expect(s[s.length - 1].pausa).toBe("tronca");
  });
});

describe("cartoni — le voci", () => {
  it("il piano di una battuta: sillabe in fila dentro la durata, deterministico, al passo della voce", () => {
    const p = pianifica("Nella tua ombra mi sono sentita al sicuro.", VOCI.zara);
    expect(pianifica("Nella tua ombra mi sono sentita al sicuro.", VOCI.zara)).toEqual(p);
    let t = 0;
    for (const s of p.sillabe) {
      expect(s.t0).toBeGreaterThanOrEqual(t - 1e-9);
      expect(s.t1).toBeGreaterThan(s.t0);
      t = s.t1;
    }
    expect(t).toBeCloseTo(p.durata, 9);
    // 15 sillabe al passo di Zara: tra 0.6× e 1.6× del tempo nominale
    expect(p.durata).toBeGreaterThan((15 / VOCI.zara.ritmo) * 0.6);
    expect(p.durata).toBeLessThan((15 / VOCI.zara.ritmo) * 1.6);
    // Rocco parla più piano di Zara
    expect(pianifica("Dove passo io, passi tu.", VOCI.rocco).durata).toBeGreaterThan(pianifica("Dove passo io, passi tu.", VOCI.zara).durata);
  });

  it("la bocca: chiusa fuori dalla battuta e sulle consonanti di labbra, aperta sulle vocali", () => {
    const p = pianifica("Sono giovane.", VOCI.zara);
    expect(boccaBattuta(p, -0.5)).toBe(0);
    expect(boccaBattuta(p, p.durata + 0.5)).toBe(0);
    const s = p.sillabe[1];
    expect(boccaBattuta(p, (s.t0 + s.tc + s.t1) / 2)).toBeGreaterThan(0.3);
    const m = pianifica("Mamma mia.", { ...VOCI.rocco, esita: 0 });
    const lab = m.sillabe.find((x) => "mbp".includes(x.cons) && x.tc > 0.03)!;
    expect(boccaBattuta(m, lab.t0 + lab.tc / 2)).toBe(0);
  });

  it("il grammelot suona: niente NaN, niente saturazione, e non è silenzio", () => {
    for (const chi of Object.keys(VOCI)) {
      const x = suonaBattuta(pianifica("Dove va, il resto?", VOCI[chi]), VOCI[chi]);
      let picco = 0;
      let e = 0;
      let finiti = true;
      for (const v of x) {
        finiti &&= Number.isFinite(v);
        picco = Math.max(picco, Math.abs(v));
        e += v * v;
      }
      expect(finiti, chi).toBe(true);
      expect(picco).toBeLessThan(1);
      expect(Math.sqrt(e / x.length)).toBeGreaterThan(0.01);
    }
  });

  it("con le voci ogni didascalia dura quanto la sua voce, e la storia aspetta (tutto in fila, niente accavallamenti)", () => {
    // una ripresa finta della narratrice per l'unico pezzo narrato dell'inquadratura b
    const narr: Narrazione = { voce: "prova", stato: "provino", clip: { [chiaveClip("b", 0, 0)]: { testo: "La collina restò indietro.", durata: 3.4, file: "b-0-0.ogg" } } };
    expect(daNarrare(PROVA, VOCI).map((p) => p.chiave)).toEqual([chiaveClip("a", 0, 1), chiaveClip("b", 0, 0)]);
    const ep = conVoce(PROVA, { voci: VOCI, narrazione: narr });
    expect(ep.senzaRipresa).toEqual([`${chiaveClip("a", 0, 1)}: «disse lui.»`]);
    expect(ep.voci.map((v) => [v.q, v.tipo, v.chi])).toEqual([
      ["a", "battuta", "rocco"],
      ["a", "battuta", "zara"],
      ["b", "narrazione", "narratrice"],
    ]);
    const sc = scaletta(ep);
    for (const v of ep.voci) {
      const p = sc.find((x) => x.q.id === v.q)!;
      const d = p.q.didascalie![v.didascalia];
      // la voce sta dentro la sua didascalia, con un respiro prima e un margine dopo
      expect(v.tg).toBeGreaterThanOrEqual(p.inizio + d.da + 0.29);
      expect(v.tg + v.durata).toBeLessThanOrEqual(p.inizio + d.a - 0.59);
    }
    for (let i = 1; i < ep.voci.length; i++) expect(ep.voci[i].tg).toBeGreaterThanOrEqual(ep.voci[i - 1].tg + ep.voci[i - 1].durata);
    // la scena si è allungata quanto serviva, e il tempo della storia non torna mai indietro
    expect(durata(ep)).toBeGreaterThanOrEqual(durata(PROVA));
    for (const T of Object.values(ep.tempi)) {
      for (let k = 1; k < T.nodi.length; k++) {
        expect(T.nodi[k][0]).toBeGreaterThanOrEqual(T.nodi[k - 1][0]);
        expect(T.nodi[k][1]).toBeGreaterThanOrEqual(T.nodi[k - 1][1]);
      }
    }
    // i suoni seguono: i passi restano dentro la loro inquadratura
    for (const s of suoni(ep)) expect(s.tg + (s.durata ?? 0)).toBeLessThanOrEqual(sc[0].fine + 1e-6);
  });
});

describe("cartoni — le battute registrate", () => {
  it("una battuta registrata prende il posto del grammelot, e la bocca segue il suo volume", () => {
    const chiave = chiaveClip("a", 0, 0);
    expect(daRecitare(PROVA, VOCI).map((b) => [b.chiave, b.chi, b.testo])).toEqual([
      [chiave, "rocco", "Sei piccola,"],
      [chiaveClip("a", 1, 0), "zara", "Sono giovane."],
    ]);
    const b: Battute = {
      voci: { rocco: { voce: "prova", stato: "provino" } },
      clip: { [chiave]: { chi: "rocco", voce: "prova", testo: "Sei piccola,", durata: 0.4, file: "a-0-0.ogg", bocca: "0599" } },
    };
    const ep = conVoce(PROVA, { voci: VOCI, battute: b });
    const rocco = ep.voci.find((v) => v.chi === "rocco")!;
    expect(rocco.clip?.file).toBe("a-0-0.ogg");
    expect(rocco.piano).toBeUndefined();
    expect(rocco.durata).toBe(0.4);
    // Zara non è registrata: resta in grammelot, e si dice
    expect(ep.voci.find((v) => v.chi === "zara")?.piano).toBeDefined();
    expect(ep.senzaRegistrazione).toEqual([`${chiaveClip("a", 1, 0)} (zara): «Sono giovane.»`]);
    // la bocca: 0 prima, aperta dove la ripresa è forte, 0 dopo
    expect(boccaRipresa("0599", -0.1)).toBe(0);
    expect(boccaRipresa("0599", 0.1)).toBeGreaterThan(0.9);
    expect(boccaRipresa("0599", 0.2)).toBe(0);
    // un testo diverso da quello della didascalia non vale: si torna al grammelot
    const sbagliata = conVoce(PROVA, { voci: VOCI, battute: { ...b, clip: { [chiave]: { ...b.clip[chiave], testo: "Sei grande," } } } });
    expect(sbagliata.voci.find((v) => v.chi === "rocco")?.piano).toBeDefined();
  });
});

describe("cartoni — le voci della saga: una per ruolo, e poi sempre quella (cartoni/voce/voce.json)", () => {
  type Ruolo = { stato: string; voce: string | null; provvisoria?: string; provini?: string[] };
  type Saga = {
    /** `rimandati`: gli episodi che tengono la narrazione di prima, come provino, finché non la legge la voce prossima */
    narratrice: Ruolo & { rimandati?: string[] };
    personaggi: Record<string, Ruolo>;
    candidate: Record<string, { motore: string; modello: string; lentezza: number; variazione?: number; cadenza?: number; tono?: number; licenza: string }>;
  };
  const saga: Saga = JSON.parse(leggi("cartoni/voce/voce.json"));
  const ruoli: [string, Ruolo][] = [["narratrice", saga.narratrice], ...Object.entries(saga.personaggi)];
  const attuale = (r: Ruolo) => r.voce ?? r.provvisoria;

  it("ogni ruolo è chiaro: scelta (una candidata) o da scegliere (con una provvisoria); i provini sono candidate", () => {
    const nomi = Object.keys(saga.candidate);
    for (const [nome, r] of ruoli) {
      expect(["da-scegliere", "scelta"], nome).toContain(r.stato);
      if (r.stato === "scelta") expect(nomi, nome).toContain(r.voce);
      else {
        expect(r.voce, nome).toBeNull();
        expect(nomi, nome).toContain(r.provvisoria);
      }
      for (const pv of r.provini ?? []) expect(nomi, `${nome}: provino ${pv}`).toContain(pv);
    }
    for (const [nome, c] of Object.entries(saga.candidate)) {
      expect(["piper", "kokoro", "sibilia", "qwen", "persona"], nome).toContain(c.motore);
      expect(c.lentezza, nome).toBeGreaterThan(0);
      expect(c.licenza.length, nome).toBeGreaterThan(10);
    }
  });

  it("due ruoli non hanno mai la stessa voce, e ogni personaggio ha il suo profilo nel cast", () => {
    const usate = ruoli.map(([, r]) => attuale(r));
    expect(new Set(usate).size).toBe(usate.length);
    for (const p of Object.keys(saga.personaggi)) expect(Object.keys(VOCI), p).toContain(p);
  });

  it("ogni episodio registrato usa le voci della saga (e finché una voce non è scelta, le sue riprese sono provini) — con le stesse impostazioni: la stessa voce suona uguale in tutti gli episodi", () => {
    const dir = join(ROOT, "cartoni/episodi");
    const episodi = existsSync(dir) ? readdirSync(dir) : [];
    for (const id of episodi) {
      const fn = join(dir, id, "voce/narrazione.json");
      if (existsSync(fn)) {
        const n: Narrazione = JSON.parse(readFileSync(fn, "utf8"));
        if (saga.narratrice.rimandati?.includes(id)) {
          expect(Object.keys(saga.candidate), id).toContain(n.voce);
          expect(n.stato, `${id}: la narrazione è rimandata, le sue riprese sono provini`).toBe("provino");
        } else {
          expect(n.voce, `${id}: la narratrice della saga è ${attuale(saga.narratrice)}`).toBe(attuale(saga.narratrice));
          expect(n.stato, id).toBe(saga.narratrice.stato === "scelta" ? "definitiva" : "provino");
        }
        expect(n.impronta, `${id}: la narrazione è registrata con impostazioni di «${n.voce}» diverse da quelle di voce.json: riregistrala (narra.ts --episodio ${id} --chi narratrice)`).toBe(impronta(saga.candidate[n.voce]));
      }
      const fb = join(dir, id, "voce/battute.json");
      if (existsSync(fb)) {
        const b: Battute = JSON.parse(readFileSync(fb, "utf8"));
        for (const [chi, v] of Object.entries(b.voci)) {
          const r = saga.personaggi[chi];
          expect(r, `${id}: ${chi} non ha un ruolo in voce.json`).toBeDefined();
          expect(v.voce, `${id}: la voce di ${chi} è ${attuale(r)}`).toBe(attuale(r));
          expect(v.stato, `${id}: ${chi}`).toBe(r.stato === "scelta" ? "definitiva" : "provino");
          expect(v.impronta, `${id}: le battute di ${chi} sono registrate con impostazioni di «${v.voce}» diverse da quelle di voce.json: riregistrale (narra.ts --episodio ${id} --chi ${chi})`).toBe(impronta(saga.candidate[v.voce]));
        }
        for (const [k, c] of Object.entries(b.clip)) expect(c.voce, `${id} ${k}`).toBe(b.voci[c.chi!]?.voce);
      }
    }
  });
});

describe("cartoni — i brani della saga (cartoni/brani/): canzoni registrate, coi versi del canone", () => {
  const brani: Brani = JSON.parse(leggi("cartoni/brani/brani.json"));
  const voci = Object.entries(brani).filter(([k]) => !k.startsWith("_"));

  it("ogni brano ha il suo file, le sezioni in fila dentro la durata, i versi in ordine dentro le sezioni, la fonte e la licenza", () => {
    expect(voci.length).toBeGreaterThan(0);
    for (const [id, b] of voci) {
      expect(existsSync(join(ROOT, "cartoni/brani", b.file)), `${id}: ${b.file}`).toBe(true);
      expect(statSync(join(ROOT, "cartoni/brani", b.file)).size, id).toBeGreaterThan(10_000);
      const sez = Object.values(b.sezioni).sort((x, y) => x[0] - y[0]);
      expect(sez[0][0], id).toBe(0);
      expect(sez[sez.length - 1][1], id).toBeCloseTo(b.durata, 3);
      for (let i = 1; i < sez.length; i++) expect(sez[i][0], id).toBeCloseTo(sez[i - 1][1], 6);
      b.versi.forEach((v, i) => {
        expect(v.a, `${id}: ${v.testo}`).toBeGreaterThan(v.da);
        if (i > 0) expect(v.da, `${id}: ${v.testo}`).toBeGreaterThanOrEqual(b.versi[i - 1].a);
        expect(v.a, id).toBeLessThanOrEqual(b.durata);
      });
      expect(b.fonte.length, id).toBeGreaterThan(20);
      expect(b.licenza.length, id).toBeGreaterThan(20);
    }
  });

  it("i versi cantati sono quelli del canone, alla lettera e in ordine", () => {
    for (const [id, b] of voci) {
      if (!b.testo) continue;
      const canone = leggi(b.testo);
      // nel canone i versi stanno in corsivo, uno dopo l'altro, separati da « / »
      const blocco = canone.split(/\n\s*\n/).find((p) => p.includes(b.versi[0].testo)) ?? "";
      const corsivo = blocco.slice(blocco.indexOf("*") + 1, blocco.lastIndexOf("*"));
      const righe = corsivo.replace(/\s+/g, " ").split(" / ").map((r) => r.trim());
      expect(b.versi.map((v) => v.testo), id).toEqual(righe);
    }
  });

  it("i versi compaiono col canto, e sotto un brano la storia non rallenta (se una voce ne avesse bisogno, si dice)", () => {
    const b = brani["ninna-nanna"];
    const uso = { id: "ninna-nanna", da: 2, dal: 15 };
    const versi = versiCantati("ninna-nanna", b, uso, 1);
    expect(versi.length).toBe(b.versi.length);
    expect(versi[0].da).toBeCloseTo(2 + (b.versi[0].da - 15) - 0.25, 6);
    expect(versi.every((d) => d.canto === "ninna-nanna" && d.pensiero)).toBe(true);
    const fine = versi[versi.length - 1].a + 1;
    const conBrano = (narrata: { da: number; a: number }): Episodio => ({
      ...PROVA,
      inquadrature: [{ ...PROVA.inquadrature[0], durata: fine + 4, brano: uso, didascalie: [{ ...narrata, pagina: 1, testo: "Zara non la cantò." }, ...versi] }],
    });
    const narr = (durata: number) => ({ voce: "x", stato: "definitiva" as const, clip: { "a/0/0": { testo: "Zara non la cantò.", durata, file: "x.ogg" } } });
    // una voce che ci sta nella sua didascalia, anche dentro la finestra del brano: niente da dire
    const ok = conVoce(conBrano({ da: 2.1, a: 3.9 }), { voci: VOCI, narrazione: narr(0.9) });
    expect(ok.fuoriTempo).toEqual([]);
    // una voce dentro la finestra che non ci sta: la storia dovrebbe rallentare sotto il brano → si dice
    const no = conVoce(conBrano({ da: 2.2, a: 3.0 }), { voci: VOCI, narrazione: narr(2.4) });
    expect(no.fuoriTempo.length).toBe(1);
    // e prima del brano la storia può rallentare quanto vuole
    const prima = conVoce({ ...conBrano({ da: 0, a: 0.6 }), inquadrature: [{ ...conBrano({ da: 0, a: 0.6 }).inquadrature[0], brano: { ...uso, da: 5 } }] }, { voci: VOCI, narrazione: narr(2.4) });
    expect(prima.fuoriTempo).toEqual([]);
    // i versi non si registrano (li canta il brano)
    expect(daNarrare(conBrano({ da: 0, a: 1.9 }), VOCI).map((p) => p.testo)).toEqual(["Zara non la cantò."]);
    // dove suona, a tempo vero
    const ep = conVoce(conBrano({ da: 0, a: 1.9 }), { voci: VOCI });
    const [posto] = postiDeiBrani(ep, brani);
    expect(posto.tg).toBeCloseTo(2, 6);
    expect(posto.dal).toBe(15);
    expect(posto.al).toBeCloseTo(b.durata, 6);
  });

  it("l'impronta di una voce cambia se cambia una delle sue impostazioni (e solo allora)", () => {
    const c = { motore: "piper", modello: "it_IT-paola-medium", lentezza: 1.38, variazione: 0.6, cadenza: 0.7, tono: 4 };
    expect(impronta(c)).toMatch(/^[0-9a-f]{8}$/);
    expect(impronta({ ...c })).toBe(impronta(c));
    expect(impronta({ ...c, descrizione: "altro" } as typeof c)).toBe(impronta(c));
    for (const k of ["lentezza", "variazione", "cadenza", "tono"] as const) expect(impronta({ ...c, [k]: c[k] + 0.01 }), k).not.toBe(impronta(c));
    expect(impronta({ ...c, modello: "it_IT-serena-high" })).not.toBe(impronta(c));
    // il coro (ep04) entra nell'impronta solo se c'è: le voci di prima restano quelle
    expect(impronta({ ...c, coro: undefined })).toBe(impronta(c));
    const coro = [{ modello: "if_sara", tono: 1, ritardo: 0.06, vol: 0.8 }];
    expect(impronta({ ...c, coro })).not.toBe(impronta(c));
    expect(impronta({ ...c, coro: [{ ...coro[0], ritardo: 0.07 }] })).not.toBe(impronta({ ...c, coro }));
  });
});

describe("cartoni — la serie: 24 episodi di ~5′, a quattro a quattro in 6 puntate di ~20′ (dal grafo della saga)", () => {
  const serie = puntate(JSON.parse(leggi("saga/trama/saga_graph.json")), titoliVolumi(leggi("saga/trama/volumi/README.md")));
  const tutti = serie.flatMap((p) => p.episodi);

  it("una puntata per volume, in ordine, col titolo del volume", () => {
    expect(serie.map((p) => p.numero)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(serie[0].titolo).toBe("i Laghi del Vespro");
    for (const p of serie) expect(p.titolo.length, `puntata ${p.numero}`).toBeGreaterThan(3);
  });

  it("ogni episodio della saga sta in una puntata sola: quattro per puntata, 24 in tutto, in ordine", () => {
    expect(tutti.length).toBe(24);
    expect(new Set(tutti).size).toBe(24);
    expect(tutti).toEqual([...tutti].sort());
    for (const p of serie) expect(p.episodi.length, `puntata ${p.numero}: ${p.episodi.join(", ")}`).toBe(4);
    expect(puntataDi(serie, "ep01")?.numero).toBe(1);
    expect(puntataDi(serie, "ep24")?.numero).toBe(6);
  });

  it("ogni episodio ha la sua prosa, col titolo in testa (il titolo del suo capitolo nella puntata)", () => {
    for (const id of tutti) {
      const f = `saga/prosa/${id}.md`;
      expect(existsSync(join(ROOT, f)), f).toBe(true);
      expect(titoloDallaProsa(leggi(f)), f).toBeTruthy();
    }
  });

  it("la durata di un episodio mira a ~5′ (e quattro fanno una puntata di ~20′)", () => {
    expect(DURATA_EPISODIO.min).toBeLessThan(DURATA_EPISODIO.mira);
    expect(DURATA_EPISODIO.mira).toBeLessThan(DURATA_EPISODIO.max);
    expect(4 * DURATA_EPISODIO.mira).toBe(20 * 60);
  });

  it("un grafo di prova: si raggruppa per volume; un arco che manca o un volume senza titolo si dicono", () => {
    const g = { arcs: { a: { volume: 2 }, b: { volume: 1 } }, episodes: { ep03: { arc: "a" }, ep02: { arc: "b" }, ep01: { arc: "b" } } };
    expect(puntate(g, { 1: "uno", 2: "due" })).toEqual([
      { numero: 1, titolo: "uno", episodi: ["ep01", "ep02"] },
      { numero: 2, titolo: "due", episodi: ["ep03"] },
    ]);
    expect(() => puntate({ arcs: {}, episodes: { ep01: { arc: "x" } } }, {})).toThrow(/arco/);
    expect(() => puntate(g, { 1: "uno" })).toThrow(/titolo/);
    // i due film, divisi dopo ep12
    expect([film(serie, 1)[0], film(serie, 1).at(-1), film(serie, 2)[0]]).toEqual(["ep01", "ep12", "ep13"]);
    expect([...film(serie, 1), ...film(serie, 2)]).toEqual(serie.flatMap((p) => p.episodi));
    expect(titoliVolumi("| Vol | Titolo |\n|---|---|\n| 3 | [il Gran Ducato](VOLUME_3.md) | `pianura_alta` |")).toEqual({ 3: "il Gran Ducato" });
    expect(titoloDallaProsa("# ep02 — Il regno senza riflesso\n\n## Pagina 1")).toBe("Il regno senza riflesso");
  });
});

describe("cartoni — i colori dei pupazzi vengono dalle schede", () => {
  const ancore = (file: string): string[] => {
    const riga = leggi(file)
      .split("\n")
      .find((r) => r.includes("ancore colore"));
    return (riga?.match(/#[0-9a-fA-F]{6}/g) ?? []).map((c) => c.toLowerCase()).sort();
  };
  const del = (o: Record<string, string>) => Object.values(o).map((c) => c.toLowerCase()).sort();

  it("Rocco = saga/bible/rocco.md", () => expect(del(ROCCO_ANCORE)).toEqual(ancore("saga/bible/rocco.md")));
  it("Zara = saga/bible/zara.md", () => expect(del(ZARA_ANCORE)).toEqual(ancore("saga/bible/zara.md")));
  it("Cècca = saga/bible/comprimari/cecca.md", () => expect(del(CECCA_ANCORE)).toEqual(ancore("saga/bible/comprimari/cecca.md")));
  it("Brénta = saga/bible/comprimari/traghettatrice-delle-rive.md", () => expect(del(BRENTA_ANCORE)).toEqual(ancore("saga/bible/comprimari/traghettatrice-delle-rive.md")));
  it("Cervara = saga/bible/comprimari/specchio-di-zara.md", () => expect(del(CERVARA_ANCORE)).toEqual(ancore("saga/bible/comprimari/specchio-di-zara.md")));
  it("Rèmolo, il Custode anziano = saga/bible/comprimari/custode-anziano.md", () => expect(del(REMOLO_ANCORE)).toEqual(ancore("saga/bible/comprimari/custode-anziano.md")));
});

describe("cartoni — lessico delle Terre Annodate nel codice", () => {
  type Mappa = { nomi: Record<string, string> };
  const mappa: Mappa = JSON.parse(leggi("saga/lessico/mappa.json"));
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const chiavi = [...Object.keys(mappa.nomi), "foulard", "Kainua"].sort((a, b) => b.length - a.length);
  const PATTERN = new RegExp("(?<![A-Za-zÀ-ÿ])(?:" + chiavi.map(escape).join("|") + ")(?![A-Za-zÀ-ÿ])");

  it("il codice del cartone (commenti e dati compresi) non contiene nomi reali", () => {
    const file: string[] = [];
    const cammina = (d: string) => {
      for (const n of readdirSync(join(ROOT, d)).sort()) {
        const p = `${d}/${n}`;
        if (statSync(join(ROOT, p)).isDirectory()) {
          if (n !== "out" && n !== "dist") cammina(p);
        } else if (/\.(ts|mjs|md|py|json)$/.test(n)) file.push(p);
      }
    };
    cammina("cartoni");
    const leak = file.flatMap((f) =>
      leggi(f)
        .split("\n")
        .map((r, i) => (PATTERN.test(r) ? `${f}:${i + 1}: ${r.trim().slice(0, 80)}` : ""))
        .filter(Boolean),
    );
    expect(leak, leak.join("\n")).toEqual([]);
  });
});

describe("cartoni — anti-New-Age: la pietra è tiepida, non magica", () => {
  it("l'inserto della pietra non usa bagliori (niente filtri, niente sfocature luminose)", () => {
    for (const piene of [false, true]) {
      const defs = new Defs();
      const svg = insertoPietra({ t: 2, luce: LUCI.alba, defs, piene, zampa: 1, brina: 1, vapore: 1, cielo: "#c4d2de", spinta: 0.5 })
        .map((l) => l.contenuto)
        .join("");
      expect(svg + defs.markup()).not.toMatch(/<filter|feGaussianBlur|feMorphology|glow/i);
    }
  });
});
