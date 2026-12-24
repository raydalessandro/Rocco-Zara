// cartoni/cel/cast/rocco/index.ts — Rocco: dallo scheletro ai pezzi, nell'ordine giusto per ogni vista.
//
// Comanda saga/bible/rocco.md («Morfologia di reference»). Le ossa e il passo sono in scheletro.ts (puri),
// il camminare e le pose pronte in moto.ts, i volumi in corpo.ts e testa.ts, i colori in colori.ts.

import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { cambio, passa, velo } from "../../motore/passaggio";
import { type Colori, colori } from "./colori";
import { type Modo, coda, gocce, tronco, zampa } from "./corpo";
import { brina, colletto, fumo, gelido, pelli } from "./inverno";
import type { PosaRocco } from "./posa";
import { type Osso, scheletro } from "./scheletro";
import { testa } from "./testa";
import { type Riva, fango, fiato, fuoriDallAcqua, riva, schiuma } from "./tempo";

function rocco(pn: Penna, posto: Posto, posa: PosaRocco): void {
  const { t } = posto;
  const { resp = 0, bagnato = 0, vento = 0, acqua = 0, corrente = 0 } = posa;
  const S = scheletro(posto, posa);
  const gelo = posa.brina ?? 0;
  const F = posa.fango ? fango(S, posa.fango) : undefined;
  const pelle = colori(bagnato);
  const C: Colori = { ...pelle, addosso: F, sulleOrecchie: F };
  // la brina cade dove la pelle guarda il cielo, quindi ogni pezzo ha la sua
  const G = gelo > 0 ? brina(S, gelo) : undefined;
  if (G) for (const k of ["base", "chiaro", "lontana"] as const) C[k] = gelido(pelle[k], gelo);
  const con = (sua?: (c: CanvasRenderingContext2D) => void): Colori =>
    sua
      ? {
          ...C,
          addosso: (c) => {
            F?.(c);
            sua(c);
          },
        }
      : C;
  // una zampa che passa di là lo fa in qualche grado, non in un fotogramma
  const davanti = (o: Osso) => cambio(o.vicina, -0.05, 0.05, 0, posa.occhio);
  const vicine = S.ossa.filter((o) => davanti(o) > 0);
  const T = passa(S.testaDavanti);
  const K = passa(S.codaDavanti);
  // nell'acqua si vede solo quello che sta sopra il pelo; la schiuma gli gira attorno, prima dietro e poi davanti
  const R: Riva = acqua > 0 ? riva(S, acqua, corrente, t) : {};
  const gamba = (pn: Penna, o: Osso, modo: Modo) => {
    const g = R.zampe?.[o.zampa];
    if (g && modo !== "piena") schiuma(pn, S, g.dietro, corrente, t);
    fuoriDallAcqua(pn, g, () => zampa(pn, S, o, con(G?.zampa(o)), modo));
    if (g && modo !== "inchiostro" && modo !== "contorno") schiuma(pn, S, g.davanti, corrente, t);
  };
  if (R.tutto) schiuma(pn, S, R.tutto.dietro, corrente, t);
  fuoriDallAcqua(pn, R.tutto, () => {
    if (T.dietro) testa(pn, S.testa, posa, con(G?.testa), t);
    if (K.dietro) coda(pn, S, C, t, vento);
    for (const o of S.ossa) if (davanti(o) < 1) gamba(pn, o, "lontana");
    // l'attacco senza cucitura: prima l'inchiostro dietro al tronco, poi la zampa piena davanti
    for (const o of vicine) velo(pn, davanti(o), (su) => gamba(su, o, su === pn ? "inchiostro" : "contorno"));
    tronco(pn, S, con(G?.tronco), resp, bagnato);
    for (const o of vicine) velo(pn, davanti(o), (pn) => gamba(pn, o, "piena"));
    velo(pn, K.sopra, (pn) => coda(pn, S, C, t, vento));
    if (posa.pelli) pelli(pn, S, t, vento);
    if (posa.fumo) fumo(pn, S, posa.fumo, t);
    if (posa.pelli && S.testaDavanti > 0.5) colletto(pn, S);
    velo(pn, T.sopra, (pn) => testa(pn, S.testa, posa, con(G?.testa), t));
    if (posa.fiato) fiato(pn, S, posa.fiato);
  });
  if (R.tutto) schiuma(pn, S, R.tutto.davanti, corrente, t);
  if (!acqua) gocce(pn, S, t, bagnato);
}

export const pupazzo: Pupazzo<PosaRocco> = { id: "rocco", scala: 1.65, disegna: rocco };
