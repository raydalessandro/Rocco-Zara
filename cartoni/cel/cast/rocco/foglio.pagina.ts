// La pagina che foglio.ts apre nel browser: verticale, da guardare sul telefono.
import type { Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { LUCI } from "../../motore/luci";
import { TAU } from "../../motore/numeri";
import { ANCORE } from "./colori";
import { pupazzo } from "./index";
import { DA_PICCOLO, POSE, dorme, incide } from "./moto";
import type { PosaRocco } from "./posa";

const W = 1620;
const CORPI: [string, PosaRocco, number?][] = [
  ["di fronte", { yaw: 0, testaYaw: 0 }],
  ["tre quarti", { yaw: -0.85, testaYaw: -0.75 }],
  ["l'altro lato", { yaw: 0.85, testaYaw: 0.75 }],
  ["profilo", { yaw: -1.5, testaYaw: -1.45 }],
  ["tre quarti, di spalle", { yaw: 2.4, testaYaw: 2.1 }],
  ["di spalle", { yaw: Math.PI, testaYaw: 2.9 }],
];
const VISI: [string, PosaRocco][] = [
  ["sereno", { sorriso: 0.3 }],
  ["felice", { felice: 1, chiuso: 1, sorriso: 1 }],
  ["parla", { bocca: 0.8, sorriso: 0.5 }],
  ["in pena", { pena: 1, orecchie: [0.75, 0.75], pup: 0.36, sorriso: -0.6 }],
  ["curioso", { testaYaw: -0.25, testaRoll: -0.14, orecchie: [0, 0.35], pup: 0.6, sorriso: 0.1, gx: -0.5 }],
  ["bagnato", { bagnato: 1, sorriso: 0.1 }],
];
const GESTI: [string, PosaRocco, number?][] = [
  ["si abbassa a guardare", POSE.siAbbassa],
  ["la misura, una nocca", POSE.misura],
  ["il passo", { yaw: -1.2, testaYaw: -1, passo: 3.3 }],
  ["si gira via, e sbircia", POSE.siGira],
  ["corno nascosto", POSE.cornoNascosto],
  ["corno mostrato", POSE.cornoMostrato],
  ["piantato nel vento", { ...POSE.piantato, bagnato: 1 }],
  ["visto dal basso", POSE.dalBasso],
  ["va controvento", { yaw: -1.35, testaYaw: -1.3, testaPitch: 0.32, passo: 1.7, vento: 0.7, orecchie: [0.6, 0.6], chiuso: 0.25, collo: 20 }],
];
const RIPOSO: [string, PosaRocco, number?][] = [
  ["seduto", POSE.seduto],
  ["seduto, di spalle", { ...POSE.seduto, yaw: 2.85, testaYaw: 2.6 }],
  ["in barca, fermo", POSE.inBarca],
  ["dorme in piedi", { ...dorme(1), fiato: 0 }],
  ["fango a metà", { ...POSE.infangato, fango: 0.5 }],
  ["diventato riva", POSE.infangato],
];
const INVERNO: [string, PosaRocco, number?][] = [
  ["in ginocchio", POSE.inGinocchio],
  ["incide col corno", incide(2, { da: 0 }).posa],
  ["sdraiato", POSE.sdraiato],
  ["offre la zampa", POSE.porge],
  ["il corno verso il cielo", POSE.cornoAlCielo],
  ["da piccolo", { ...POSE.cornoMostrato, ...DA_PICCOLO }],
];
const BRECCIA: [string, PosaRocco, number?][] = [
  ["agganciato", POSE.aggancia],
  ["la brina, e la pietra sul corno", { ...POSE.assiderato, fumo: 0 }],
  ["avvolto nelle pelli", POSE.avvolto],
];

(globalThis as unknown as { foglio: () => string }).foglio = () => {
  const righe = [
    { titolo: "Rocco", h: 680, voci: CORPI.slice(0, 3), s: 0.78 },
    { titolo: "", h: 560, voci: CORPI.slice(3), s: 0.78 },
    { titolo: "Espressioni", h: 600, voci: VISI.slice(0, 3), s: 1.02, viso: true },
    { titolo: "", h: 590, voci: VISI.slice(3), s: 1.02, viso: true },
    { titolo: "Gesti", h: 600, voci: GESTI.slice(0, 3), s: 0.72 },
    { titolo: "", h: 540, voci: GESTI.slice(3, 6), s: 0.72 },
    { titolo: "", h: 630, voci: GESTI.slice(6), s: 0.72 },
    { titolo: "Riposo e fango", h: 640, voci: RIPOSO.slice(0, 3), s: 0.72 },
    { titolo: "", h: 560, voci: RIPOSO.slice(3), s: 0.72 },
    { titolo: "Inverno, e un'estate", h: 600, voci: INVERNO.slice(0, 3), s: 0.72 },
    { titolo: "", h: 620, voci: INVERNO.slice(3), s: 0.72 },
    { titolo: "La notte nella breccia", h: 640, voci: BRECCIA, s: 0.72 },
  ];
  const H = righe.reduce((a, r) => a + r.h, 0) + 190;
  const k = tela(W, H);
  const c = contesto(k);
  const maschera = contesto(tela(W, H));
  c.fillStyle = "#efe8d8";
  c.fillRect(0, 0, W, H);
  const pn: Penna = { c, maschera, luce: LUCI.giorno, w: 2.6 };
  const scrivi = (t: string, x: number, y: number, px: number, centro = true) => {
    c.font = `${px > 40 ? 600 : 400} ${px}px Georgia, serif`;
    c.textAlign = centro ? "center" : "left";
    c.fillStyle = "#4a3a2e";
    c.fillText(t, x, y);
  };
  let y = 0;
  for (const r of righe) {
    const fondo = y + r.h - 70;
    if (r.titolo) scrivi(r.titolo, 60, y + 74, 54, false);
    r.voci.forEach(([nome, posa], i) => {
      const x = W * ((i + 0.5) / 3);
      if (r.viso) {
        c.save();
        c.beginPath();
        c.rect(x - 250, y + 20, 500, fondo - y - 26);
        c.clip();
        pupazzo.disegna(pn, { x: x + 150, y: fondo + 178 * r.s, s: r.s, t: 1 }, { yaw: -0.85, testaYaw: -0.6, ...posa });
        c.restore();
      } else {
        c.fillStyle = "rgba(90,74,60,.16)";
        c.beginPath();
        c.ellipse(x, fondo - 14, 215, 24, 0, 0, TAU);
        c.fill();
        // di lato la testa sporge: il corpo si sposta perché il disegno stia in mezzo
        const sporge = Math.sin(posa.yaw ?? -0.85) * 56 * r.s;
        pupazzo.disegna(pn, { x: x - sporge, y: fondo - 26, s: r.s, t: 1 }, posa);
      }
      scrivi(nome, x, fondo + 40, 30);
    });
    y += r.h;
  }
  [
    ["pelle", ANCORE.pelle],
    ["ventre e pieghe", ANCORE.chiara],
    ["occhi", ANCORE.occhi],
  ].forEach(([n, col], i) => {
    const x = W * ((i + 0.5) / 3);
    c.fillStyle = col;
    c.beginPath();
    c.arc(x - 130, y + 80, 44, 0, TAU);
    c.fill();
    scrivi(n, x - 70, y + 74, 28, false);
    scrivi(col, x - 70, y + 108, 24, false);
  });
  return k.toDataURL("image/png");
};
