// test/cartoni.cel.test.ts — il motore cel e le regie degli episodi (bozza: la prende in carico la corsia testing).
//
// La regia è fatta di dati e si prova qui, senza canvas. Il disegno gira solo nel
// browser: si guarda coi fogli (cartoni/cel/gira.ts --foglio).

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import type { Attore, Istante, Luce, Regia } from "../cartoni/cel/motore/contratti";
import { camTra, scossa } from "../cartoni/cel/motore/camera";
import { LUCI, mescolaLuce } from "../cartoni/cel/motore/luci";
import { batti, dado, guscio, terna } from "../cartoni/cel/motore/numeri";
import { BREZZA, DISEGNI, FPS, type Scena, boccaDi, difetti, fotogrammaA, fotogrammi, scene } from "../cartoni/cel/motore/ripresa";
import type { Episodio } from "../cartoni/motore/montaggio";
import type { Battute, Narrazione } from "../cartoni/motore/voce";
import { conLeVoci } from "../cartoni/player/cartone";

const ROOT = join(__dirname, "..");
const CEL = join(ROOT, "cartoni/cel");
const file = (d: string): string[] =>
  readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? file(join(d, n)) : [join(d, n)]));

/** Una regia piccola, scritta qui: il motore si prova senza episodi. */
const BASE: Regia = {
  luogo: "soglia",
  tagli: [{ fino: 1, fuoco: "terra" }, { fino: 2 }],
  camera: (i) => camTra([0, 0, 1], [100, 0, 2], i.taglio.u),
  luce: () => LUCI.giorno,
  attori: (i): Attore[] => [{ chi: "zara", x: i.t, y: 0, posa: { bocca: i.bocca("zara") } }],
};
const S = { id: "sXX", durata: 2, voci: [{ chi: "zara", testo: "Ciao", durata: 0.4, da: 0.5, clip: { testo: "Ciao", durata: 0.4, file: "", bocca: "0088888800" } }] } satisfies Pick<Scena, "id" | "durata" | "voci">;

describe("cel · il motore", () => {
  it("stesso istante, stesso fotogramma; e un fotogramma è fatto solo di dati", () => {
    const f = fotogrammaA(BASE, S, 0.7);
    expect(fotogrammaA(BASE, S, 0.7)).toEqual(f);
    expect(JSON.parse(JSON.stringify(f))).toEqual(f);
  });

  it("i personaggi si muovono a ogni fotogramma, come la camera: niente scatti", () => {
    expect(DISEGNI).toBe(FPS);
    const ff = Array.from({ length: 20 }, (_, k) => fotogrammaA(BASE, S, k / FPS));
    for (let k = 1; k < ff.length; k++) {
      expect(ff[k].camera.x).toBeGreaterThan(ff[k - 1].camera.x);
      expect(ff[k].attori[0].x - ff[k - 1].attori[0].x).toBeCloseTo(1 / FPS);
      expect(ff[k].q).toBeCloseTo(ff[k].t);
    }
  });

  it("i tagli: ognuno col suo fuoco e il suo conto da 0 a 1, l'ultimo fino in fondo alla scena", () => {
    const a = fotogrammaA(BASE, S, 0.5);
    const b = fotogrammaA(BASE, S, 1);
    expect([a.fuoco, a.camera.z]).toEqual(["terra", 1.5]);
    expect([b.fuoco, b.camera.z]).toEqual(["tutto", 1]);
    expect(fotogrammaA({ ...BASE, tagli: [{ fino: 1 }, { fino: 99 }] }, S, 1.5).camera.z).toBeCloseTo(1.5);
  });

  it("un taglio con sfuma: quello di prima va avanti sotto e se ne va piano; senza, stacco netto", () => {
    const con: Regia = { ...BASE, tagli: [{ fino: 1, fuoco: "terra" }, { fino: 99, sfuma: 0.5 }] };
    const senza: Regia = { ...con, tagli: [{ fino: 1, fuoco: "terra" }, { fino: 99 }] };
    const meta = fotogrammaA(con, S, 1.25);
    expect(meta.uscente?.forza).toBeCloseTo(0.5);
    expect([meta.fuoco, meta.uscente?.quadro.fuoco]).toEqual(["tutto", "terra"]);
    expect(meta.uscente?.quadro.t).toBe(1.25);
    // chi esce non si ferma: il suo conto arriva a 1 alla fine della dissolvenza
    expect(meta.uscente?.quadro.camera.z).toBeCloseTo(1 + 1.25 / 1.5);
    // chi entra è uguale a prima, e fuori dalla dissolvenza non resta niente
    const { uscente: _, ...entra } = meta;
    expect(entra).toEqual(fotogrammaA(senza, S, 1.25));
    expect(fotogrammaA(con, S, 1.5)).toEqual(fotogrammaA(senza, S, 1.5));
    expect("uscente" in fotogrammaA(senza, S, 1.1)).toBe(false);
    expect(difetti(con, S)).toEqual([]);
    expect(difetti({ ...con, tagli: [{ fino: 1 }, { fino: 99, sfuma: 1.4 }] }, S).join()).toMatch(/sfuma per 1.4s, ma dura 1.0s/);
    expect(difetti({ ...con, tagli: [{ fino: 1, sfuma: 0.3 }, { fino: 99 }] }, S).join()).toMatch(/copione/);
  });

  it("un taglio può stare in un altro luogo, e sfumarci: chi esce resta nel suo", () => {
    const r: Regia = { ...BASE, fondale: "tramonto", tagli: [{ fino: 1 }, { fino: 99, luogo: "altura", fondale: "albaLavata", sfuma: 0.5 }] };
    const dove = (f: { luogo: string; fondale: string } | undefined) => [f?.luogo, f?.fondale];
    expect(dove(fotogrammaA(r, S, 0.5))).toEqual(["soglia", "tramonto"]);
    const meta = fotogrammaA(r, S, 1.25);
    expect(dove(meta)).toEqual(["altura", "albaLavata"]);
    expect(dove(meta.uscente?.quadro)).toEqual(["soglia", "tramonto"]);
    expect(difetti(r, S)).toEqual([]);
  });

  it("la bocca si muove solo mentre si parla", () => {
    expect(boccaDi(S.voci, "zara", 0.3)).toBe(0);
    expect(boccaDi(S.voci, "zara", 0.7)).toBeGreaterThan(0.6);
    expect(boccaDi(S.voci, "zara", 1.1)).toBe(0);
    expect(boccaDi(S.voci, "rocco", 0.7)).toBe(0);
  });

  it("dice cosa non va in una regia", () => {
    expect(difetti(BASE, S)).toEqual([]);
    expect(difetti({ ...BASE, tagli: [{ fino: 1 }, { fino: 0.5 }] }, S).join()).toMatch(/taglio 2/);
    expect(difetti({ ...BASE, tagli: [{ fino: 3 }, { fino: 4 }] }, S).join()).toMatch(/dura 2\.0s/);
    expect(difetti({ ...BASE, camera: () => ({ x: NaN, y: 0, z: 1 }) }, S)).toHaveLength(1);
    expect(difetti({ ...BASE, camera: () => ({ x: 0, y: 0, z: 0 }) }, S).join()).toMatch(/zoom/);
  });

  it("il riflesso è solo dati, e un numero rotto si vede", () => {
    const con = (sfuma: number): Regia => ({ ...BASE, attori: (i) => BASE.attori(i).map((a) => ({ ...a, riflesso: { y: 900, sfuma } })) });
    expect(fotogrammaA(con(0.4), S, 0.7).attori[0].riflesso).toEqual({ y: 900, sfuma: 0.4 });
    expect(difetti(con(0.4), S)).toEqual([]);
    expect(difetti(con(NaN), S).join()).toMatch(/riflesso.sfuma non è un numero/);
  });

  it("il tempo che fa: brezza se la regia non dice niente, e basta dire quello che cambia", () => {
    expect(fotogrammaA(BASE, S, 0.5).meteo).toEqual(BREZZA);
    expect(fotogrammaA({ ...BASE, meteo: (i) => ({ pioggia: i.t }) }, S, 0.5).meteo).toEqual({ ...BREZZA, pioggia: 0.5 });
    expect(fotogrammaA(BASE, S, 0).cielo).toBe(fotogrammaA(BASE, S, 1.9).cielo);
    expect(fotogrammaA({ ...BASE, cielo: 3 }, S, 0).cielo).toBe(3);
  });

  it("i titoli del copione: entrano piano, una riga dopo l'altra, e dove non ci sono il fotogramma non cambia", () => {
    const s = { ...S, titoli: [{ da: 0, a: 2, righe: [{ testo: "Uno", corpo: 100, y: 400 }, { testo: "Due", corpo: 40, y: 500 }] }] };
    const a = (t: number) => fotogrammaA(BASE, s, t).titoli;
    expect(a(0)).toBeUndefined();
    const [x] = a(0.4)!;
    expect(x.righe[0].forza).toBeGreaterThan(x.righe[1].forza);
    expect(a(1)![0].righe.map((r) => [r.testo, r.forza])).toEqual([["Uno", 1], ["Due", 1]]);
    expect(fotogrammaA(BASE, S, 1)).not.toHaveProperty("titoli");
  });

  it("la testa gira e i segni che vanno dietro si sanno", () => {
    const davanti = terna([0, 0], { yaw: 0 });
    const dietro = terna([0, 0], { yaw: Math.PI });
    expect(davanti.gira([0, 0, 1])[2]).toBeCloseTo(1);
    expect(dietro.gira([0, 0, 1])[2]).toBeCloseTo(-1);
    expect(terna([10, 20], { s: 2 }).pro([0, 0, 0]).slice(0, 2)).toEqual([10, 20]);
  });

  it("il guscio contiene i suoi cerchi, il dado è seminato, il colpo si calma", () => {
    const G = guscio([[0, 0, 10], [50, 0, 20]]);
    expect(Math.min(...G.map((p) => p[0]))).toBeCloseTo(-10, 0);
    expect(Math.max(...G.map((p) => p[0]))).toBeCloseTo(70, 0);
    const a = dado(7);
    const b = dado(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    const c = { x: 0, y: 0, z: 1 };
    expect(scossa(c, 1, 2)).toBe(c);
    expect(scossa(c, 2.05, 2)).not.toEqual(c);
    expect(scossa(c, 3, 2)).toBe(c);
    expect(batti(1.12, [1])).toBe(1);
  });
});

describe("cel · le luci", () => {
  it("ci sono tutte, con colori scritti per intero", () => {
    expect(Object.keys(LUCI).sort()).toEqual(["albaFredda", "albaLavata", "giorno", "notteLuna", "notteTempesta", "tardoPomeriggio", "tramonto"]);
    const colori = (L: Luce) => [L.ombra, L.filo.colore, L.tinta.alto, L.tinta.mezzo, L.tinta.basso, L.alone.colore];
    for (const L of Object.values(LUCI)) for (const c of colori(L)) expect(c).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("si passa dall'una all'altra senza sbiancare", () => {
    const { giorno, tramonto } = LUCI;
    expect(mescolaLuce(giorno, tramonto, 0)).toBe(giorno);
    expect(mescolaLuce(giorno, tramonto, 1)).toBe(tramonto);
    const m = mescolaLuce(giorno, tramonto, 0.5);
    expect(m.tinta.mezzo).toBe(tramonto.tinta.mezzo); // il giorno non ha tinta: non la schiarisce
    expect(m.tinta.forza).toBeCloseTo(tramonto.tinta.forza / 2);
  });

  it("il colore che resta si mescola, e chi non lo chiede non se lo trova", () => {
    const { giorno, tramonto } = LUCI;
    expect(mescolaLuce(giorno, tramonto, 0.5)).not.toHaveProperty("satura");
    expect(mescolaLuce(giorno, { ...tramonto, satura: 0.6 }, 0.5).satura).toBeCloseTo(0.8);
    expect(mescolaLuce({ ...giorno, satura: 0.6 }, tramonto, 0.25).satura).toBeCloseTo(0.7);
  });
});

describe("cel · i confini", () => {
  it("il motore non importa episodi né personaggi, luoghi e inserti", () => {
    for (const f of file(join(CEL, "motore"))) {
      expect(readFileSync(f, "utf8"), relative(ROOT, f)).not.toMatch(/from "[^"]*(episodi|\/cast\/|luoghi|inserti)\b/);
    }
  });

  it("ogni pupazzo, luogo e inserto si chiama come la sua cartella", () => {
    const nomi = (d: string) => (existsSync(join(CEL, d)) ? readdirSync(join(CEL, d)) : []);
    const id = (p: string, cosa: string) => new RegExp(`export const ${cosa}\\b[\\s\\S]*?\\bid: "([^"]+)"`).exec(readFileSync(p, "utf8"))?.[1];
    for (const n of nomi("cast")) expect(id(join(CEL, "cast", n, "index.ts"), "pupazzo")).toBe(n);
    for (const n of nomi("luoghi")) expect(id(join(CEL, "luoghi", n, "index.ts"), "luogo")).toBe(n);
    for (const n of [...nomi("inserti").map((f) => `inserti/${f}`), ...nomi("vita/inserti").map((f) => `vita/inserti/${f}`)]) {
      const f = join(CEL, n);
      expect(id(statSync(f).isDirectory() ? join(f, "index.ts") : f, "inserto")).toBe(basename(n, ".ts"));
    }
  });
});

// ------------------------------------------------------- le regie degli episodi --
const EPISODI = join(ROOT, "cartoni/episodi");
const conRegie = readdirSync(EPISODI).filter((e) => existsSync(join(EPISODI, e, "cel")));

describe.each(conRegie)("cel · le regie di %s", (id) => {
  const cartella = join(EPISODI, id);
  const json = <T,>(f: string): T | null => (existsSync(join(cartella, "voce", f)) ? (JSON.parse(readFileSync(join(cartella, "voce", f), "utf8")) as T) : null);
  const carica = async () => {
    const ep = ((await import(pathToFileURL(join(cartella, "copione.ts")).href)) as { default: Episodio }).default;
    const tutte = scene(conLeVoci(ep, json<Narrazione>("narrazione.json"), json<Battute>("battute.json")));
    const pronte: { s: Scena; regia: Regia }[] = [];
    for (const s of tutte) {
      const f = join(cartella, "cel", `${s.id}.ts`);
      if (existsSync(f)) pronte.push({ s, regia: ((await import(pathToFileURL(f).href)) as { regia: Regia }).regia });
    }
    return { tutte, pronte };
  };

  it("i fotogrammi delle scene coprono l'episodio, senza buchi né doppioni", async () => {
    const { tutte } = await carica();
    let k = 0;
    for (const s of tutte) {
      expect(s.primo).toBe(k);
      expect(Math.abs(s.primo / FPS - s.inizio)).toBeLessThan(1 / FPS);
      k += s.fotogrammi;
    }
  });

  it("ogni regia torna: tagli dentro la scena, numeri veri, solo dati, disegni che esistono", async () => {
    const { pronte } = await carica();
    expect(pronte.length).toBeGreaterThan(0);
    for (const { s, regia } of pronte) {
      expect(difetti(regia, s)).toEqual([]);
      const ff = fotogrammi(regia, s);
      expect(ff).toHaveLength(s.fotogrammi + s.coda);
      expect(fotogrammi(regia, s, 40, 42)).toEqual(ff.slice(40, 42));
      for (const chi of new Set(ff.flatMap((f) => f.attori.map((a) => a.chi)))) expect(existsSync(join(CEL, "cast", chi, "index.ts")), chi).toBe(true);
      for (const tipo of new Set(ff.flatMap((f) => f.cose.map((c) => c.tipo)))) {
        expect([`inserti/${tipo}.ts`, `inserti/${tipo}/index.ts`, `vita/inserti/${tipo}.ts`].some((p) => existsSync(join(CEL, p))), tipo).toBe(true);
      }
      for (const l of new Set(ff.map((f) => f.luogo))) expect(existsSync(join(CEL, "luoghi", l, "index.ts")), l).toBe(true);
    }
    // calcola tutti i fotogrammi dell'episodio: coi volti che recitano, su una macchina occupata, passa i 5 secondi
  }, 30_000);

  it("chi parla ha la bocca che si muove, e non batte le ciglia sull'attacco", async () => {
    const { pronte } = await carica();
    for (const { s, regia } of pronte) {
      for (const v of s.voci) {
        const posa = (t: number) => fotogrammaA(regia, s, t).attori.find((a) => a.chi === v.chi)?.posa;
        if (v.chi === "narratrice" || !posa(v.da)) continue;
        const durante = Array.from({ length: Math.ceil(v.durata * DISEGNI) }, (_, k) => posa(v.da + k / DISEGNI)?.bocca ?? 0);
        expect(Math.max(...durante), `${s.id} «${v.testo}»`).toBeGreaterThan(0.4);
        for (let t = v.da; t < v.da + 0.25; t += 1 / DISEGNI) {
          const p = posa(t);
          if (!p?.felice) expect(p?.chiuso ?? 0, `${s.id} «${v.testo}» a ${t.toFixed(2)}s`).toBeLessThan(0.6);
        }
      }
    }
  });
});

// un Istante si costruisce solo dal motore: se il contratto cambia, questo non compila
export type _Contratto = Pick<Istante, "t" | "q" | "durata" | "mondo" | "taglio" | "bocca" | "battute">;
