import { contesto, tela } from "../../../../../cartoni/cel/motore/inchiostro";
import { OR, PH, PW, type Volume, ciuffo } from "../../../../../cartoni/cel/set/mondo";

/** Il cortile da ogni lato: cielo, prato, un cerchio d'erba. */
export const mondo: Volume = {
  base: "#8aa857",
  inizio: 0,
  orizzonte() {
    const k = tela(PW, PH);
    const c = contesto(k);
    c.fillStyle = "#bcd9e6";
    c.fillRect(0, 0, PW, OR);
    c.fillStyle = "#8aa857";
    c.fillRect(0, OR, PW, PH - OR);
    return k;
  },
  terra: (_x, _z, u) => (u < 0.5 ? "#8aa857" : "#93b060"),
  piante: () => Array.from({ length: 12 }, (_, n) => ({ x: 600 * Math.sin(n), z: 600 * Math.cos(n), h: 60, img: ciuffo("#6f8f45", n), molle: 1, fase: n })),
};
