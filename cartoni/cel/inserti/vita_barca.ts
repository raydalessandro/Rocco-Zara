// Una lontra in barca, lontana, che cala e tira su la rete (docs/VITA.md). La barca di Brénta da vicino è `barca`.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { tratto } from "../motore/inchiostro";
import { tempoAria } from "../luoghi/soglia/comune/vento";
import { TAVOLOZZE } from "../luoghi/soglia/comune/tavolozza";
import { lontano } from "../vita/tinte";

export interface DatiVitaBarca {
  x: number;
  /** il pelo dell'acqua */
  y: number;
  s: number;
  verso: number;
  seme: number;
  forza: number;
}
function disegna({ c }: Penna, d: DatiVitaBarca, f: Fotogramma): void {
  const t = tempoAria(f);
  const T = lontano(f, 0.18);
  const dondola = Math.sin(t * 1.1 + d.seme) * 0.018;
  const galla = Math.sin(t * 0.9 + d.seme * 2) * 2.4;
  // tira su la rete a due mani: giù piano, su piano
  const tira = 0.5 + 0.5 * Math.sin(t * 0.85 + d.seme * 3);
  c.save();
  c.globalAlpha *= d.forza;
  c.translate(d.x, d.y);
  c.scale(d.s, d.s);
  const sagoma = (riflesso: boolean) => {
    c.save();
    c.translate(0, galla);
    c.rotate(dondola);
    const pelo = T("#7d5638");
    // la rete, dalla parte opposta alla prua
    if (!riflesso) {
      tratto(c, [[-34, -50 - 14 * tira], [-64, -34 - 8 * tira], [-86, 6]], 3, T("#d8c79c"), [1, 0.6]);
      tratto(c, [[-36, -46 - 14 * tira], [-78, -26 - 6 * tira], [-108, 6]], 3, T("#cbb98c"), [1, 0.6]);
    }
    // la lontra, seduta, che si piega con la rete
    const piega = -10 + 12 * tira;
    tratto(c, [[2, -8], [-2, -36], [-10 + piega * 0.4, -62]], 34, pelo, [0.9, 0.7]);
    tratto(c, [[2, -14], [-6, -38], [-14 + piega * 0.4, -56]], 13, T("#d0ab80"), [0.3, 0.3]);
    tratto(c, [[-8 + piega * 0.4, -54], [-24, -48 - 6 * tira], [-36, -48 - 14 * tira]], 9, T("#664630"), [1, 0.8]);
    c.fillStyle = pelo;
    c.beginPath();
    c.ellipse(-16 + piega * 0.5, -76, 17, 14, 0.1, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = T("#d0ab80");
    c.beginPath();
    c.ellipse(-27 + piega * 0.5, -72, 9, 7, 0, 0, Math.PI * 2);
    c.fill();
    // lo scafo: fondo piatto, prua alzata
    c.beginPath();
    c.moveTo(-104, -20);
    c.quadraticCurveTo(-10, -8, 78, -20);
    c.quadraticCurveTo(108, -26, 126, -42);
    c.quadraticCurveTo(110, 0, 78, 8);
    c.lineTo(-84, 8);
    c.closePath();
    c.fillStyle = T("#7d583a");
    c.fill();
    tratto(c, [[-104, -20], [-10, -10], [78, -20], [126, -42]], 6, T("#c49a68"), [0.8, 0.5]);
    c.restore();
  };
  // quello che si vede sotto, nell'acqua: capovolto, schiacciato, appena
  c.save();
  c.scale(-d.verso, 1);
  c.save();
  c.beginPath();
  c.rect(-240, 0, 480, 120);
  c.clip();
  c.globalAlpha *= 0.26;
  c.scale(1, -0.62);
  sagoma(true);
  c.restore();
  c.save();
  c.beginPath();
  c.rect(-240, -160, 480, 163);
  c.clip();
  sagoma(false);
  c.restore();
  c.restore();
  // l'acqua mossa attorno
  c.globalAlpha *= 0.55;
  const chiaro = TAVOLOZZE[f.fondale].riflesso;
  for (let i = 0; i < 3; i++) {
    const a = Math.sin(t * 0.9 + i * 2 + d.seme) * 10;
    tratto(c, [[-96 + i * 26 + a, 4 + i * 9], [i * 8 + a, 6 + i * 9], [104 - i * 22 + a, 4 + i * 9]], 3.4 - i * 0.7, chiaro, [0, 0]);
  }
  c.restore();
}
export const inserto: Inserto<DatiVitaBarca> = { id: "vita_barca", disegna };
