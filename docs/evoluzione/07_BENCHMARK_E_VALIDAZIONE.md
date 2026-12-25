# 07 — Benchmark e validazione

> Ogni numero dice da dove viene. Il custode non ha rifatto le misure di render: le riporta da PR e documenti. Ha rilanciato i test.

## Macchina

Container cloud: 4 processori, 15 GB di memoria, **nessuna GPU**; Chromium di Playwright, ffmpeg 6.1.1, Node 22. Video a 1920×1080, 24 fotogrammi al secondo. Le altre macchine usate
per il film sono dello stesso tipo: la loro configurazione esatta è `non rilevata`.

## Quanto costa un fotogramma

| Che cosa | Valore | Fonte |
|---|---|---|
| Prima versione (SVG) | circa 150 ms | `cartoni/README.md` |
| Scena dipinta contro set, 3 lavoratori, 23-24/12 | 0,22 s contro 0,29 s | `docs/QUADERNO_CARTONI.md` |
| Tele di servizio piccole | circa 20% in meno | PR 166 |
| Peso acceso | ep01 s25 da 40 a 50 s; s12 da 27 a 31 s | PR 119 |
| Vita sullo sfondo | 3 s di video da 22,2 a 22,9 s | PR 145 |
| Salto e inerzia | 59 contro 60 s | PR 132 |

Il set, prima e dopo la PR 211 (millisecondi a fotogramma, tre scene insieme, un lavoratore l'una):

| Scena | Prima | Dopo | Differenza |
|---|---|---|---|
| ep01 s23 | 895 | 838 | −6% |
| ep01 s24 | 599 | 460 | −23% |
| ep09 s16 | 823 | 588 | −29% |
| ep09 s17 | 611 | 438 | −28% |
| ep09 s19 | 735 | 523 | −29% |
| ep12 s06 | 360 | 284 | −21% |
| ep12 s10 | 371 | 325 | −12% |
| ep12 s12 | 320 | 256 | −20% |
| ep12 s13 | 476 | 356 | −25% |

## Episodi e film

- Un episodio intero: tra 27 e 43 minuti di render, più 4-8 di montaggio (`docs/QUADERNO_CARTONI.md`).
- Il film: 78′34″, girato in otto parti nella notte del 24/12/2026. Avvio alle 02:40 UTC, versione 720p alle 04:35, parti in HD entro le 05:38 (orari dei file
  nella cartella del progetto). Dentro ci sono anche montaggi e attese: non è un tempo di calcolo.
- Unire gli episodi: circa mezz'ora.
- Memoria: il picco su cinque scene di ep01 è sceso da 7,9 a 4,3 GB (PR 103). La regola è un lavoratore per processore, se ci sono 2,5 GB ciascuno.

## Modelli

| Uso | Modello | Costo osservato |
|---|---|---|
| Narratrice | Sibilia-TTS | circa 50 s ogni 6 battute |
| Rocco, Zara, Cècca, il fratello | Qwen3-TTS | circa 170 s ogni 4 battute |
| 24 voci provvisorie | Kokoro (miscele) | non rilevato |
| Scelta della ripresa | faster-whisper «small» | non rilevato |
| Brani | Suno, scelti da Ray | non rilevato |
| Codice, regia, critica | modelli Claude | non rilevato |

Sibilia e Qwen caricati insieme superano i 15 GB.

## Determinismo

| Che cosa | Esito | Fonte |
|---|---|---|
| Set, vecchio contro nuovo motore | 216 fotogrammi su 216 uguali al byte | PR 211 |
| Tre scene dipinte | 72 su 72 | PR 211 |
| Strumenti nuovi spenti | fermi uguali al byte (2 recitazione, 8 peso, 3 terreno) | PR 118, 119, 150 |
| Motori staccati dalla storia | 318, 309 e 285 impronte invariate; 18 e 48 fermi uguali al byte dove l'impronta cambiava | PR 203, 204, 205 |
| Tele di servizio piccole | **non** uguali al byte: poche centinaia di valori su 8 milioni | PR 166 |
| Fotogrammi in ordine diverso | falliva sul set con sfondo sfocato, corretto | PR 211 |
| Macchine o browser diversi | non rilevato | — |
| Voci | non riproducibili: si conservano le riprese | `cartoni/render/leggi_voce.py` |

## Il banco a 360 gradi

Lo scatto più forte, soglia 25:

| Rocco | Zara | Bufalo | Orso | Mastino | Cervara |
|---|---|---|---|---|---|
| 15 | 19 | 22 (era 35) | 47 | 104, poi corretto per le sue scene | 173 |

Somma di tutti gli scatti prima e dopo la PR 162: Rocco da 5.345 a 415, Zara da 5.069 a 192. Gli altri personaggi non sono provati.

## Test

Al commit osservato, rilanciati dal custode il 25/12/2026: **54 file, 859 test passati, 16 saltati, 34,9 secondi**. Quelli dei cartoni sono in 20 file:

| File (`test/cartoni.*`) | Test | File | Test |
|---|---|---|---|
| motore | 47 | nuovo | 6 |
| episodi | 24 | inquadrature | 5 |
| storia | 22 | musica | 5 |
| cel | 20 | sonde | 5 |
| peso | 15 | vita | 5 |
| recitazione | 10 | barca, film, schede | 4 l'uno |
| salto, set | 8 l'uno | passi | 3 |
| officina | 7 | confine, volume | 2 l'uno |

La CI lancia test, controlli dei tipi, build e i test Python del motore narrativo. **Non dipinge fotogrammi**: la qualità dell'immagine è validata solo da occhi.

## Validazione di Ray

Prove prima e dopo di inquadrature, peso e volti (23/12/2026): «le nuove versioni sono più naturali, scorrono meglio». Prova a 360 gradi (23/12/2026): «Ancora qualche leggero
sfarfallio ma molto più stabile». Film intero: feedback non ancora arrivato.
