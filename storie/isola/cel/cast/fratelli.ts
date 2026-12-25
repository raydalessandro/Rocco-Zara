// storie/isola/cel/cast/fratelli.ts — i tre fratelli: misure e colori presi dai fogli di riferimento.

import type { Persona } from "../../../../cartoni/cel/solido/persona/posa";

export const GABRIEL: Persona = {
  id: "gabriel",
  ciuffi: 11,
  cade: 0.215,
  spilla: true,
  misure: { alto: 1.2, viso: 0.072, mento: 0.767, spalle: 0.715, vita: 0.51, orlo: 0.153, larghe: 0.079, pieno: 1, tondo: 0.12, occhi: { x: 0.5, grandi: 1 } },
  tinte: { pelle: "#e2ae72", capelli: "#54402f", maglia: "#3b4759", calzoni: "#705940", scarpe: "#675041", suola: "#54402f", lacci: "#7d6047", fazzoletto: "#604a66", mantella: "#65495c", fodera: "#3a4a66", iride: "#6b4021", gote: "#d9713f", lentiggini: 16 },
};
export const ELIAS: Persona = {
  id: "elias",
  ciuffi: 23,
  cade: 0.275,
  misure: { alto: 1.02, viso: 0.0745, mento: 0.749, spalle: 0.695, vita: 0.5, orlo: 0.156, larghe: 0.082, pieno: 1.04, tondo: 0.3, occhi: { x: 0.52, grandi: 1.02 } },
  tinte: { pelle: "#e6b67a", capelli: "#a0703c", maglia: "#ad6442", calzoni: "#62564a", scarpe: "#b8a27c", suola: "#92794f", lacci: "#ab8f62", fazzoletto: "#c99b34", mantella: "#80604a", fodera: "#a98338", orlo: "#b98f38", iride: "#5d4326", gote: "#dd6f3e", lentiggini: 30 },
};
export const NOAH: Persona = {
  id: "noah",
  ciuffi: 37,
  cade: 0.16,
  misure: { alto: 0.78, viso: 0.1, mento: 0.681, spalle: 0.628, vita: 0.435, orlo: 0.145, larghe: 0.086, pieno: 1.12, tondo: 0.85, occhi: { x: 0.48, grandi: 1.04 } },
  tinte: { pelle: "#e8b87c", capelli: "#6d5038", maglia: "#908a54", calzoni: "#c0ab86", scarpe: "#b89a68", suola: "#96784c", lacci: "#c8ab78", fazzoletto: "#4f93a3", mantella: "#959f84", fodera: "#667482", iride: "#553822", gote: "#de7446", lentiggini: 14 },
};
