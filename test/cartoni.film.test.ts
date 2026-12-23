// La mappa dei colori del film: ogni scena di ep01-ep12 ha la sua luce, e due blocchi di fila non si somigliano.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BLOCCHI, bloccoDi, luceFilm } from "../cartoni/film/colori";
import type { Episodio } from "../cartoni/motore/montaggio";

const EPISODI = [...new Set(BLOCCHI.map((b) => b.ep))];

describe("i colori del film", () => {
  it("ci sono i dodici episodi del primo film", () => {
    expect(EPISODI).toEqual(Array.from({ length: 12 }, (_, i) => `ep${String(i + 1).padStart(2, "0")}`));
  });

  it.each(EPISODI)("%s: ogni scena sta in un blocco, e nessun blocco resta vuoto", async (ep) => {
    const copione = ((await import(`../cartoni/episodi/${ep}/copione.ts`)) as { default: Episodio }).default;
    const usati = copione.inquadrature.map((q) => bloccoDi(ep, q.id));
    expect(new Set(usati)).toEqual(new Set(BLOCCHI.filter((b) => b.ep === ep)));
    // la luce non fa salti dentro un blocco: dove finisce una scena comincia la successiva
    copione.inquadrature.forEach((q, n) => {
      const dopo = copione.inquadrature[n + 1];
      if (!dopo || usati[n] !== usati[n + 1] || /[b-i]$/.test(dopo.id) || /a$/.test(q.id)) return;
      expect(luceFilm(ep, dopo.id, 0)).toEqual(luceFilm(ep, q.id, 1));
    });
  });

  it("due blocchi di fila non hanno gli stessi colori", () => {
    BLOCCHI.slice(1).forEach((b, n) => {
      const prima = BLOCCHI[n];
      expect(`${b.palette[0]} ${b.palette[1]}`, `${prima.ep} ${prima.nome} → ${b.ep} ${b.nome}`).not.toBe(`${prima.palette[0]} ${prima.palette[1]}`);
    });
  });

  it("i luoghi della prova ci sono", () => {
    for (const b of BLOCCHI) expect(existsSync(join(__dirname, "../cartoni/cel/luoghi", b.luogo, "index.ts")), b.luogo).toBe(true);
  });
});
