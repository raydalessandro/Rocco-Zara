// test/cartoni.nuovo.test.ts — un film nuovo si fa cambiando il contenuto, non i motori.
//
// test/film_finto è un film di una palla: si passa agli stessi attrezzi del film vero con --storia. Qui si fa tutto
// quello che non ha bisogno del browser e di ffmpeg: i conti di ogni scena e i suoi disegni impacchettati, l'audio, lo
// scheletro di un episodio nuovo, i controlli del montaggio.

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { type Film, difettiFilm } from "../cartoni/motore/film";

const RADICE = resolve(__dirname, "..");
const FINTO = join(__dirname, "film_finto");
const lavoro = mkdtempSync(join(tmpdir(), "film-"));
afterAll(() => rmSync(lavoro, { recursive: true, force: true }));

/** Un attrezzo dei cartoni, su un'altra storia. */
function attrezzo(storia: string, file: string, ...a: string[]): { esito: number | null; detto: string } {
  const r = spawnSync(process.execPath, [join(RADICE, "node_modules/tsx/dist/cli.mjs"), join("cartoni", file), "--storia", storia, ...a], { cwd: RADICE, encoding: "utf8", env: { ...process.env, CHI: "palla" } });
  return { esito: r.status, detto: r.stdout + r.stderr };
}

describe("cartoni — un film nuovo con gli stessi motori", { timeout: 60_000 }, () => {
  it("ogni scena si può girare: la regia torna e i suoi disegni si trovano", () => {
    const { esito, detto } = attrezzo(FINTO, "cel/gira.ts", "--episodio", "ep01", "--controlla");
    expect(esito, detto).toBe(0);
    expect(detto).toMatch(/ep01 s01 {2}\d+ fotogrammi/);
    expect(detto).toMatch(/ep01 s02 {2}\d+ fotogrammi/);
    // questa è sul set: la camera gira attorno alla palla
    expect(detto).toMatch(/ep01 s03 {2}\d+ fotogrammi/);
  });

  it("i suoi personaggi salgono sul foglio delle schede e sul banco del set", () => {
    for (const prova of ["test/film_finto/cel/schede/prova.ts", "test/film_finto/cel/schede/moto.ts", "cartoni/cel/prove/giro/banco.ts"]) {
      const { esito, detto } = attrezzo(FINTO, "cel/gira.ts", "--prova", prova, "--controlla");
      expect(esito, detto).toBe(0);
      expect(detto).toMatch(/\d+ fotogrammi/);
    }
  });

  it("si sente: la musica e i suoni, senza brani né voci registrate", () => {
    const wav = join(lavoro, "ep01.wav");
    const { esito, detto } = attrezzo(FINTO, "render/suona.ts", "--episodio", "ep01", "--uscita", wav);
    expect(esito, detto).toBe(0);
    expect(readFileSync(wav).length).toBeGreaterThan(1_000_000);
  });

  it("l'episodio nuovo nasce dalla sua prosa, e sa chi parla", () => {
    const copia = join(lavoro, "storia");
    cpSync(FINTO, copia, { recursive: true, filter: (f) => !f.endsWith("/out") });
    const { esito, detto } = attrezzo(copia, "render/nuovo.ts", "--episodio", "ep02");
    expect(esito, detto).toBe(0);
    const copione = readFileSync(join(copia, "episodi/ep02/copione.ts"), "utf8");
    expect(copione).toContain('titolo: "Il muro"');
    expect(copione).toContain('chi: "palla"');
    expect(existsSync(join(copia, "episodi/ep02/partitura.ts"))).toBe(true);
  });

  it("il montaggio cerca gli episodi di questo film, e si ferma se un film non dice che film è", () => {
    expect(attrezzo(FINTO, "film/unisci.ts").detto).toContain("mancano ep01, ep02");
    expect(attrezzo(FINTO, "render/monta.ts", "--film", "1").detto).toContain("mancano 2 episodi girati (ep01, ep02)");
    const vuota = join(lavoro, "vuota");
    cpSync(join(FINTO, "prosa"), join(vuota, "prosa"), { recursive: true });
    expect(attrezzo(vuota, "film/unisci.ts").detto).toContain("manca film/film.ts");
  });

  it("dice che cosa non va in un film scritto male", () => {
    const f: Film = { titolo: "Prova", episodi: [["ep01", "ep02"], ["ep03"]], dissolvenze: ["ep02"], prosa: "x", nomi: {} };
    expect(difettiFilm(f)).toEqual([]);
    expect(difettiFilm({ ...f, titolo: "", episodi: [[]], dissolvenze: [] })).toHaveLength(2);
    // tra ep02 ed ep03 finisce un film: lì non c'è niente da sciogliere
    expect(difettiFilm({ ...f, episodi: [["ep01", "ep01"], ["uno"]], dissolvenze: ["ep03"] })).toHaveLength(3);
  });
});
