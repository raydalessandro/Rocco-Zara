// test/cartoni.confine.test.ts — il motore dei cartoni non sa che film sta girando.
//
// L'obiettivo (Ray, 23/12/2026) è un sistema di produzione che si riusa cambiando il contenuto.
// Quindi la dipendenza va in un verso solo: personaggi, luoghi, inserti ed episodi usano il
// motore, il motore non li conosce. Li riceve per nome, dai dati della regia.

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const RADICE = resolve(__dirname, "..");
const leggi = (f: string) => readFileSync(join(RADICE, f), "utf8");
const elenco = (d: string) => readdirSync(join(RADICE, d));

/** Le cartelle che un altro film prenderebbe così come sono. */
const MOTORE = ["cartoni/cel/motore", "cartoni/cel/recitazione", "cartoni/cel/inquadrature", "cartoni/cel/set", "cartoni/cel/vita", "cartoni/cel/vita/inserti", "cartoni/cel/attrezzi/mondo", "cartoni/cel/attrezzi/corpo", "cartoni/motore", "cartoni/audio"];
/** Gli attrezzi che girano, suonano e montano: anche loro sanno del film solo quello che dice film/film.ts. */
const ATTREZZI = ["cel/gira", "cel/officina", "cel/prove/schede", "cel/prove/luoghi/foglio/index", "cel/prove/luoghi/giro_prova/index", "cel/prove/luoghi/giro_prova/mondo", "render/storia", "render/suona", "render/nuovo", "render/narra", "render/monta", "film/unisci", "film/coda"].map((f) => `cartoni/${f}.ts`);
/** File che stanno lì ma sono di questa storia: a un altro film ne servono altri. */
const DELLA_STORIA = new Set(["audio/temi", "cel/inquadrature/teste", "cel/vita/index", "cel/vita/abitanti", "cel/vita/forme", "cel/vita/prova"].map((f) => `cartoni/${f}.ts`));

/** Il campionario dei rumori: «zampa» o «folaga» lì sono suoni, non personaggi. */
const RUMORI = "cartoni/audio/effetti.ts";

/** Parole comuni che sono anche il nome di un oggetto: qui dicono un modo di passare e una forma d'erba. */
const OMONIMI: Record<string, readonly string[]> = { "cartoni/cel/vita/popola.ts": ["barca"], "cartoni/cel/attrezzi/mondo/erba.ts": ["ramo"] };

const file = [...ATTREZZI, ...MOTORE.flatMap((d) => elenco(d).filter((f) => f.endsWith(".ts")).map((f) => `${d}/${f}`))].filter((f) => !DELLA_STORIA.has(f));
const nomi = ["cast", "luoghi", "inserti"].flatMap((d) => elenco(`cartoni/cel/${d}`)).map((n) => n.replace(/\.ts$/, ""));

describe("cartoni — il confine tra il motore e la storia", () => {
  it("il motore importa solo motore: né personaggi, né luoghi, né episodi, né la saga", () => {
    const fuori = file.flatMap((f) =>
      [...leggi(f).matchAll(/(?:from|import)\s*\(?\s*["'](\.[^"']+)["']/g)]
        // il carattere dei titoli e il pezzo che apre il browser non sono della storia
        .filter((m) => !/\.(woff2|mjs)$/.test(m[1]))
        .map((m) => relative(RADICE, resolve(RADICE, dirname(f), m[1])))
        .filter((p) => !(MOTORE.some((d) => p === d || p.startsWith(`${d}/`)) || ATTREZZI.includes(`${p.replace(/\.ts$/, "")}.ts`)) || DELLA_STORIA.has(`${p.replace(/\.ts$/, "")}.ts`))
        .map((p) => `${f} → ${p}`),
    );
    expect(fuori).toEqual([]);
  });

  it("il motore non tratta nessuno per nome: niente «zara» o «soglia» scritti nel codice", () => {
    const trovati = file.filter((f) => f !== RUMORI).flatMap((f) => {
      const codice = leggi(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
      const scritte = [...codice.matchAll(/(["'`])((?:\\.|(?!\1).)*)\1/g)].map((m) => m[2]);
      return scritte.filter((s) => (nomi.includes(s) && !OMONIMI[f]?.includes(s)) || /^ep\d\d$/.test(s) || s.startsWith("saga/")).map((s) => `${f}: «${s}»`);
    });
    expect(trovati).toEqual([]);
  });
});
