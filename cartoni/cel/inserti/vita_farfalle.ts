// Le farfalle sul prato (docs/VITA.md): volano a scatti da un fiore all'altro, e ogni tanto si posano.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { TAU, dado, lerp, rampa } from "../motore/numeri";
import { tempoAria } from "../luoghi/soglia/comune/vento";
import { lontano } from "../vita/tinte";

export interface DatiVitaFarfalle {
  quante: number;
  /** fra quali quote del prato */
  su: number;
  giu: number;
  seme: number;
  forza: number;
}
const TINTE = ["#fbf6e6", "#f2d57a", "#e9eef6"];
/** Ogni farfalla sta nel suo pezzo di prato, largo così, e ce n'è uno uguale più in là. */
const PEZZO = 2600;
const TAPPA = 4.5;
function disegna({ c }: Penna, d: DatiVitaFarfalle, f: Fotogramma): void {
  const t = tempoAria(f);
  const T = lontano(f, 0);
  const r = dado(d.seme);
  for (let i = 0; i < d.quante; i++) {
    const [a, fase, col] = [((i + r()) / d.quante) * PEZZO, r() * TAU, TINTE[i % TINTE.length]];
    const fiore = (n: number) => {
      const q = dado(d.seme + i * 101 + n * 7);
      return [a + (q() - 0.5) * 420, lerp(d.su, d.giu, q())];
    };
    const n = Math.floor(t / TAPPA + fase);
    const u = (t / TAPPA + fase - n) * TAPPA;
    const k = rampa(u, 0, TAPPA - 1.3);
    const vola = Math.sin(Math.PI * k);
    const [da, su] = [fiore(n), fiore(n + 1)];
    const x0 = lerp(da[0], su[0], k) + vola * Math.sin(t * 2.3 + fase) * 34;
    const y = lerp(da[1], su[1], k) - vola * (70 + 26 * Math.sin(t * 3.1 + fase * 2));
    const x = x0 + Math.round((f.camera.x - a) / PEZZO) * PEZZO;
    // posata le tiene quasi chiuse, e le apre appena
    const ali = lerp(0.45 + 0.12 * Math.sin(t * 1.6 + fase), 0.4 + 0.6 * Math.abs(Math.sin(t * 13 + fase)), Math.min(1, vola * 4));
    c.save();
    c.globalAlpha *= d.forza;
    c.translate(x, y);
    c.rotate(Math.sin(t * 1.3 + fase) * 0.3);
    c.scale(1.5, 1.5);
    c.fillStyle = T(col);
    for (const lato of [-1, 1]) {
      c.save();
      c.scale(lato * ali, 1);
      c.beginPath();
      c.ellipse(8, -6, 9, 8, -0.5, 0, TAU);
      c.ellipse(6, 5, 6, 6, 0.4, 0, TAU);
      c.fill();
      c.restore();
    }
    c.fillStyle = T("#7a6852");
    c.beginPath();
    c.ellipse(0, 0, 1, 5.5, 0, 0, TAU);
    c.fill();
    c.restore();
  }
}
export const inserto: Inserto<DatiVitaFarfalle> = { id: "vita_farfalle", disegna };
