// cartoni/cel/cast/artiglio/corpo.ts — un uccello che sta dritto: petto in fuori, testa tonda, becco.
// Una livrea di numeri e colori, un corpo solo. Le ali aperte sono quelle di cecca/ali.ts.
import type { Penna, Posto } from "../../motore/contratti";
import { Forma, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, type Terna, clamp, lerp, mix, palla, terna } from "../../motore/numeri";
import { alaAperta } from "../cecca/ali";
import { voltaOcchio } from "../../attrezzi/corpo/attacchi";
import type { PosaUccello } from "./posa";

export interface Livrea {
  dorso: string;
  dorso2: string;
  petto: string;
  /** le barre del petto; senza, il petto è liscio */
  barre?: string;
  testa: string;
  /** i mustacchi, sotto l'occhio */
  mustacchi?: string;
  gola?: string;
  ink: string;
  penne: string;
  filo: string;
  specchio?: string;
  coda: string;
  bande?: string;
  becco: string;
  cera?: string;
  zampa: string;
  /** gli artigli: quanto sono lunghi */
  unghia: number;
  iride: string;
  iride2: string;
  contorno: string;
  occhio: number;
  pup: number;
  spalle: number;
  /** il becco a uncino (0…1) e quanto è lungo */
  uncino: number;
  beccoLungo: number;
  braccio: number;
  mano: number;
  corda: number;
  codaLunga: number;
  riposo: number;
  diversa?: { quale: number; colore: string };
}

export function uccello(pn: Penna, { x, y, s, t }: Posto, posa: PosaUccello, L: Livrea): void {
  const { c } = pn;
  const w = pn.w * 0.85;
  const { yaw = 0.6, testaYaw = yaw, testaPitch = 0, testaRoll = 0, chiuso = 0, gx = 0, gy = 0, bocca = 0, felice = 0, busto = 0, ali = L.riposo, colpo = -0.75, raccolte = busto, giu = 0, punta = 0, rollio = 0, ventaglio = 0.1, stringe = 0, rabbia = 0, sorpresa = 0, triste = 0, resp = Math.sin(t * 2.1) } = posa;
  const pitch = lerp(-1.08, 0, busto) + punta + giu * 0.4;
  const alta = lerp(104, 86, busto) - giu * 26;
  const B = terna([x, y - alta * s, 0], { yaw, pitch, roll: rollio, s });
  const b = (a: number, q: number, z: number, r: number) => palla(B, [a, q, z], r);
  const verso = (p: P) => B.gira(p)[2];
  const pezzi: { z: number; fai: () => void }[] = [];
  const S = L.spalle;
  const g = 1 + resp * 0.015;
  const base = { w, ink: L.ink, ombra: "rgb(180,176,196)", luce: [7 * s, -8 * s] as P };

  // ---- la coda, con le bande
  const K = terna(B.pro([0, 0, -58]), { yaw, pitch: pitch + lerp(0.22, 0.02, busto), roll: rollio, s });
  pezzi.push({ z: K.gira([0, 0, -60])[2] - 8, fai: () => {
    const N = [-2, 2, -1, 1, 0];
    const penna = (i: number): [(l: number, lat: number) => number[], number] => {
      const an = i * lerp(0.07, 0.27, ventaglio);
      return [(l, lat) => K.pro([i * 5 + Math.sin(an) * l + Math.cos(an) * lat, Math.abs(i) * 1.2, -Math.cos(an) * l]), L.codaLunga * (1 - Math.abs(i) * 0.05)];
    };
    for (const i of K.gira([0, -1, 0])[2] < 0 ? [...N].reverse() : N) {
      const [A, l] = penna(i);
      const F = new Forma().arto([[...A(-6, 0).slice(0, 2), 7 * s], [...A(l * 0.5, 0).slice(0, 2), 9.5 * s], [...A(l - 8, 0).slice(0, 2), 9 * s]]);
      pezzo(pn, F, { ...base, base: L.coda, w: w * 0.9, luce: [3 * s, -4 * s], deco: (c) => {
        if (!L.bande) return;
        for (const u of [0.28, 0.52, 0.76, 0.97]) tratto(c, [A(l * u, -13), A(l * u + 2, 0), A(l * u, 13)], (u > 0.9 ? 9 : 7) * s, u > 0.9 ? "#e9dfc8" : L.bande, [1, 1]);
      } });
    }
  } });

  // ---- le zampe
  const zampa = (d: number) => {
    const anca = B.pro([d * 17, 30, -14]);
    const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
    const terra = [x + (d * 16 * cy + 3 * sy) * s, y + 1 * s];
    const su = B.pro([d * 12, 38, -44]);
    const piede = [lerp(terra[0], su[0], raccolte), lerp(terra[1], su[1], raccolte)];
    const gin = [lerp(anca[0], piede[0], 0.5), lerp(anca[1], piede[1], 0.5)];
    const F = new Forma().arto([[anca[0], anca[1], 8 * s], [gin[0], gin[1], 5.4 * s], [piede[0], piede[1] - 5 * s, 4.6 * s]], 4);
    const dita: P[] = raccolte > 0.5 ? [[-5, 6], [0, 8], [5, 6]] : [[-10, 1], [0, 3], [10, 1]];
    const lung = lerp(1, 0.72, stringe);
    const punte: number[][][] = [];
    for (const [a, e] of dita) {
      const lx = (a * (0.4 + 0.6 * Math.abs(cy)) + 13 * sy * (1 - raccolte)) * lung;
      const p1 = [piede[0] + lx * s, piede[1] + (e - 4 - stringe * 3) * s];
      F.arto([[piede[0], piede[1] - 5 * s, 4.4 * s], [piede[0] + lx * 0.55 * s, piede[1] + (e * 0.5 - 6.5) * s, 4 * s], [p1[0], p1[1], 3.4 * s]], 3);
      const verso = sy * 0.6 + a * 0.04;
      punte.push([p1, [p1[0] + verso * 6 * L.unghia * s, p1[1] + 1 * s], [p1[0] + verso * 9 * L.unghia * s + stringe * -2 * s, p1[1] + (5 + 5 * stringe) * L.unghia * s]]);
    }
    pezzo(pn, F, { ...base, base: L.zampa, w: w * 0.8, luce: [2 * s, -2 * s], forza: 0.6 });
    for (const q of punte) {
      tratto(c, q, (u) => lerp(5.2, 1, u) * s + w * 1.5, L.ink, [0.9, 0.2]);
      tratto(c, q, (u) => lerp(5, 0.8, u) * s, "#2b2a2e", [0.9, 0.1]);
      tratto(c, q.map((p) => [p[0] - 0.8 * s, p[1] - 0.8 * s]), 1.3 * s, "rgba(255,255,255,.75)", [0.2, 0.1]);
    }
    if (raccolte < 0.6) pezzo(pn, new Forma().arto([[anca[0], anca[1] - 8 * s, 16 * s], [lerp(anca[0], gin[0], 0.7), lerp(anca[1], gin[1], 0.7), 10 * s], [gin[0], gin[1] + 3 * s, 5 * s]]), { ...base, base: L.petto, luce: [4 * s, -4 * s], deco: (c) => {
      if (L.barre) for (const u of [0.1, 0.45, 0.8]) tratto(c, [[anca[0] - 12 * s, lerp(anca[1], gin[1], u)], [anca[0], lerp(anca[1], gin[1], u) + 4 * s], [anca[0] + 12 * s, lerp(anca[1], gin[1], u)]], 3 * s, L.barre, [0.2, 0.2]);
    } });
  };
  for (const d of [-1, 1]) pezzi.push({ z: (busto > 0.5 ? 20 : -40) + verso([d * 10, 0, 0]), fai: () => zampa(d) });

  // ---- il corpo
  pezzi.push({ z: 0, fai: () => {
    const F = new Forma().gusci([b(0, 4, 26, 38 * S * g), b(0, 6, -14, 35 * g)]).gusci([b(0, 6, -14, 35 * g), b(0, 0, -58, 15)]).gusci([b(0, 2, 28, 37 * S), b(0, -10, 54, 27)]);
    pezzo(pn, F, { ...base, base: L.petto, deco: (c) => {
      if (L.barre)
        for (let r = 0; r < 8; r++)
          for (let k = -3; k <= 3; k++) {
            const [a, z] = [(k + (r % 2) * 0.5) * 0.36, 38 - r * 11.5];
            const R = lerp(37, 26, clamp((20 - z) / 70));
            const n = [Math.sin(a), Math.cos(a), 0];
            if (verso([n[0], n[1], 0.25]) < 0.05) continue;
            const q = (da: number, dz: number) => B.pro([Math.sin(a + da) * R, 4 + Math.cos(a + da) * R, z + dz]);
            tratto(c, [q(-0.15, 0), q(0, -4), q(0.15, 0)], 4.2 * s, L.barre!, [0.15, 0.15]);
          }
      // il dorso
      c.fillStyle = L.dorso;
      if (verso([0, -1, 0]) > -0.55) c.fill(new Forma().catena([b(0, -21, 48, 28), b(0, -22, 18, 33 * S), b(0, -19, -20, 30), b(0, -9, -58, 14)]).p);
    } });
  } });

  // ---- le ali
  const ala = (d: number) => {
    if (ali > 0.42)
      return alaAperta(pn, B, { spalla: [d * 25 * S, -12, 26], d, apre: ali, colpo: colpo, braccio: L.braccio, mano: L.mano * lerp(0.86, 1, ali), corda: L.corda, remiganti: 9, colori: { base: L.dorso, penne: L.dorso2, ink: L.ink, specchio: L.specchio, filo: L.filo }, w, diversa: d > 0 ? L.diversa : undefined });
    // raccolta, ma staccata dal corpo quanto dice `ali`: da fermo è già pronta
    const st = ali / 0.42;
    const Q = [[26 * S + 5 * st, -4, 32], [32 + 17 * st, -2 + 3 * st, -4], [23 + 22 * st, -4 + 5 * st, -46]];
    // le tre primarie che sporgono: a sinistra la seconda può essere la diversa
    for (const i of [0, 1, 2]) {
      const z = [12 + (24 + i * 7) * st + i * 2, -6 + 4 * st, -88 - (2 - i) * 9];
      pezzo(pn, new Forma().arto([b(d * Q[2][0], Q[2][1], Q[2][2] + 14, 8), b(d * lerp(Q[2][0], z[0], 0.55), lerp(Q[2][1], z[1], 0.55), lerp(Q[2][2], z[2], 0.55), 6.5), b(d * z[0], z[1], z[2], 2.4)]), { ...base, base: d > 0 && i === 1 && L.diversa ? L.diversa.colore : L.dorso2, w: w * 0.9, luce: [3 * s, -3 * s] });
    }
    const F = new Forma().arto([b(d * Q[0][0], Q[0][1], Q[0][2], 14), b(d * Q[1][0], Q[1][1], Q[1][2], 17), b(d * Q[2][0], Q[2][1], Q[2][2], 11), b(d * (Q[2][0] - 3), Q[2][1], Q[2][2] - 16, 4)]);
    pezzo(pn, F, { ...base, base: L.dorso, luce: [4 * s, -5 * s], deco: (c) => {
      for (const [a, z] of [[4, 16], [8, 2], [4, -14]]) tratto(c, [B.pro([d * (42 + 12 * st), -a, z + 8]), B.pro([d * (44 + 14 * st), a, z]), B.pro([d * (40 + 14 * st), a + 8, z - 8])], w * 1.1, L.filo, [0.2, 0.2]);
      tratto(c, [B.pro([d * (40 + 15 * st), 6, -8]), B.pro([d * (32 + 21 * st), 2, -34]), B.pro([d * (22 + 24 * st), -4, -56])], w * 1.1, L.filo, [0.4, 0.2]);
    } });
  };
  for (const d of [-1, 1]) {
    const sopra = verso([d, busto > 0.5 ? -0.5 : 0, 0]);
    pezzi.push({ z: sopra > (busto > 0.5 ? 0 : -0.15) && !(busto < 0.5 && verso([0, 1, 0]) > 0.75) ? 40 : -30, fai: () => ala(d) });
  }

  // ---- la testa
  const N = B.pro([0, -20, 72]);
  const H = terna([N[0], N[1] - lerp(8, 0, busto) * s, 0], { yaw: testaYaw, pitch: testaPitch + 0.06 + punta * 0.5, roll: testaRoll + rollio * 0.4, s });
  const h = (a: number, q: number, z: number, r: number) => palla(H, [a, q, z], r);
  pezzi.push({ z: H.gira([0, 0, 1])[2] < -0.3 && busto < 0.5 ? 30 : 60, fai: () => testa(H, h) });

  function testa(H: Terna, h: (a: number, q: number, z: number, r: number) => number[]): void {
    const pro = (p: P) => H.pro(p);
    const vede = (p: P) => H.gira(p)[2];
    const guarda = vede([0, 0, 1]);
    const bl = L.beccoLungo;
    const becco = () => {
      if (bocca > 0.04) pezzo(pn, new Forma().gusci([h(0, 14, 24, 7), h(0, 17 + bocca * 11, 30 + 9 * bl, 3)]), { ...base, base: mix(L.becco, "#000000", 0.2), w: w * 0.8, forza: 0, deco: (c) => tratto(c, [[0, 12, 26], [0, 14 + bocca * 8, 30 + 7 * bl]].map(pro), 4 * s, "#b5605a", [0.6, 0.3]) });
      const F = new Forma().arto([h(0, 5, 22, 10), h(0, 5, 33, 7.6), h(0, 8 + 3 * L.uncino, 33 + 11 * bl, 4.6), h(0, 12 + 8 * L.uncino, 33 + 13 * bl, 1.3)]);
      pezzo(pn, F, { ...base, base: L.becco, w: w * 0.85, luce: [2 * s, -3 * s], forza: 0.5, deco: (c) => {
        if (L.cera) {
          c.fillStyle = L.cera;
          c.fill(new Forma().gusci([h(0, 4, 22, 11), h(0, 4, 31, 8.5)]).p);
        }
        for (const d of [-1, 1]) if (vede([d, 0, 0.4]) > 0) {
          const p = pro([d * 5.5, 3, 36]);
          c.fillStyle = L.ink;
          c.beginPath();
          c.arc(p[0], p[1], 1.3 * s, 0, 7);
          c.fill();
        }
      } });
    };
    if (guarda < 0) becco();
    const F = new Forma().gusci([h(0, 0, 0, 30), h(0, 3, 10, 25), h(0, 20, -8, 25)]);
    pezzo(pn, F, { ...base, base: L.testa, luce: [6 * s, -7 * s], deco: (c) => {
      if (L.gola && guarda > -0.35) {
        c.fillStyle = L.gola;
        c.fill(new Forma().catena([h(0, 20, 22, 12), h(-16, 22, 12, 11), h(-20, 34, 2, 12)]).catena([h(0, 20, 22, 12), h(16, 22, 12, 11), h(20, 34, 2, 12), h(0, 40, 8, 16)]).p);
      }
      if (L.mustacchi) for (const d of [-1, 1]) if (vede([d * 0.8, 0, 0.6]) > 0.05) tratto(c, [[d * 17, -2, 22], [d * 21, 10, 20], [d * 22, 24, 14]].map(pro), 9 * s, L.mustacchi, [0.9, 0.15]);
    } });
    if (guarda >= 0) becco();
    const lon = Math.sin(testaYaw) < 0 ? -1 : 1;
    for (const d of [lon, -lon]) {
      const a = 0.85;
      const r = 10.5 * L.occhio * (1 + 0.12 * sorpresa);
      const p = [d * 17.5, -5, 19];
      if (vede([d * Math.sin(a), 0, Math.cos(a)]) < 0.1) continue;
      c.fillStyle = L.contorno;
      c.beginPath();
      for (let i = 0; i < 24; i++) {
        const u = (i / 24) * Math.PI * 2;
        const q = pro([p[0] + Math.cos(a) * r * 1.22 * Math.cos(u), p[1] + r * 1.2 * Math.sin(u), p[2] - d * Math.sin(a) * r * 1.22 * Math.cos(u)]);
        i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]);
      }
      c.fill();
      occhio(pn, H, p, [Math.cos(a) * r, 0, -d * Math.sin(a) * r], [0, r, 1], { chiuso: Math.max(chiuso, voltaOcchio(vede, d, a)), gx, gy, iride: L.iride, iride2: L.iride2, pup: posa.pup ?? L.pup, pelle: L.uncino > 0.5 ? L.contorno : L.testa, ink: L.ink, w: w * 0.9, irr: 0.97, felice, rabbia: rabbia + 0.45 * L.uncino - triste });
    }
  }
  pezzi.sort((p, q) => p.z - q.z).forEach((p) => p.fai());
}
