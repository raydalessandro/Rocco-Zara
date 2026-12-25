# 03 — Catalogo delle tecniche

> Solo tecniche che sono nel codice al commit osservato. «Scheda» rimanda a 05; senza scheda è una tecnica nota, usata senza novità.

## Disegno

| Tecnica | Dove | Scheda |
|---|---|---|
| Curve morbide per punti (Catmull-Rom) | `cartoni/cel/motore/inchiostro.ts`, `cartoni/cel/motore/numeri.ts` | — |
| Volume come guscio convesso di cerchi | `cartoni/cel/motore/numeri.ts` | RZ-004 |
| Contorno a spessore variabile | `pennino` e `tratto` in `cartoni/cel/motore/inchiostro.ts` | RZ-004 |
| Ombra netta: sagoma meno sé stessa spostata | `pezzo` in `cartoni/cel/motore/inchiostro.ts` | RZ-004 |
| Segni fissati alla pelle con tre assi proiettati | `cartoni/cel/motore/numeri.ts`, `cartoni/cel/motore/passaggio.ts` | RZ-004, RZ-018 |
| Dettagli che affiorano con l'angolo | `cartoni/cel/motore/passaggio.ts` | RZ-018 |
| Fondi a pennellate, dipinti una volta | `cartoni/cel/motore/pittura.ts` | RZ-004 |
| Luce da cartone: moltiplica, alone, saturazione, bordo di luce | `cartoni/cel/motore/palco.ts`, `cartoni/cel/motore/luci.ts` | RZ-008 |
| Riflesso nell'acqua | `cartoni/cel/motore/palco.ts` | — |

## Matematica e movimento

| Tecnica | Dove | Scheda |
|---|---|---|
| Caso seminato | `dado` in `cartoni/cel/motore/numeri.ts`, `cartoni/motore/caso.ts` | RZ-003 |
| Molla smorzata scritta come media pesata del passato (9 rad/s, smorzamento 0,42, memoria 1,4 s) | `cartoni/cel/motore/inerzia.ts` | RZ-016 |
| Arco balistico con carica e atterraggio | `cartoni/cel/motore/salto.ts` | RZ-015 |
| Passi pianificati per taglio, zampa ferma finché regge | `cartoni/cel/motore/pianta.ts` | RZ-012 |
| Correzione dello scivolamento | `cartoni/cel/motore/peso.ts` | RZ-011 |
| Prospettiva con lente e distanza, inclinazione ottenuta spostando il quadro | `cartoni/cel/set/camera.ts` | RZ-021 |
| Orizzonte a striscia, suolo in prospettiva, cartelli rivolti alla camera | `cartoni/cel/set/mondo.ts` | RZ-021 |

## Cinema

| Tecnica | Dove | Scheda |
|---|---|---|
| Inquadratura calcolata da un'emozione | `cartoni/cel/inquadrature/` | RZ-009 |
| Campo, controcampo, spalla, carrello, panoramica, gru, giro lento | `cartoni/cel/set/mosse.ts` | RZ-021 |
| Regola della linea e del minimo cambio tra tagli, controllate | `difettiMosse` in `cartoni/cel/set/mosse.ts` | RZ-021 |
| Reazione in ritardo di chi ascolta | `cartoni/cel/recitazione/` | RZ-010 |
| Colori 60-30-10 e copione dei colori | `cartoni/film/colori.ts`, `docs/COLORI_FILM.md` | RZ-008 |
| Passaggi: stacco, dissolvenza, nero, sfumatura dentro la scena | `cartoni/motore/montaggio.ts`, `cartoni/cel/gira.ts` | — |

## Suono

| Tecnica | Dove | Scheda |
|---|---|---|
| Voce inventata per formanti (impulso di Rosenberg) | `cartoni/audio/grammelot.ts` | — |
| Rumori e ambiente sintetizzati | `cartoni/audio/effetti.ts`, `cartoni/audio/sintesi.ts` | — |
| Musica come dati, e tagli di brani lunghi | `cartoni/audio/partitura.ts`, `cartoni/audio/brani.ts` | — |
| Rumori abbassati sotto la voce (9-10 dB) e picco a 0,92 | `cartoni/audio/colonna.ts` | — |
| Bocca ricavata dalla registrazione | `cartoni/motore/voce.ts` | RZ-002 |
| Più riprese, una scelta da un riconoscitore | `cartoni/render/leggi_voce.py` | RZ-026 |
| Passi sul contatto della zampa | `cartoni/cel/motore/passi.ts` | RZ-014 |

## Calcolo e controllo

| Tecnica | Dove | Scheda |
|---|---|---|
| Impronta dei dati e dei disegni | `cartoni/cel/gira.ts` | RZ-006 |
| Lavoratori, pezzi, deposito comune | `cartoni/cel/officina.ts` | RZ-022 |
| Confronto al byte tra due versioni | `--misura` e `--contro` in `cartoni/cel/gira.ts` | RZ-023 |
| Difetti cercati nei dati, senza dipingere | `cartoni/cel/motore/sonde.ts` | RZ-013 |
| Banco: mezzo grado per fotogramma, e la lista degli scatti | `cartoni/cel/prove/giro/` | RZ-018 |
| Tela finta che registra i contorni | `test/cartoni.schede.test.ts` | RZ-019 |
| Firma che cade quando il disegno cambia | `cartoni/cel/schede/visti.json` | RZ-019 |
