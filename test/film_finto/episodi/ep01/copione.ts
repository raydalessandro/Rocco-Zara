import type { Episodio } from "../../../../cartoni/motore/montaggio";

const ep01: Episodio = {
  id: "ep01",
  titolo: "La palla",
  prosa: "test/film_finto/prosa/ep01.md",
  sfondo: "#ffffff",
  inquadrature: [
    { id: "s01", titolo: "Arriva", pagina: 1, durata: 4, didascalie: [{ da: 0.6, a: 3, pagina: 1, testo: "La palla arrivò nel cortile." }], suoni: [{ t: 0.5, nome: "passi", durata: 2 }] },
    { id: "s02", titolo: "Saluta", pagina: 1, durata: 4, entrata: { tipo: "dissolvenza", durata: 0.8 }, didascalie: [{ da: 0.9, a: 3, pagina: 1, testo: "«Eccomi»", chi: "palla" }] },
    { id: "s03", titolo: "Le si gira attorno", pagina: 1, durata: 3, didascalie: [] },
  ],
};
export default ep01;
