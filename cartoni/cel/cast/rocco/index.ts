// cartoni/cel/cast/rocco/index.ts — Rocco: dallo scheletro ai pezzi, nell'ordine giusto per ogni vista.
//
// Comanda saga/bible/rocco.md («Morfologia di reference»). Le ossa e il passo sono in scheletro.ts (puri),
// il camminare e le pose pronte in moto.ts, i volumi in corpo.ts e testa.ts, i colori in colori.ts.

import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { colori } from "./colori";
import { coda, gocce, tronco, zampa } from "./corpo";
import type { PosaRocco } from "./posa";
import { scheletro } from "./scheletro";
import { testa } from "./testa";

function rocco(pn: Penna, posto: Posto, posa: PosaRocco): void {
  const { t } = posto;
  const { resp = 0, bagnato = 0, vento = 0 } = posa;
  const S = scheletro(posto, posa);
  const C = colori(bagnato);
  const vicine = S.ossa.filter((o) => o.vicina > 0);
  if (!S.testaDavanti) testa(pn, S.testa, posa, C, t);
  if (!S.codaDavanti) coda(pn, S, C, t, vento);
  for (const o of S.ossa) if (o.vicina <= 0) zampa(pn, S, o, C, "lontana");
  // l'attacco senza cucitura: prima l'inchiostro dietro al tronco, poi la zampa piena davanti
  for (const o of vicine) zampa(pn, S, o, C, "inchiostro");
  tronco(pn, S, C, resp, bagnato);
  for (const o of vicine) zampa(pn, S, o, C, "piena");
  if (S.codaDavanti) coda(pn, S, C, t, vento);
  if (S.testaDavanti) testa(pn, S.testa, posa, C, t);
  gocce(pn, S, t, bagnato);
}

export const pupazzo: Pupazzo<PosaRocco> = { id: "rocco", scala: 1.65, disegna: rocco };
