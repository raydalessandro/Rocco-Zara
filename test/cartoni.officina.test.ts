// test/cartoni.officina.test.ts — chi gira le scene: i pezzi, le parti tra più macchine, le copie.
//
// Chromium qui non c'è: si provano i conti e i file, che sono quello che fa ripartire un giro fermato a metà.

import { mkdtempSync, rmSync, truncateSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { type Lavoro, PEZZO, copia, giraTutte, inFila, leggiImpronta, pezzi, quantiLavoratori, scriviImpronta, spartisci } from "../cartoni/cel/officina";

describe("cartoni — i conti di chi gira", () => {
  it("i pezzi coprono la scena una volta sola, e nessuno è lungo il doppio degli altri", () => {
    for (const n of [1, 23, 96, 97, 143, 145, 360, 1428]) {
      const p = pezzi(n);
      expect(p[0][0]).toBe(0);
      expect(p[p.length - 1][1]).toBe(n);
      p.slice(1).forEach(([da], i) => expect(da).toBe(p[i][1]));
      if (n > PEZZO) for (const [da, a] of p) expect(a - da).toBeLessThanOrEqual(PEZZO * 1.5);
    }
  });

  it("più macchine si dividono tutte le scene, nessuna due volte, e più o meno alla pari", () => {
    const pesi = Array.from({ length: 340 }, (_, i) => 150 + ((i * 397) % 1100));
    const parti = [1, 2, 3, 4, 5].map((p) => spartisci(pesi, p, 5));
    expect(parti.flat().sort((a, b) => a - b)).toEqual(pesi.map((_, i) => i));
    const carichi = parti.map((p) => p.reduce((s, i) => s + pesi[i], 0));
    expect(Math.max(...carichi) / Math.min(...carichi)).toBeLessThan(1.02);
    expect(() => spartisci(pesi, 6, 5)).toThrow();
    expect(() => spartisci(pesi, 0, 5)).toThrow();
    expect(() => spartisci(pesi, 1, Number.NaN)).toThrow();
  });

  it("un lavoratore per processore, ma non più di quelli che la memoria tiene", () => {
    const G = 2 ** 30;
    expect(quantiLavoratori(4, 16 * G)).toBe(4);
    expect(quantiLavoratori(8, 8 * G)).toBe(3);
    expect(quantiLavoratori(2, 1 * G)).toBe(1);
  });

  it("in fila: mai più di quanti si è detto, e i risultati al loro posto", async () => {
    let [ora, massimo] = [0, 0];
    const r = await inFila([5, 1, 4, 2, 3], 2, async (x) => {
      massimo = Math.max(massimo, ++ora);
      await new Promise((ok) => setTimeout(ok, x));
      ora--;
      return x * 10;
    });
    expect(r).toEqual([50, 10, 40, 20, 30]);
    expect(massimo).toBe(2);
  });
});

describe("cartoni — le scene già fatte e quelle rotte", () => {
  let casa = "";
  beforeEach(() => void (casa = mkdtempSync(join(tmpdir(), "officina-"))));
  afterEach(() => rmSync(casa, { recursive: true, force: true }));

  it("una copia a metà non si scambia per buona", () => {
    const [a, b] = [join(casa, "a.mp4"), join(casa, "deposito/scene/a.mp4")];
    writeFileSync(a, "x".repeat(1000));
    expect(leggiImpronta(a)).toBeNull();
    scriviImpronta(a, "chiave", "dati");
    copia(a, b);
    expect(leggiImpronta(b)).toEqual({ chiave: "chiave", dati: "dati", peso: 1000 });
    truncateSync(b, 400);
    expect(leggiImpronta(b)).toBeNull();
  });

  it("le impronte di prima, una riga sola, valgono ancora", () => {
    const a = join(casa, "a.mp4");
    writeFileSync(a, "video");
    writeFileSync(`${a}.chiave`, "vecchia");
    expect(leggiImpronta(a)?.chiave).toBe("vecchia");
  });

  it("se una scena si rompe le altre vanno avanti, e si sa quale", async () => {
    const fatte: string[] = [];
    const lavoro = (nome: string, rotta = false): Lavoro => ({
      nome,
      peso: 100,
      prepara: async () => {
        if (rotta) throw new Error("la regia non torna");
        return null;
      },
      fatta: async () => void fatte.push(nome),
    });
    const rotte = await giraTutte([lavoro("s01"), lavoro("s02", true), lavoro("s03")], 1920, 2, () => {});
    expect([...rotte.keys()]).toEqual(["s02"]);
    expect(fatte.sort()).toEqual(["s01", "s03"]);
  });
});
