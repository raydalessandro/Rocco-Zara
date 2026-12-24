// test/cartoni.set.test.ts — il set: camera, strade, zampe piantate, mosse (bozza: la prende in carico la corsia testing).

import { describe, expect, it } from "vitest";
import { set as diRocco } from "../cartoni/cel/cast/rocco/set";
import { set as diZara } from "../cartoni/cel/cast/zara/set";
import { scheletro as ossaRocco } from "../cartoni/cel/cast/rocco/scheletro";
import { scheletro as ossaZara } from "../cartoni/cel/cast/zara/scheletro";
import { vistoDa } from "../cartoni/cel/motore/passaggio";
import { angolo, daPosto, posto, vista } from "../cartoni/cel/set/camera";
import { fase, piante, strada } from "../cartoni/cel/set/cammino";
import { campo, difettiMosse, giroLento, linea, panoramica, soggetto } from "../cartoni/cel/set/mosse";
import { difetti } from "../cartoni/cel/prove/giro/set";

const CHI = { rocco: diRocco, zara: diZara };
const G = Math.PI / 180;
const Z = soggetto(diZara, [-500, 0], { corpo: 90 * G });
const R = soggetto(diRocco, [600, 100], { corpo: -90 * G });
const L = linea(Z, R);

describe("cel · il set", () => {
  it("la camera messa in un posto resta lì, e il punto guardato cade a metà quadro", () => {
    const o = daPosto([800, 1900], [100, -200], { alta: 400, guarda: 300, lente: 2000 });
    expect(posto(o)[0]).toBeCloseTo(800);
    expect(posto(o)[1]).toBeCloseTo(1900);
    const v = vista(o)(100, 300, -200);
    expect([v.x, v.y]).toEqual([expect.closeTo(960), expect.closeTo(540)]);
  });

  it("un pupazzo usa la stessa prospettiva del mondo: una zampa e l'erba accanto cadono nello stesso punto", () => {
    const o = daPosto([900, 2100], [0, 0], { alta: 620, guarda: 300, lente: 2000 });
    const V = vista(o);
    const [x, z, quota, s] = [-430, 260, 80, 1.65];
    const c = V(x, quota, z);
    const occhio = { lontana: c.d / s, alto: (o.alta - quota) / s, lato: -(c.x - 960) / c.k / s, mano: 1 as const };
    // un punto qualsiasi, in unità del pupazzo, già voltato verso la camera
    const [a, b, d] = [70, -120, 90];
    const [px, py] = vistoDa(occhio, [a, b, d]);
    const [cg, sg] = [Math.cos(o.giro), Math.sin(o.giro)];
    const w = V(x + (a * cg + d * sg) * s, quota - b * s, z + (-a * sg + d * cg) * s);
    expect(c.x + px * s * c.k).toBeCloseTo(w.x, 3);
    expect(c.y + py * s * c.k).toBeCloseTo(w.y, 3);
  });

  it("la strada passa per i suoi punti e va sempre alla stessa velocità", () => {
    const via = strada([[0, 0], [500, 300], [900, 1200]]);
    const passi = Array.from({ length: 21 }, (_, k) => via.a((via.lunga * k) / 20));
    for (let k = 1; k <= 20; k++) expect(Math.hypot(passi[k].x - passi[k - 1].x, passi[k].z - passi[k - 1].z)).toBeCloseTo(via.lunga / 20, -1);
    expect(passi[20]).toMatchObject({ x: expect.closeTo(900), z: expect.closeTo(1200) });
  });

  for (const chi of ["rocco", "zara"] as const)
    it(`${chi} cammina in curva e in salita: chi regge resta nel suo punto del mondo`, () => {
      const [A, s] = [CHI[chi].andatura, CHI[chi].scala];
      const via = strada([[0, 0], [500, 200], [800, 700], [700, 1300]]);
      const quota = (x: number, z: number) => 0.06 * x + 20 * Math.sin(z / 200);
      const prima: Record<string, { ciclo: number; w: number[] }> = {};
      let visti = 0;
      for (let q = 100; q < via.lunga - 100; q += 6) {
        const posa = { yaw: 0, testaYaw: 0, inPiedi: 1, passo: fase(A, q, s) + 1e-6, piante: piante(A, via, q, s, quota) };
        const qui = via.a(q);
        const zampe: [string, readonly number[]][] =
          chi === "rocco"
            ? ossaRocco({ x: 0, y: 0, s: 1, t: 0 }, posa).ossa.map((o) => [o.zampa, o.piede([0, 0, 0])])
            : ossaZara(posa, 0).zampe.map((z) => [`${z.davanti ? "a" : "d"}${z.d > 0 ? "s" : "d"}`, z.giunti[3]]);
        for (const [nome, p] of zampe) {
          const f = q / (A.falcata * s) - (A.zampe as Record<string, { tocca: number }>)[nome].tocca;
          const u = f - Math.floor(f);
          // non proprio mentre tocca o si stacca
          if (u < 0.03 || u > A.appoggio * 0.84) continue;
          const [c, n] = [Math.cos(qui.yaw), Math.sin(qui.yaw)];
          const w = [qui.x + (p[0] * c + p[2] * n) * s, quota(qui.x, qui.z) - p[1] * s, qui.z + (-p[0] * n + p[2] * c) * s];
          const ieri = prima[nome];
          if (ieri?.ciclo === Math.floor(f)) {
            visti++;
            expect(Math.hypot(...w.map((v, j) => v - ieri.w[j])), `${nome} a ${q}`).toBeLessThan(1);
          }
          prima[nome] = { ciclo: Math.floor(f), w };
        }
      }
      expect(visti).toBeGreaterThan(200);
    });

  it("campo, controcampo e spalla: la testa è grande quanto chiede l'emozione, e destra e sinistra non si scambiano", () => {
    const M = [L.campo("diffidenza"), L.controcampo("tenerezza", 0), L.controcampo("tenerezza", 1), L.spalla("intesa", 0), L.spalla("intesa", 1)];
    for (const m of M) {
      const V = vista(m.a(0.5));
      expect(V(Z.x, Z.su, Z.z).x, m.nome).toBeLessThan(V(R.x, R.su, R.z).x);
    }
    const v = vista(M[1].a(0.5))(Z.x, Z.su, Z.z);
    expect((v.k * Z.testa) / 1080).toBeCloseTo(0.42, 1);
    expect(difettiMosse(M.map((mossa) => ({ mossa, dura: 5 })), L.due)).toEqual([]);
  });

  it("la panoramica non sposta la camera; il giro sì, e le tiene la distanza", () => {
    const m = campo("quiete", [Z], { stringe: 1 });
    const p = panoramica(m, 30);
    expect(posto(p.a(0))[0]).toBeCloseTo(posto(p.a(1))[0]);
    const g = giroLento(m, 60);
    expect(Math.abs(angolo(g.a(1).giro - g.a(0).giro)) / G).toBeCloseTo(60);
    expect(g.a(1).lontana).toBeCloseTo(g.a(0).lontana);
  });

  it("le regole trovano chi sbaglia: linea scavalcata, giro troppo svelto, stacco che sembra un salto", () => {
    const storta = linea(Z, R, -1).campo("diffidenza");
    expect(difettiMosse([{ mossa: L.campo("diffidenza"), dura: 4 }, { mossa: storta, dura: 4 }], L.due).join()).toContain("scavalca");
    expect(difettiMosse([{ mossa: giroLento(L.campo("quiete"), 180), dura: 4 }]).join()).toContain("gradi al secondo");
    const due = { mossa: L.campo("quiete"), dura: 4 };
    expect(difettiMosse([due, { mossa: L.campo("quiete", { fuori: 5 }), dura: 4 }]).join()).toContain("troppo poco");
  });

  it("la prova del set rispetta le regole", () => expect(difetti()).toEqual([]));
});
