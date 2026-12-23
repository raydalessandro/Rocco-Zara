// La pietra che si gira, con tutto il quadro: `giro` 0 com'è murata → 1 dritta. Va sopra
// `anguicorte_soglia` (che: "nuvola") o `anguicorte_lastra` (che: "lastra"), piano "dietro", con la
// camera al centro del luogo e z da 0,75 in su. Sulla lastra `segni` 0…1 fa uscire quelli sotto il liscio.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { liscio } from "../motore/numeri";
import { LATO, type Pietra, quadro, segniDellaLastra } from "../luoghi/anguicorte/comune/capovolta";

export interface DatiCapovolta {
  che: Pietra;
  giro: number;
  segni?: number;
}
function capovolta({ c }: Penna, { che, giro, segni = 0 }: DatiCapovolta, f: Fotogramma): void {
  c.save();
  c.translate(LATO / 2, LATO / 2);
  c.rotate(Math.PI * liscio(giro));
  c.translate(-LATO / 2, -LATO / 2);
  c.drawImage(quadro(che, f.fondale), 0, 0);
  if (che === "lastra") segniDellaLastra(c, f.fondale, segni);
  c.restore();
}
export const inserto: Inserto<DatiCapovolta> = { id: "capovolta", disegna: capovolta };
