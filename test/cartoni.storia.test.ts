// test/cartoni.storia.test.ts — quello che vale per QUESTA storia, non per il sistema.
//
// Le voci scelte per i ruoli, i brani coi versi del canone, la serie e i film, i colori
// dalle schede, il lessico delle Terre Annodate, le emozioni segnate negli adattamenti.
// Per un film nuovo questo file si riscrive (docs/CEL.md, «Un film nuovo»); quelli del motore restano.

import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { CECCA_ANCORE } from "../cartoni/cast/fauna";
import { CERVARA_ANCORE } from "../cartoni/cast/cervara";
import { BRENTA_ANCORE, REMOLO_ANCORE } from "../cartoni/cast/laghi";
import { ROCCO_ANCORE } from "../cartoni/cast/rocco";
import { VOCI } from "../cartoni/cast/voci";
import { ZARA_ANCORE } from "../cartoni/cast/zara";
import { riprese } from "../cartoni/audio/narratrice";
import { SOGLIA } from "../cartoni/luoghi/soglia";
import { type Titolo } from "../cartoni/motore/didascalie";
import { type Episodio, durata, suoni } from "../cartoni/motore/montaggio";
import { Defs } from "../cartoni/motore/svg";
import { rocco } from "../cartoni/cast/rocco";
import { zara } from "../cartoni/cast/zara";
import { type Battute, type Narrazione, conVoce, daNarrare, impronta } from "../cartoni/motore/voce";
import { type Brani, postiDeiBrani, versiCantati } from "../cartoni/audio/brani";
import { DURATA_EPISODIO, puntataDi, puntate, titoliVolumi } from "../cartoni/motore/serie";
import { insertoPietra } from "../cartoni/scene/inserti";
import { riflesso } from "../cartoni/scene/lago";
import { LUCI } from "../cartoni/scene/luci";
import { palcoscenico } from "../cartoni/scene/palcoscenico";
import { film } from "../cartoni/film/film";
import { difettiFilm, titoloDallaProsa } from "../cartoni/motore/film";
import { EMOZIONI } from "../cartoni/cel/inquadrature";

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
    expect(titoliVolumi("| Vol | Titolo |\n|---|---|\n| 3 | [il Gran Ducato](VOLUME_3.md) | `pianura_alta` |")).toEqual({ 3: "il Gran Ducato" });
    expect(titoloDallaProsa("# ep02 — Il regno senza riflesso\n\n## Pagina 1")).toBe("Il regno senza riflesso");
  });

  it("i film (cartoni/film/film.ts) hanno gli episodi della serie, in ordine: il primo finisce al Gran Fiume", () => {
    expect(difettiFilm(film)).toEqual([]);
    expect(film.episodi.flat()).toEqual(tutti);
    expect(film.episodi[0].at(-1)).toBe("ep12");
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

describe("cartoni — le emozioni delle inquadrature, episodio per episodio", () => {
  const nomi = Object.keys(EMOZIONI);
  const adattamento = (id: string) => leggi(`cartoni/episodi/${id}/adattamento.md`);
  // i primi quattro sono stati scritti prima che la tabella avesse questa colonna
  const SEGNATI = film.episodi[0].filter((id) => adattamento(id).includes("Emozione e inquadratura"));

  it("tutti gli episodi del primo film ce l'hanno, dal quinto in poi", () => {
    expect(SEGNATI).toEqual(film.episodi[0].slice(4));
  });

  it.each(SEGNATI)("%s: ogni inquadratura ha un'emozione dell'elenco", (id) => {
    const tabella = adattamento(id).split("## Le inquadrature")[1].split("\n## ")[0];
    const righe = tabella.split("\n").filter((r) => /^\| s\d/.test(r));
    expect(righe.length).toBeGreaterThan(15);
    for (const r of righe) {
      const emozioni = /\*\*([\w → ]+)\*\* · /.exec(r.split("|")[9] ?? "")?.[1].split(" → ") ?? [];
      expect(emozioni.length, r).toBeGreaterThan(0);
      for (const e of emozioni) expect(nomi, r).toContain(e);
    }
  });
});
