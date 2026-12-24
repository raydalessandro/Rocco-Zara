// test/cartoni.schede.test.ts — il controllo dei personaggi: nessuno entra in scena senza una scheda guardata.
//
// Disegna ogni posa di cartoni/cel/schede/ dai otto lati su una tela finta, che tiene solo i contorni:
// il passo deve muovere le zampe, chi sta a terra deve toccarla, e un disegno cambiato va riguardato.
// Il come è in docs/CEL.md, «Come si costruisce un personaggio».
//
// Vale per ogni storia: questa, il film finto e quelle in storie/. Ognuna ha le sue schede in cel/schede/.
//
// Dopo aver GUARDATO i fogli di chi è cambiato si firma, coi nomi:
//   VISTI=orso,tasso npx vitest run test/cartoni.schede.test.ts
//   STORIA=storie/altro VISTI=gatto npx vitest run test/cartoni.schede.test.ts      un'altra storia

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, normalize } from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Penna, PosaBase, Pupazzo } from "../cartoni/cel/motore/contratti";
import type * as Inchiostro from "../cartoni/cel/motore/inchiostro";
import { LUCI } from "../cartoni/cel/motore/luci";
import type { P, Terna } from "../cartoni/cel/motore/numeri";
import { GIRI, type Schede } from "../cartoni/cel/prove/schede";

type Occhio = Parameters<typeof Inchiostro.occhio>[5];
const RADICE = join(__dirname, "..");
const QUESTA = "cartoni";
const ALTRE = existsSync(join(RADICE, "storie")) ? readdirSync(join(RADICE, "storie")).map((s) => `storie/${s}`) : [];
/** Le storie che hanno dei personaggi. */
const STORIE = [QUESTA, "test/film_finto", ...ALTRE].filter((s) => existsSync(join(RADICE, s, "cel/cast")));
/** Quella che si firma con VISTI. */
const SI_FIRMA = normalize(process.env.STORIA ?? QUESTA).replace(/\/$/, "");
if (!STORIE.includes(SI_FIRMA)) throw new Error(`STORIA=${SI_FIRMA}: non c'è, o non ha personaggi (${STORIE.join(", ")})`);
/** Hanno il loro reparto e i loro fogli: qui si controlla il disegno, non la firma. */
const SENZA_FIRMA: Record<string, readonly string[]> = { [QUESTA]: ["rocco", "zara"] };
/** Pose in volo, in acqua o su un ramo (la coda pende sotto): non poggiano sul piano. */
const PER_ARIA = /posato|ventaglio|stringe|volo|ali aperte|balzo|corsa|tuffo|si butta|nuota|acqua|si abbassa/;

/** I punti di un tracciato, uno in fila all'altro. */
class Traccia {
  p: number[] = [];
  moveTo(x: number, y: number) { this.p.push(x, y); }
  lineTo(x: number, y: number) { this.p.push(x, y); }
  quadraticCurveTo(a: number, b: number, x: number, y: number) { this.p.push(a, b, x, y); }
  bezierCurveTo(a: number, b: number, c: number, d: number, x: number, y: number) { this.p.push(a, b, c, d, x, y); }
  arc(x: number, y: number, r: number) { this.p.push(x, y - r, x, y + r); }
  ellipse(x: number, y: number, _: number, r: number) { this.p.push(x, y - r, x, y + r); }
  rect(x: number, y: number, l: number, a: number) { this.p.push(x, y, x + l, y + a); }
  addPath(altra: Traccia) { this.p.push(...altra.p); }
  closePath() {}
}
/** Il disegno in corso: tutto quello che si traccia, e i contorni a inchiostro. */
let ora = { segni: [] as number[], contorni: [] as number[] };
const canvas = { width: 1920, height: 1080 };
const m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
const base: Record<string, unknown> = {
  canvas,
  globalAlpha: 1,
  getTransform: () => m,
  createLinearGradient: () => ({ addColorStop() {} }),
  createRadialGradient: () => ({ addColorStop() {} }),
  stroke: (f?: Traccia) => f && (ora.segni.push(...f.p), ora.contorni.push(...f.p)),
  fill: (f?: Traccia | string) => f instanceof Traccia && ora.segni.push(...f.p),
  ellipse: (x: number, y: number, a: number, b: number) => ora.segni.push(x, y, a, b),
  lineTo: (x: number, y: number) => ora.segni.push(x, y),
};
/** La tela che non dipinge. È una sola, anche per le tele di servizio: il motore se le tiene da un disegno all'altro. */
const finta = new Proxy(base, { get: (o, k: string) => (k in o ? o[k] : () => {}), set: (o, k: string, v) => ((o[k] = v), true) });

// L'occhio e le palpebre sono del motore, uguali per tutti: qui conta dove il personaggio li mette e quanto li chiude.
// Così una palpebra ritoccata non chiede di riguardare trentacinque fogli.
vi.mock("../cartoni/cel/motore/inchiostro", async (vero) => ({
  ...(await vero<typeof Inchiostro>()),
  occhio: (_: Penna, T: Terna, p: P, u: P, v: P, o: Occhio) => {
    for (const q of [p, p.map((n, i) => n + u[i]), p.map((n, i) => n + v[i])]) ora.segni.push(...T.pro(q).slice(0, 2));
    ora.segni.push(...[o.chiuso, o.gx, o.gy, o.rabbia].map((n) => (n ?? 0) * 100));
  },
}));

function disegna(pupazzo: Pupazzo, posa: PosaBase): typeof ora {
  ora = { segni: [], contorni: [] };
  base.globalAlpha = 1;
  const pn = { c: finta, maschera: finta, luce: LUCI.giorno, w: 3 } as unknown as Penna;
  pupazzo.disegna(pn, { x: 0, y: 0, s: pupazzo.scala, t: 1 }, posa);
  return ora;
}
const giri = (posa: PosaBase): PosaBase[] => GIRI.map((yaw) => ({ yaw, testaYaw: yaw, ...posa }));

beforeAll(() => {
  vi.stubGlobal("Path2D", Traccia);
  vi.stubGlobal("DOMMatrix", class {});
  vi.stubGlobal("document", { createElement: () => ({ width: 1, height: 1, getContext: () => finta }) });
  vi.stubGlobal("OffscreenCanvas", class { width = 1; height = 1; getContext() { return finta; } });
});
afterAll(() => vi.unstubAllGlobals());

/** Il disegno in poche lettere: al pixel, che un arrotondamento non lo cambi. */
const firmati = new Map<number[], string>();
function firma(segni: number[]): string {
  const f = firmati.get(segni) ?? createHash("sha1").update(Int32Array.from(segni, (v) => Math.round(v + 0.13))).digest("hex");
  firmati.set(segni, f);
  return f;
}

describe.each(STORIE)("le schede dei personaggi · %s", { timeout: 60_000 }, async (storia) => {
  const CEL = join(RADICE, storia, "cel");
  const FIRME = join(CEL, "schede/visti.json");
  const nomi = readdirSync(join(CEL, "cast"));
  const haSchede = existsSync(join(CEL, "schede/index.ts"));
  const SCHEDE = haSchede ? ((await import(pathToFileURL(join(CEL, "schede/index.ts")).href)) as { SCHEDE: Schede }).SCHEDE : {};
  const pupazzi: Record<string, Pupazzo> = {};
  beforeAll(async () => {
    for (const n of nomi) pupazzi[n] = ((await import(pathToFileURL(join(CEL, "cast", n, "index.ts")).href)) as { pupazzo: Pupazzo }).pupazzo;
  });
  /** Una posa dai otto lati, disegnata una volta sola. */
  const fatte = new Map<string, ReturnType<typeof disegna>[]>();
  function lati(chi: string, posa: PosaBase): ReturnType<typeof disegna>[] {
    const chiave = `${chi}:${JSON.stringify(posa)}`;
    const T = fatte.get(chiave) ?? giri(posa).map((p) => disegna(pupazzi[chi], p));
    fatte.set(chiave, T);
    return T;
  }

  it("ogni personaggio di cast/ ha la sua scheda, con almeno due pose", () => {
    expect(haSchede, `manca ${storia}/cel/schede/index.ts, con una riga per personaggio`).toBe(true);
    expect(Object.keys(SCHEDE).sort()).toEqual([...nomi].sort());
    for (const [chi, s] of Object.entries(SCHEDE)) expect(Object.keys(s.pose).length, chi).toBeGreaterThan(1);
  });

  it.each(Object.keys(SCHEDE))("%s: ogni posa si disegna da otto lati, ed è diversa dalle altre", (chi) => {
    const viste = new Map<string, string>();
    for (const [nome, posa] of Object.entries(SCHEDE[chi].pose)) {
      const tutti = lati(chi, posa).map((T) => T.segni);
      for (const s of tutti) {
        expect(s.length, `${chi}, ${nome}: non si disegna niente`).toBeGreaterThan(20);
        expect(s.every(Number.isFinite), `${chi}, ${nome}: un punto non è un numero`).toBe(true);
      }
      const f = tutti.map(firma).join();
      expect(viste.get(f), `${chi}: «${nome}» è uguale a un'altra posa, il campo della posa non fa niente`).toBeUndefined();
      viste.set(f, nome);
    }
  });

  it.each(Object.keys(SCHEDE))("%s: chi sta a terra la tocca, senza affondare", (chi) => {
    const { alto, pose } = SCHEDE[chi];
    for (const [nome, posa] of Object.entries(pose)) {
      if (PER_ARIA.test(nome)) continue;
      lati(chi, posa).forEach(({ contorni }, i) => {
        if (!contorni.length) return;
        const giu = contorni.filter((_, k) => k % 2).reduce((a, b) => Math.max(a, b), -Infinity) / alto;
        expect(giu, `${chi}, ${nome}, girato di ${GIRI[i]}: sta per aria`).toBeGreaterThan(-0.05);
        expect(giu, `${chi}, ${nome}, girato di ${GIRI[i]}: affonda`).toBeLessThan(0.16);
      });
    }
  });

  it("chi è cambiato è stato riguardato", () => {
    const firme: Record<string, string> = existsSync(FIRME) ? JSON.parse(readFileSync(FIRME, "utf8")) : {};
    const adesso = Object.fromEntries(
      Object.keys(SCHEDE).filter((chi) => !SENZA_FIRMA[storia]?.includes(chi)).map((chi) => {
        const h = createHash("sha1");
        for (const [nome, posa] of Object.entries(SCHEDE[chi].pose)) for (const { segni } of lati(chi, posa)) h.update(nome + firma(segni));
        return [chi, h.digest("hex").slice(0, 12)];
      }),
    );
    const visti = (storia === SI_FIRMA ? (process.env.VISTI ?? "") : "").split(",").filter(Boolean);
    if (visti.length) {
      const nuove = Object.fromEntries(Object.keys(adesso).sort().map((chi) => [chi, visti.includes(chi) ? adesso[chi] : firme[chi]]).filter(([, f]) => f));
      writeFileSync(FIRME, JSON.stringify(nuove, null, 2) + "\n");
      Object.assign(firme, nuove);
    }
    const daGuardare = Object.keys(adesso).filter((chi) => adesso[chi] !== firme[chi]);
    expect(daGuardare, `questi disegni sono cambiati: guarda i loro fogli (${storia}/cel/schede/prova.ts), poi firma con ${storia === QUESTA ? "" : `STORIA=${storia} `}VISTI=nome,nome npx vitest run test/cartoni.schede.test.ts`).toEqual([]);
  });
});
