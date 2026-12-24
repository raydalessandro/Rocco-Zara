// Le prove dei luoghi. Che cosa girare si dice da fuori:
//
//   RIPRESA=pioggia npm run cartone:cel -- --prova cartoni/cel/luoghi/soglia/prova.ts
//        una delle riprese qui sotto, in movimento
//   LUOGO=soglia_riva LUCE=albaLavata npm run cartone:cel -- --prova cartoni/cel/luoghi/soglia/prova.ts --fermo 2
//        un luogo in una luce, fermo (METEO='{"pioggia":1}', CIELO, X, Y, Z)
import type { Attore, Istante, NomeLuce, Prova, Regia } from "../../motore/contratti";
import { camTra, respiro } from "../../motore/camera";
import { LUCI, mescolaLuce } from "../../motore/luci";
import { batti, lerp, liscio, rampa } from "../../motore/numeri";
import { conLampo, lampo } from "../../attrezzi/mondo/tempesta";

const E = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
const tutto = [{ fino: 99 }];
/** solo paesaggio */
const nessuno = { attori: (): Attore[] => [] };

const zara = (i: Istante, x: number, y: number, posa: object = {}): Attore => ({ chi: "zara", x, y, posa: { yaw: 0.66, testaYaw: 0.6, resp: Math.sin(i.t * 2.3), chiuso: batti(i.t, [1.4, 4.6]), ...posa } });
const rocco = (i: Istante, x: number, y: number, posa: object = {}): Attore => ({ chi: "rocco", x, y, posa: { yaw: -0.85, testaYaw: -0.72, testaPitch: 0.16, resp: Math.sin(i.t * 1.9), chiuso: batti(i.t, [2.2, 5.1]), ...posa } });
const ombre = (l: [number, number, number][]) => () => l.map(([x, y, a]) => ({ x, y, a, b: a * 0.13, forza: 0.6 }));

const RIPRESE: Record<string, Prova> = {
  alto: { durata: 7, regia: { ...nessuno, luogo: "soglia_alto", cielo: 1, tagli: tutto, camera: (i) => camTra([1700, 850, 0.6], [1790, 800, 0.98], i.taglio.u, true), luce: () => LUCI.giorno } },
  laghi: { durata: 5, regia: { ...nessuno, luogo: "soglia_laghi", cielo: 2, tagli: tutto, camera: (i) => camTra([1500, 1180, 0.86], [3300, 960, 0.86], i.taglio.u, true), luce: () => LUCI.giorno, meteo: () => ({ vento: 0.45 }) } },
  zampe: {
    durata: 5,
    regia: {
      luogo: "soglia", cielo: 3, tagli: [{ fino: 99, primoPiano: false }], camera: (i) => respiro(camTra([1430, 1050, 1.15], [1500, 1040, 1.22], i.taglio.u, true), i.mondo), luce: () => LUCI.tardoPomeriggio, fondale: "tardoPomeriggio",
      meteo: () => ({ vento: 0.55 }), attori: (i) => [zara(i, 1130, 1190), rocco(i, 1800, 1190)], ombre: ombre([[1060, 1202, 260], [1720, 1206, 470]]),
    },
  },
  aperto: { durata: 5, regia: { ...nessuno, luogo: "soglia_aperto", cielo: 4, fondale: "tardoPomeriggio", tagli: tutto, camera: (i) => camTra([1250, 1000, 0.8], [2300, 1010, 0.68], i.taglio.u, true), luce: () => LUCI.tardoPomeriggio, meteo: () => ({ vento: 0.5 }) } },
  riva: { durata: 6, regia: { ...nessuno, luogo: "soglia_riva", cielo: 2, fondale: "albaFredda", tagli: tutto, camera: (i) => camTra([1700, 930, 0.72], [2060, 920, 0.86], i.taglio.u, true), luce: () => LUCI.albaFredda, meteo: () => ({ vento: 0.22, nebbia: 0.75 }) } },
  fronte: {
    durata: 8,
    regia: {
      ...nessuno, luogo: "soglia", cielo: 5, tagli: tutto, camera: (i) => camTra([1500, 860, 0.67], [1600, 850, 0.7], i.taglio.u, true),
      luce: (i) => mescolaLuce(LUCI.giorno, LUCI.notteTempesta, 0.22 * rampa(i.t, 2, 8)),
      meteo: (i) => ({ fronte: lerp(0.08, 0.68, liscio(i.t / 8)), vento: lerp(0.3, 0.8, rampa(i.t, 2, 7)), verso: -1 }),
    },
  },
  pioggia: {
    durata: 8,
    regia: {
      luogo: "soglia_conca", fondale: "notteTempesta", cielo: 1, tagli: tutto, camera: (i) => respiro(camTra([1480, 920, 0.8], [1420, 950, 0.95], i.taglio.u, true), i.mondo * 2),
      luce: (i) => conLampo(LUCI.notteTempesta, lampo(i.t, 3.4)),
      meteo: (i) => ({ vento: 1, verso: -1, pioggia: 1, lampo: lampo(i.t, 3.4), saetta: { x: 0.86, seme: 4 } }),
      attori: (i) => [zara(i, 985, 1190, { testaPitch: -0.1, orecchie: [0.5, 0.5] }), rocco(i, 1690, 1190, { orecchie: [0.6, 0.6] })],
      ombre: ombre([[985, 1202, 250], [1690, 1206, 440]]),
    },
  },
  lavata: { durata: 5, regia: { ...nessuno, luogo: "soglia_conca", fondale: "albaLavata", cielo: 6, tagli: tutto, camera: (i) => camTra([1700, 980, 0.86], [1830, 1110, 1.6], i.taglio.u, true), luce: () => LUCI.albaLavata, meteo: () => ({ vento: 0.2, nebbia: 0.25, luccichii: 1 }) } },
  luccichii: { durata: 5, regia: { ...nessuno, luogo: "soglia_riva", fondale: "albaLavata", cielo: 4, tagli: tutto, camera: (i) => camTra([1500, 960, 0.72], [1640, 980, 0.8], i.taglio.u, true), luce: () => LUCI.albaLavata, meteo: (i) => ({ vento: 0.15, nebbia: 0.2, luccichii: rampa(i.t, 0.5, 2.5) }) } },
  tramonto: { durata: 6, regia: { ...nessuno, luogo: "soglia", fondale: "tramonto", cielo: 3, tagli: tutto, camera: (i) => camTra([1620, 900, 0.86], [1500, 860, 0.67], i.taglio.u, true), luce: () => LUCI.tramonto, meteo: () => ({ vento: 0.4, luccichii: 0.7 }) } },
};

const M: Record<string, [number, number, number]> = {
  soglia: [1500, 860, 0.66], soglia_laghi: [1900, 1080, 0.7], soglia_aperto: [1500, 1010, 0.7], soglia_conca: [1560, 880, 0.68], soglia_riva: [2060, 900, 0.68], soglia_alto: [1720, 860, 0.62],
};
function fermo(): Regia {
  const nome = E.LUOGO ?? "soglia";
  const luce = (E.LUCE ?? "giorno") as NomeLuce;
  const [x, y, z] = M[nome] ?? M.soglia;
  return {
    luogo: nome, fondale: luce, cielo: Number(E.CIELO ?? 0), tagli: tutto,
    camera: () => ({ x: Number(E.X ?? x), y: Number(E.Y ?? y), z: Number(E.Z ?? z) }),
    luce: () => LUCI[luce],
    meteo: () => JSON.parse(E.METEO ?? "{}"),
    attori: (i) => (E.CHI ? [zara(i, Number(E.XZ ?? 1130), Number(E.YZ ?? 1190)), rocco(i, Number(E.XR ?? 1800), Number(E.YR ?? 1190))] : []),
  };
}

export const prova: Prova = E.RIPRESA ? RIPRESE[E.RIPRESA] : { durata: 6, regia: fermo() };
