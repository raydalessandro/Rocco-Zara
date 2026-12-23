// cartoni/cel/cast/rocco/index.ts — Rocco: dallo scheletro ai pezzi, nell'ordine giusto per ogni vista.
//
// Comanda saga/bible/rocco.md («Morfologia di reference»). Le ossa e il passo sono in scheletro.ts (puri),
// il camminare e le pose pronte in moto.ts, i volumi in corpo.ts e testa.ts, i colori in colori.ts.

import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { colori } from "./colori";
import { type Modo, coda, gocce, tronco, zampa } from "./corpo";
import type { PosaRocco } from "./posa";
import { type Osso, scheletro } from "./scheletro";
import { testa } from "./testa";
import { type Riva, fango, fiato, fuoriDallAcqua, riva, schiuma } from "./tempo";

function rocco(pn: Penna, posto: Posto, posa: PosaRocco): void {
  const { t } = posto;
  const { resp = 0, bagnato = 0, vento = 0, acqua = 0, corrente = 0 } = posa;
  const S = scheletro(posto, posa);
  const C = { ...colori(bagnato), addosso: posa.fango ? fango(S, posa.fango) : undefined };
  const vicine = S.ossa.filter((o) => o.vicina > 0);
  // nell'acqua si vede solo quello che sta sopra il pelo; la schiuma gli gira attorno, prima dietro e poi davanti
  const R: Riva = acqua > 0 ? riva(S, acqua, corrente, t) : {};
  const gamba = (o: Osso, modo: Modo) => {
    const g = R.zampe?.[o.zampa];
    if (g && modo !== "piena") schiuma(pn, S, g.dietro, corrente, t);
    fuoriDallAcqua(pn, g, () => zampa(pn, S, o, C, modo));
    if (g && modo !== "inchiostro") schiuma(pn, S, g.davanti, corrente, t);
  };
  if (R.tutto) schiuma(pn, S, R.tutto.dietro, corrente, t);
  fuoriDallAcqua(pn, R.tutto, () => {
    if (!S.testaDavanti) testa(pn, S.testa, posa, C, t);
    if (!S.codaDavanti) coda(pn, S, C, t, vento);
    for (const o of S.ossa) if (o.vicina <= 0) gamba(o, "lontana");
    // l'attacco senza cucitura: prima l'inchiostro dietro al tronco, poi la zampa piena davanti
    for (const o of vicine) gamba(o, "inchiostro");
    tronco(pn, S, C, resp, bagnato);
    for (const o of vicine) gamba(o, "piena");
    if (S.codaDavanti) coda(pn, S, C, t, vento);
    if (S.testaDavanti) testa(pn, S.testa, posa, C, t);
    if (posa.fiato) fiato(pn, S, posa.fiato);
  });
  if (R.tutto) schiuma(pn, S, R.tutto.davanti, corrente, t);
  if (!acqua) gocce(pn, S, t, bagnato);
}

export const pupazzo: Pupazzo<PosaRocco> = { id: "rocco", scala: 1.65, disegna: rocco };
