# 01 — Architettura

> Com'è al commit osservato (00). Il manuale per chi lavora è `docs/CEL.md`; qui c'è la mappa.

## Il flusso

1. **Prosa approvata** (`saga/prosa/`) → **adattamento** (`cartoni/episodi/<ep>/adattamento.md`, lo approva Ray) → **copione** (`copione.ts`).
2. **Voci** (`cartoni/render/narra.ts` e `leggi_voce.py`): riprese registrate e tenute in git, con durata e bocca.
3. **Regia** (`cartoni/episodi/<ep>/cel/<scena>.ts`): una funzione pura del tempo.
4. **`gira.ts`** valuta la regia, applica peso, terreno e inerzia, e ottiene una lista di **fotogrammi fatti di soli dati**.
5. Una pagina in **Chromium** li dipinge su canvas; **ffmpeg** codifica la scena.
6. **Montaggio** dell'episodio (`gira.ts --monta`) con l'audio di `cartoni/render/suona.ts`.
7. **Film** (`cartoni/film/unisci.ts`), con passaggi e una coda sola.

Si torna indietro solo dal critico e da Ray, mai in automatico.

## I componenti

Righe di codice contate al commit osservato.

| Componente | Dove | File / righe | Responsabilità | Dipende da |
|---|---|---|---|---|
| Contratti e palco | `cartoni/cel/motore/` | 17 / 3.532 | tipi, inchiostro, pittura, camera, luci, peso, passi, inerzia, sonde, palco | — |
| Set a 360 gradi | `cartoni/cel/set/` | 8 / 1.258 | camera con prospettiva, mondo, mosse, luce del fuoco | motore, inquadrature |
| Recitazione | `cartoni/cel/recitazione/` | 2 / 310 | volti e gesti sopra la regia | contratti |
| Inquadrature | `cartoni/cel/inquadrature/` | 2 / 120 | da un'emozione a una camera | contratti |
| Vita | `cartoni/cel/vita/` | 14 / 1.200 | chi si muove sullo sfondo | contratti |
| Attrezzi del disegno | `cartoni/cel/attrezzi/` | 17 / 2.386 | cieli, prati, acqua, alberi, pelle, attacco degli arti | motore |
| Prove | `cartoni/cel/prove/` | 18 / 1.030 | banco, schede, prove di ogni strumento | tutto |
| Ripresa | `cartoni/cel/gira.ts`, `cartoni/cel/officina.ts` | 2 / 1.072 | impronte, lavoratori, pezzi, montaggio | tutto, esbuild, Playwright, ffmpeg |
| Tempi e copione | `cartoni/motore/` | 13 / 2.333 | episodio, didascalie, voce, adattamento; e il kit SVG della prima versione | — |
| Suono | `cartoni/audio/` | 8 / 2.012 | sintesi, effetti, partitura, missaggio | tempi |
| Script | `cartoni/render/` | 8 / 1.517 | voci, suono, nuova storia, quale storia | tempi, suono |
| Film | `cartoni/film/` | 6 / 631 | che film è, ritmo, colori, unione, coda | ripresa |

La storia pesa molto di più: personaggi 12.881 righe, luoghi 12.087, oggetti 4.372, episodi 28.541.

## Motore e opera

Il confine è una regola di cartelle, controllata da `test/cartoni.confine.test.ts`: il motore non nomina personaggi, luoghi o episodi, li trova dal nome della cartella.

| Motore | Opera |
|---|---|
| `cartoni/cel/{motore,set,recitazione,inquadrature,vita,attrezzi}/`, `cartoni/{motore,audio,render}/`, `cartoni/cel/gira.ts`, `cartoni/cel/officina.ts`, `cartoni/film/{unisci,coda}.ts` | `cartoni/cel/{cast,luoghi,inserti,schede}/`, `cartoni/episodi/`, `cartoni/voce/`, `cartoni/brani/`, `cartoni/film/{film,colori}.ts` |

Dove il confine non è ancora pulito:

- file della storia dentro cartelle del motore: `cartoni/audio/temi.ts`, `cartoni/cel/inquadrature/teste.ts`, `cartoni/cel/vita/{index,abitanti,forme,prova}.ts`;
- pezzi buoni per tutti ancora nella storia: sassi, legni, corpi di famiglia;
- alcune prove in `cartoni/cel/prove/` importano personaggi e luoghi, e il test non le guarda.

## Come si trovano i pezzi

Nessun registro. `cast/<id>/index.ts` esporta `pupazzo`, `luoghi/<id>/index.ts` esporta `luogo`, `inserti/<id>.ts` esporta `inserto`, la scena esporta `regia`. File facoltativi
accanto al personaggio aggiungono capacità: `appoggi.ts` (peso), `punti.ts` (sonde), `molle.ts` (inerzia), `set.ts` (360 gradi). Se una scena esiste anche in
`episodi/<ep>/volume/`, vince quella, e `--dipinte` richiama l'altra.

## Ordine di pittura di un fotogramma

Strati del luogo per parallasse, riflessi, ombre a terra, figure (ognuna sulla sua tela, col bordo di luce), cose davanti ed erba, aria, tinta e alone,
sfocatura e bordi, velo, titoli. Sta in `cartoni/cel/motore/palco.ts`.

## La prima versione

`cartoni/{cast,luoghi,scene,player}/` e `cartoni/render/gira.mjs` sono il motore SVG. Non gira più niente del film, ma è ancora nella repo e nei test (06).
