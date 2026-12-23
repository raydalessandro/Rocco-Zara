// s16 · Peso, zampa (p.12): solo zampe, da vicino, tutte allo stesso tempo.
import { passoLince } from "../../../cel/cast/lince/posa";
import { luogo as rivalba } from "../../../cel/luoghi/rivalba";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { gira, type Attore, MASSI, linceFerma, quando, scena } from "./comune";

const { b } = scena("s16");
const ALTRO = quando(b[0], "peso, zampa") - 0.25;
const M = MASSI[3];
/** Un ciclo di zampe ogni 1,25 secondi: lo stesso del suono della fila. */
export const CICLO = 1.25;
const V = 205 / CICLO;
const SEMI = [2, 4, 6, 3, 5];

export const regia = gira("s16", {
  luogo: "rivalba",
  cielo: 5,
  tagli: [{ fino: ALTRO, fuoco: "terra", primoPiano: false }, { fino: 99, fuoco: "terra", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [M.x - 40, M.y - 52, 2.7], a: [M.x + 20, M.y - 52, 2.7] }, { da: [M.x - 30, M.y - 58, 2.3], a: [M.x + 40, M.y - 60, 2.15] }]), i.mondo),
  meteo: () => ({ vento: 0.35, piena: 0.95 }),
  attori: (i): Attore[] =>
    SEMI.map((seme, k) => {
      const d = V * i.t;
      const x = M.x + 200 - k * 345 + d * 0.94;
      // stessa fase per tutte: è questo il ritmo
      return { chi: "lince", x, y: rivalba.terra(x), posa: { ...linceFerma(i, 1, seme, []), yaw: 1.2, testaYaw: 1.1, passo: passoLince(d) + 0.01, porta: k % 2 ? "cucciolo" : undefined } };
    }).reverse(),
});
