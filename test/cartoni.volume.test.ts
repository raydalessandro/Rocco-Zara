// test/cartoni.volume.test.ts — le scene girate sul set, episodi/<ep>/volume/ (bozza: la prende in carico la corsia testing).
//
// Stanno al posto di quelle a strati quando si gira (gira.ts), quindi devono reggere le stesse prove; in più, la
// camera sta nei limiti: chi guarda ha cinque anni, e un giro troppo svelto dà il mal di mare.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import type { Regia } from "../cartoni/cel/motore/contratti";
import { FPS, type Scena, difetti, fotogrammi, scene } from "../cartoni/cel/motore/ripresa";
import { type Obiettivo, angolo, posto } from "../cartoni/cel/set/camera";
import { LIMITI } from "../cartoni/cel/set/mosse";
import type { Episodio } from "../cartoni/motore/montaggio";
import type { Battute, Narrazione } from "../cartoni/motore/voce";
import { conLeVoci } from "../cartoni/player/cartone";

const EPISODI = join(__dirname, "../cartoni/episodi");
const GRADI = 180 / Math.PI;
const inVolume = readdirSync(EPISODI).flatMap((ep) =>
  existsSync(join(EPISODI, ep, "volume")) ? readdirSync(join(EPISODI, ep, "volume")).filter((f) => /^s\d+\.ts$/.test(f)).map((f) => ({ ep, id: f.replace(".ts", "") })) : [],
);

async function carica(ep: string, id: string): Promise<{ s: Scena; regia: Regia }> {
  const json = <T,>(f: string): T | null => {
    const p = join(EPISODI, ep, "voce", f);
    return existsSync(p) ? (JSON.parse(readFileSync(p, "utf8")) as T) : null;
  };
  const e = ((await import(pathToFileURL(join(EPISODI, ep, "copione.ts")).href)) as { default: Episodio }).default;
  const s = scene(conLeVoci(e, json<Narrazione>("narrazione.json"), json<Battute>("battute.json"))).find((q) => q.id === id);
  if (!s) throw new Error(`${ep} non ha la scena ${id}`);
  return { s, regia: ((await import(pathToFileURL(join(EPISODI, ep, "volume", `${id}.ts`)).href)) as { regia: Regia }).regia };
}

describe.each(inVolume)("cel · $ep $id sul set", ({ ep, id }) => {
  it("è una regia in regola, e la versione a strati resta come riserva", async () => {
    const { s, regia } = await carica(ep, id);
    expect(difetti(regia, s)).toEqual([]);
    expect(existsSync(join(EPISODI, ep, "cel", `${id}.ts`))).toBe(true);
  }, 30_000);

  it("la camera non corre, non si alza troppo, e si muove in un taglio solo", async () => {
    const { s, regia } = await carica(ep, id);
    const O = fotogrammi(regia, s, 0, s.fotogrammi).map((f) => (f.cose.find((c) => c.tipo === "giro_dietro")?.dati as { o: Obiettivo } | undefined)?.o);
    const mossi = new Set<number>();
    for (let k = 0; k < O.length; k++) {
      const [o, p] = [O[k], O[k - 1]];
      // un taglio di dettaglio può restare dipinto (`tagli[].luogo`): lì il set non c'è
      if (!o) continue;
      expect(Math.abs(Math.atan2(o.alta - o.guarda, o.lontana)) * GRADI, `quanto dall'alto, a ${(k / FPS).toFixed(2)} s`).toBeLessThanOrEqual(LIMITI.altezza);
      if (!p || regia.tagli.some((t) => (k - 1) / FPS < t.fino && k / FPS >= t.fino)) continue;
      expect(Math.abs(angolo(o.giro - p.giro)) * GRADI * FPS, `gradi al secondo, a ${(k / FPS).toFixed(2)} s`).toBeLessThanOrEqual(LIMITI.giro);
      expect(Math.abs(Math.log((o.lente / o.lontana) * (p.lontana / p.lente))) * FPS, `quanto stringe, a ${(k / FPS).toFixed(2)} s`).toBeLessThanOrEqual(LIMITI.stringe);
      const [a, b] = [posto(o), posto(p)];
      if (Math.hypot(a[0] - b[0], a[1] - b[1], o.alta - p.alta) > 0.01) mossi.add(regia.tagli.findIndex((t) => k / FPS < t.fino));
    }
    expect([...mossi].length, "tagli in cui la camera si muove").toBeLessThanOrEqual(1);
  }, 30_000);
});
