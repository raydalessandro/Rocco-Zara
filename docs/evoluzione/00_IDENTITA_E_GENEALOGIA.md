# 00 — Identità e genealogia

Osservato fino a: 568cbcf64b4fd8f2cf0d5f3ecf34355cce2b8150

> Repository `raydalessandro/rocco-zara`, prefisso delle schede `RZ`. Il commit qui sopra è del 25/12/2026 (unione della PR 211): tutto quello che è
> venuto dopo non è ancora stato guardato. Mandato e regole: `docs/CUSTODE_EVOLUZIONE.md`.

## Che cos'è

Un sistema che trasforma una prosa approvata in un film d'animazione scritto in codice. Le immagini non vengono da generatori: sono disegni
calcolati, dipinti da un browser e messi in fila da ffmpeg. Le voci vengono da modelli di sintesi, i brani principali da Suno, scelti da Ray.

Finalità di questo progetto:

- raccontare Rocco e Zara (24 episodi previsti, 12 girati) a bambini, con animali come personaggi;
- arrivare a un film da guardare di fila: il primo dura 78 minuti e 34 secondi;
- imparare a costruire un sistema di produzione che si riusi cambiando il contenuto.

Nella stessa repo vivono anche il motore narrativo Scrivia (`seme/`, `lib/`, `app/`), la saga (`saga/`) e il sito (`web/`). Sono fuori dal perimetro del
custode: qui interessano solo come fonte della prosa e delle schede dei personaggi.

## Genealogia

| Quando | Commit | Che cosa |
|---|---|---|
| 2026-06-25 | `1c989be` | primo commit della repo |
| giugno-luglio 2026 | `199f270`, `0dcd197`, `b3ec4ab`, `6f9dd55` | agenti autoriali (scenografo, illustratore, prosatore, cartografo, manutentore, ritrattista). Il loro metodo dichiara di venire dal progetto dell'Isola: il **metodo** ha quindi un antenato là, il **motore dei cartoni** no |
| 2026-09-26 | `ae9c4ea` | **origine del motore dei cartoni**: palco SVG, voci inventate per formanti, musica come dati (46 file, 8.212 righe, PR 52). Nessun commit di derivazione da altri motori: nasce qui |
| 2026-09/10 | PR 53-65 | ep01-ep04 nella prima versione; poi palco, pupazzi e camera «vivi» |
| 2026-10-26 | `d58aea8` | l'adattamento come secondo cancello (PR 66, su `main` con la PR 67) |
| 2026-12-23 | `1187f8a` | prova in JavaScript del disegno a inchiostro (8 file, 433 righe) |
| 2026-12-23 | `b84ab39`, `f7b5bac` | **secondo motore**, «cel»: contratti, ripresa per scena, reparti (PR 68) |
| 2026-12-23 | PR 72-162 | 24 disegni al secondo, inquadrature, volti, peso, sonde, salto, inerzia, vita, terreno, set a 360 gradi |
| 2026-12-24 | `0280a49326f5cf4c1a29649298a176c3665979eb` | il commit su cui è girato **tutto il primo film** (PR 200) |
| 2026-12-24 | PR 203-207 | i motori staccati dalla storia (`--storia`) |
| 2026-12-25 | `a5c028e` | punto fermo (PR 210) |
| 2026-12-25 | `568cbcf` | set più svelto e misura al byte (PR 211) |

Dal motore cel alla consegna del film è passato meno di un giorno, con molti agenti in parallelo.

## Che cosa è cambiato rispetto all'origine

| Prima versione (settembre) | Oggi |
|---|---|
| SVG, pupazzi a pezzi | canvas, contorno a inchiostro, ombra netta, fondi dipinti |
| un copione che disegna | una regia che dà solo dati, e un palco che li dipinge |
| si gira l'episodio | si gira la scena, e solo se è cambiata |
| voci in grammelot, una narratrice | voci sintetiche recitate, più riprese, una scelta da un riconoscitore; il grammelot resta per chi non ha registrazioni |
| camera che scorre e stringe | anche camera che gira attorno, in nove scene |
| un agente animatore | diciassette agenti in quindici reparti |
| quattro episodi separati | un film unito |

Sono rimasti dalla prima versione: `cartoni/motore/` (montaggio, tempi, didascalie, voce) e `cartoni/audio/`.

## Chi è partito da qui

**Isola dei Tre Venti** (`isola_i3v_visual`, cartella `animazione/`), fork del 25/12/2026, commit `eea2cde80059002cf26053030cb5bc9e18984d01` di quel repository.
Dati forniti dal custode dell'Isola, che ha confrontato i file uno per uno; da qui è verificato solo il nostro lato. Le origini nostre sono due:

1. `a5c028e6e8c7472277f0253cea2230c976467927`, l'unione della nostra PR 210: 122 file identici, 17 cambiati.
2. `11a7b019c6c2031f45441fae9b74eef363dfb744`, sul nostro ramo `claude/project-thread-aecga6`, **mai unito** a `main`: il primo disegno in volume, 11 file.
   È nato qui otto minuti prima del fork e vive solo là (RZ-029).

Dopo il fork l'Isola ha ripreso la PR 211: `palco.ts` e `set/mondo.ts` sono identici ai nostri, `gira.ts` ha preso `--misura` ma è diverso. Da allora i due motori
sono indipendenti.

**Gbc Monzoro**: secondo il custode dell'Isola i suoi rami partono dal commit `161d0944823196b0364d9544f63319fa02169f15` di `isola_i3v_visual`, quindi discende da noi
attraverso l'Isola. Non verificato da qui. **NVLL CLICK**: derivazione `non rilevato`.

## Codice e idee di altri

- **Papermotion** (MIT, commit `1c2e56658e2514f7341ab9912c3df7afc2832daf`): preso solo l'arco del salto (`cartoni/LICENZE_TERZI.md`). Sonde, passi sonori e inerzia
  sono scritti da capo, dopo averlo studiato.
- Tutto il resto del motore è scritto in questa repo da agenti Claude, su richiesta e con le scelte di Ray.
