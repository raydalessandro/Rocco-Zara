// s25 · L'argine intero (p.16): la luce scende sulle pietre, e l'argine c'è tutto. In mezzo, piccolo, parte del muro, un
// rinoceronte che fuma nel primo sole. Lo tirano fuori un fianco alla volta.
import { POSE, fermo } from "../../../cel/cast/rocco/moto";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { GELO, dice, funi, rocco, sta, tira, tra, zara } from "./comune";
import { LUCE_GELO } from "../../../cel/luoghi/forterocca/comune/fuochi";

const S = 0.62;
const X = 3140;
const Y = 1225;
/** Due strappi, uno per fianco. */
const fuori = (i: Istante) => {
  const a = dice(i, "Lo tirarono");
  return 0.45 * liscio(rampa(i.t, a + 0.4, a + 1.7)) + 0.55 * liscio(rampa(i.t, a + 2.6, a + 4.2));
};
function attori(i: Istante): Attore[] {
  const u = fuori(i);
  const k = i.taglio.n ? 1 : 0;
  const t = 16 * tira(i.t, 0) * k;
  const lui = rocco(i, X - 90 * u, Y + 62 * u, {
    ...fermo(i.mondo, -1.05), ...POSE.assiderato, testaPitch: 0.36 - 0.08 * u, chiuso: 0.62 - 0.25 * u, collo: 40, fumo: 1, trema: 0.6, spinta: 0.5 * Math.sin(u * Math.PI * 2), resp: Math.sin(i.mondo * 1.7),
  }, { scala: S * (1 + 0.05 * u), appoggia: u > 0.5 });
  return [
    lui,
    sta(i, "stambecco", 3, 2330 - t, 1262, { yaw: -1.1, testaYaw: 0.2, seme: 2, spinge: 0.8 * k }, { scala: S }),
    sta(i, "giurato", 4, 2150 - t, 1275, { yaw: -1.1, testaYaw: 0.1, seme: 1, spinge: 0.7 * k }, { scala: S }),
    sta(i, "capocava", 1, 2500 - t, 1290, { yaw: 0.5, testaYaw: 0.8, mani: [[-10, -112, 58], [12, -106, 60]], opera: k, china: -0.16 * k }, { scala: S }),
    zara(i, 2640, 1330, { yaw: 0.8, testaYaw: 0.85, testaPitch: -0.15, inPiedi: k, ampiezza: 0, coda: 0.4, gx: 0.4 }, { scala: S }),
  ];
}
function cose(i: Istante): Cosa[] {
  const u = fuori(i);
  // le pietre che lo tengono: nel secondo taglio quelle davanti le hanno già tolte
  const muro: Cosa[] = [
    { tipo: "mucchio", piano: "davanti", dati: { x: X + 100, y: 1300, quante: i.taglio.n ? 3 : 6, s: 1.05 } },
    ...(i.taglio.n ? [] : [{ tipo: "mucchio", piano: "davanti", dati: { x: X - 330, y: 1300, quante: 3, s: 0.8 } } as Cosa]),
  ];
  if (!i.taglio.n) return muro;
  const t = 16 * tira(i.t, 0);
  return [...muro, funi([[X - 40 - 90 * u, 1010 + 62 * u, 2505 - t, 1210], [X + 60 - 90 * u, 1050 + 62 * u, 2300 - t, 1180]], 0.85, "dietro")];
}
export const regia: Regia = recita({
  ...GELO,
  // dal blu della notte al sole basso
  luce: (i) => mescolaLuce(mescolaLuce(LUCI.albaFredda, LUCE_GELO, 0.25), LUCE_GELO, liscio(rampa(i.t, 0.5, 6))),
  luogo: "argine_chiuso",
  mondoDa: 490,
  tagli: [{ fino: 6.25, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [2740, 880, 0.61], a: [2740, 890, 0.62] }, { da: [2820, 1020, 0.95], a: [2800, 1040, 1.05], morbida: true }]), i.mondo),
  meteo: () => ({ vento: 0.08, nebbia: 0.4 }),
  attori,
  cose,
});
