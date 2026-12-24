// test/film_finto — il film più piccolo che c'è: una palla, un cortile, due episodi.
//
// Lo gira test/cartoni.nuovo.test.ts con gli stessi attrezzi del film vero (--storia test/film_finto): se un motore
// torna a sapere qualcosa di Rocco e Zara, qui si rompe. È anche il punto di partenza per un film nuovo (docs/CEL.md).

import type { Film } from "../../../cartoni/motore/film";

export const film: Film = {
  titolo: "La palla",
  episodi: [["ep01", "ep02"]],
  dissolvenze: ["ep02"],
  prosa: "test/film_finto/prosa",
  nomi: { Palla: "palla" },
};
