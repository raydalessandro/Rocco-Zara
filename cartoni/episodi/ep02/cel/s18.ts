// s18 · La corda sul legno (p.11): apre l'involto, adagio; la corda esce e resta lì, tra loro.
import { ACQUA } from "../../../cel/luoghi/vespro_largo";
import { puntoCorda } from "../../../cel/inserti/corda";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { FERMA, LEGNO, assi, brentaSta, centro, equipaggio, frase, inMezzo, luceLago, quando, roccoFermo, zaraSta } from "./vespro";

const macro = (i: Istante) => i.taglio.n === 1;

export const regia: Regia = recita(
  {
    luogo: "vespro_largo",
    fondale: fondaleFilm("ep02", "s18"),
    peso: true,
    inerzia: true,
    cielo: 3,
    tagli: [{ fino: 3.1, fuoco: "figure", primoPiano: false }, { fino: 9.2, fuoco: "figure", primoPiano: false, sfuma: 0.6 }, { fino: 99, fuoco: "figure", primoPiano: false, sfuma: 0.6 }],
    camera(i) {
      const c = centro(FERMA);
      return respiro(perTaglio(i, [{ da: [c.zara.x - 40, c.zara.y - 260, 1.7], a: [c.zara.x - 50, c.zara.y - 235, 1.95] }, { da: [LEGNO.x - 380, LEGNO.y, 1.3], a: [LEGNO.x, LEGNO.y + 10, 1.12], morbida: true }, { da: [c.zara.x - 310, ACQUA - 290, 1.5], a: [c.zara.x - 290, ACQUA - 295, 1.62] }]), i.mondo);
    },
    luce: (i) => luceLago(i, "s18"),
    meteo: () => ({ vento: 0.05, nebbia: 0.25, luccichii: 0.2 }),
    attori(i) {
      if (macro(i)) return [];
      const b = inMezzo(i);
      const Z = zaraSta(i, [11.9]);
      const posata = quando(i, "tra loro");
      // prima guarda le zampe che aprono; alla fine alza gli occhi su di lei, un poco alla volta
      const su = rampa(i.t, posata + 0.5, posata + 1.4);
      return equipaggio(b, {
        rocco: { ...roccoFermo(i, [1.6, 12.9]), gx: -0.6, gy: 0.4 },
        brenta: { ...brentaSta(i, [10.9]), yaw: 0.65, testaYaw: 0.7, testaPitch: 0.3, gx: 0.3, gy: 0.6, sorriso: 0.1 },
        zara: { ...Z, yaw: -0.45, testaYaw: -0.55, testaPitch: lerp(0.4, 0.02, su), gx: -0.3, gy: lerp(0.7, 0, su), annoda: i.taglio.n ? 0 : 1, giro: i.t * 3, posato: 1, involto: 0, orecchie: [Z.orecchie[0] + 0.4 * (1 - 0.4 * su), Z.orecchie[1] + 0.4 * (1 - 0.4 * su)], sorriso: -0.1 },
      });
    },
    cose(i): Cosa[] {
      if (!macro(i)) return [inMezzo(i).dietro, inMezzo(i).davanti];
      // la zampa la stende sul legno: va avanti con lei, poi la lascia
      const f = frase(i, "Aprì l'involto");
      const s = lerp(0.12, 1, rampa(i.t, f.da + 2.7, f.a + 1));
      const p = puntoCorda(s);
      const via = rampa(i.t, f.a + 1.1, f.a + 1.9);
      return [assi(i), { tipo: "corda", dati: { ...LEGNO, srotolata: s } }, { tipo: "zampa", dati: { x: LEGNO.x + p[0] - 10, y: LEGNO.y + p[1] + 26 + 700 * via, angolo: -0.35, preme: 0.5 * (1 - via), alza: via } }];
    },
  },
  {
    gesti: [
      { chi: "zara", gesto: "malinconia", su: "Davanti a un'estranea", dopo: 0.1, forza: 0.7 },
    ],
  },
);
