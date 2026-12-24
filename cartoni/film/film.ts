// cartoni/film/film.ts — che film è questo. L'unico posto che i motori leggono per saperlo (che cosa vuol dire ogni voce: motore/film.ts).

import type { Film } from "../motore/film";

const dal = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `ep${String(a + i).padStart(2, "0")}`);

export const film: Film = {
  titolo: "Rocco & Zara",
  // due film, divisi al Gran Fiume (Ray, 23/12/2026)
  episodi: [dal(1, 12), dal(13, 24)],
  // i passaggi di ritmo.md
  dissolvenze: ["ep03", "ep10"],
  prosa: "saga/prosa",
  nomi: { Zara: "zara", Rocco: "rocco", Cècca: "cecca" },
  // la camminata di Rocco sull'erba (audio/effetti.ts)
  passi: { suono: "passi", chi: "rocco", ritmo: 1.7 },
  serie: { grafo: "saga/trama/saga_graph.json", indice: "saga/trama/volumi/README.md" },
  // il fiume di notte: npm run cartone:cel -- --prova cartoni/film/fiume.ts
  coda: {
    sfondo: "prove/.._film_fiume.mp4",
    brano: "ninna_nanna_prima_tigre.mp3",
    durata: 68,
    cartelli: (titoli) => [
      { da: 3, a: 14, righe: [{ testo: "Rocco & Zara", corpo: 120, y: 330 }, { testo: "le Terre Annodate", corpo: 42, y: 480 }, { testo: "fine del primo film", corpo: 36, y: 580 }] },
      { da: 16, a: 36, righe: titoli.map((testo, i) => ({ testo, corpo: 36, y: 150 + i * 56 })) },
      {
        da: 38,
        a: 52,
        righe: [
          { testo: "disegnato e animato in codice", corpo: 40, y: 280 },
          { testo: "le musiche", corpo: 30, y: 400 },
          ...["Due mondi", "L'acqua e la notte", "La tempesta e il riparo", "Rocco e Zara", "La Prima Tigre"].map((testo, i) => ({ testo, corpo: 38, y: 455 + i * 56 })),
        ],
      },
      { da: 54, a: 64, righe: [{ testo: "Il viaggio continua nel secondo film", corpo: 46, y: 430 }] },
    ],
  },
};
