// test/cartoni.musica.test.ts — i brani dentro la partitura: un taglio registrato
// sotto più scene di fila, che segue il montaggio e non si interrompe mai di colpo.

import { describe, expect, it } from "vitest";
import { type Brani, postiDelleSezioni, suonaBrani } from "../cartoni/audio/brani";
import { type Sezione, type SezioneBrano, suona } from "../cartoni/audio/partitura";
import { Bus, SR } from "../cartoni/audio/sintesi";
import type { Episodio, Inquadratura } from "../cartoni/motore/montaggio";

const q = (id: string, durata: number) => ({ id, titolo: id, pagina: 1, durata }) as Inquadratura;
const ep = (a: number, b: number, c: number): Episodio => ({ id: "prova", titolo: "Prova", prosa: "", sfondo: "#000", inquadrature: [q("a", a), q("b", b), q("c", c)] });
const BRANI: Brani = { lungo: { file: "x.mp3", titolo: "x", durata: 60, sezioni: { apre: [0, 10], tema: [10, 30], coda: [30, 60] }, versi: [], fonte: "", licenza: "" } };
const taglio = (o: Partial<SezioneBrano["brano"]> = {}): SezioneBrano => ({ da: "b", a: "c", brano: { id: "lungo", sezione: "tema", ...o } });
const SINTESI: Sezione = { da: "a", a: "a", bpm: 80, accordi: ["D", "G"], bpa: 4, arpa: "salita", basso: "radici" };

describe("cartoni — un taglio di brano nella partitura", () => {
  it("più lungo delle scene: finisce sfumando alla fine dell'ultima, e segue il montaggio", () => {
    expect(postiDelleSezioni(ep(3, 4, 5), [taglio({ esce: 2 })], BRANI)).toEqual([{ id: "lungo", tg: 3, dal: 10, al: 19, vol: 1, entra: 0.4, esce: 2 }]);
    const [p] = postiDelleSezioni(ep(6, 4, 7), [{ ...taglio(), ritardo: 1 }], BRANI);
    expect([p.tg, p.dal, p.al]).toEqual([7, 10, 20]);
  });

  it("più corto delle scene: sfuma da sé e poi tace", () => {
    const posti = postiDelleSezioni(ep(3, 20, 20), [taglio()], BRANI);
    expect(posti).toHaveLength(1);
    expect([posti[0].dal, posti[0].al, posti[0].esce]).toEqual([10, 30, 1.2]);
  });

  it("con «riprende» copre tutte le scene, e il volume agli incroci resta pari", () => {
    const e = ep(3, 25, 25);
    const posti = postiDelleSezioni(e, [taglio({ riprende: 14, incrocio: 2 })], BRANI);
    expect(posti.length).toBeGreaterThan(2);
    const ultimo = posti[posti.length - 1];
    expect(ultimo.tg + ultimo.al - ultimo.dal).toBeCloseTo(53, 6);
    const uno = new Float32Array(60 * SR).fill(1);
    const bus = new Bus(55);
    suonaBrani(bus, posti, new Map([["lungo", [uno, uno] as const]]));
    // un segnale fermo resta fermo: nessun buco e nessun salto dall'entrata alla sfumata finale
    let min = Infinity;
    let max = -Infinity;
    for (let i = Math.round(3.5 * SR); i < Math.round(51.7 * SR); i++) {
      min = Math.min(min, bus.l[i]);
      max = Math.max(max, bus.l[i]);
    }
    expect(min).toBeGreaterThan(0.99);
    expect(max).toBeLessThan(1.01);
    expect(Math.abs(bus.l[53 * SR - 1])).toBeLessThan(0.001);
  });

  it("un taglio, una scena o una ripresa che non ci sono: si dice", () => {
    expect(() => postiDelleSezioni(ep(3, 4, 5), [taglio({ sezione: "manca" })], BRANI)).toThrow(/manca/);
    expect(() => postiDelleSezioni(ep(3, 4, 5), [{ ...taglio(), a: "zz" }], BRANI)).toThrow(/copione/);
    expect(() => postiDelleSezioni(ep(3, 4, 5), [taglio({ riprende: 29 })], BRANI)).toThrow(/riprende/);
  });

  it("la sintesi non cambia: una sezione registrata accanto non tocca un campione delle altre", () => {
    const suonata = (z: Parameters<typeof suona>[0]) => {
      const b = new Bus(13);
      suona(z)(b, ep(6, 3, 3));
      return b;
    };
    const sola = suonata([SINTESI]);
    const insieme = suonata([SINTESI, taglio()]);
    expect(sola.l.some((x) => x !== 0)).toBe(true);
    expect(Buffer.from(insieme.l.buffer).equals(Buffer.from(sola.l.buffer))).toBe(true);
    expect(Buffer.from(insieme.r.buffer).equals(Buffer.from(sola.r.buffer))).toBe(true);
  });
});
