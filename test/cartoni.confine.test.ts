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
const MOTORE = ["cartoni/cel/motore", "cartoni/cel/recitazione", "cartoni/motore", "cartoni/audio"];
/** File che stanno lì ma sono di questa storia: a un altro film ne servono altri. */
const DELLA_STORIA = new Set(["cartoni/motore/serie.ts", "cartoni/audio/temi.ts"]);

/** Il campionario dei rumori: «zampa» o «folaga» lì sono suoni, non personaggi. */
const RUMORI = "cartoni/audio/effetti.ts";

const file = MOTORE.flatMap((d) => elenco(d).filter((f) => f.endsWith(".ts")).map((f) => `${d}/${f}`)).filter((f) => !DELLA_STORIA.has(f));
const nomi = ["cast", "luoghi", "inserti"].flatMap((d) => elenco(`cartoni/cel/${d}`)).map((n) => n.replace(/\.ts$/, ""));

describe("cartoni — il confine tra il motore e la storia", () => {
  it("il motore importa solo motore: né personaggi, né luoghi, né episodi, né la saga", () => {
    const fuori = file.flatMap((f) =>
      [...leggi(f).matchAll(/(?:from|import)\s*\(?\s*["'](\.[^"']+)["']/g)]
        .map((m) => relative(RADICE, resolve(RADICE, dirname(f), m[1])))
        .filter((p) => !MOTORE.some((d) => p.startsWith(`${d}/`)) || DELLA_STORIA.has(`${p.replace(/\.ts$/, "")}.ts`))
        .map((p) => `${f} → ${p}`),
    );
    expect(fuori).toEqual([]);
  });

  it("il motore non tratta nessuno per nome: niente «zara» o «soglia» scritti nel codice", () => {
    const trovati = file.filter((f) => f !== RUMORI).flatMap((f) => {
      const codice = leggi(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
      const scritte = [...codice.matchAll(/(["'`])((?:\\.|(?!\1).)*)\1/g)].map((m) => m[2]);
      return scritte.filter((s) => nomi.includes(s) || /^ep\d\d$/.test(s) || s.startsWith("saga/")).map((s) => `${f}: «${s}»`);
    });
    expect(trovati).toEqual([]);
  });
});
