# INQUADRATURE.md — da un'emozione a un'inquadratura

> Doc-compagno di `.claude/agents/cartoni-inquadrature.md`. Chiesta da Ray il 23/12/2026: «Una grammatica delle inquadrature ancora
> più legata alle emozioni dei protagonisti.» I numeri stanno in `cartoni/cel/inquadrature/index.ts`: quella è la fonte, qui c'è il perché.
> Durata del film, passaggi e dissolvenze sono di `docs/REGIA_FILM.md`; limiti della camera e agganci alle voci di `docs/REGIA_CARTONI.md`.

## L'idea

Un bambino legge lo spazio prima dei musi: chi è grande, chi è piccolo, chi è vicino, dove non c'è nessuno. Quindi per ogni taglio
si decide una cosa sola: **che cosa prova chi, adesso**. Da lì vengono distanza, altezza, posto, vuoto e movimento.

1. **Un taglio, un'emozione.** Se cambia dentro il taglio, cambia lo spazio (si avvicina, entra qualcuno), non la camera di scatto.
2. **Il vuoto parla.** Davanti al muso è attesa o desiderio; dietro la nuca è vergogna; in mezzo a due è distanza; sopra è solitudine.
3. **La camera ferma è la regola.** Si muove solo per avvicinarsi a chi si apre o allontanarsi da chi resta solo. Sempre piano.
4. **Prima il corpo, poi il muso.** Il primo piano si guadagna: uno o due per scena, sul momento che conta.
5. **La stessa inquadratura torna** quando la situazione torna, e si vede che cosa è cambiato (ep05 s15 e s16, ep07 s13 e s16, ep08 s03 e s25).

## Le diciassette emozioni

*Testa*: quanto è alta nel quadro. *In due*: quanto quadro c'è tra le teste. *Durata*: di solito, in secondi; se la voce chiede di più, vince la voce.

| Emozione | Testa | Posto nel quadro | Il vuoto | Camera | Durata |
|---|---|---|---|---|---|
| `solitudine` | 12% | basso, di lato | davanti e sopra, tanto | ferma | 5-7 |
| `meraviglia` | 13% | basso, spesso di spalle | il luogo prende tutto | si allontana piano | 5-7 |
| `diffidenza` | fino a 36% | in due, ognuno dalla sua parte | in mezzo, metà quadro | ferma | 3,5-5 |
| `tenerezza` | 42% | occhi a metà | poco, davanti al muso | si avvicina appena | 4-6 |
| `vergogna` | 40% | di lato, il muso verso il bordo vicino | dietro la nuca, dalla parte di chi guarda | si allontana appena | 4-6 |
| `orgoglio` | 42% | al centro, la testa in alto | il cielo dietro | si avvicina appena | 2,5-4 |
| `paura` | 17% | in basso | pesa da sopra | ferma | 2,5-3,5 |
| `riparo` | fino a 36% | il grande chiude un lato, il piccolo è dentro | nessuno tra i due | si avvicina, poi ferma | 5-7 |
| `sforzo` | 50% | quasi al centro; o il punto che tocca | nessuno | ferma | 4-7 |
| `coraggio` | 36% | di fronte, al centro | uguale ai due lati | si avvicina, la più decisa | 4-6 |
| `colpa` | 14% | piccolo al centro, attorno quello che è successo | tutto intorno | ferma: non lo si consola | 5-6 |
| `lite` | 30% | ognuno nel suo taglio, verso il bordo vicino; poi larghi | in mezzo, la cosa più grande | ferma | 4-6 |
| `intesa` | 30% | in due, alla stessa altezza | poco | ferma | 4-6 |
| `buffo` | 16% | di fronte, al centro | attorno, pulito | fermissima, il taglio arriva tardi | 3-5 |
| `minaccia` | 24% | di lato o in alto, a volte coperta a metà | davanti a lei | ferma: non ci si va vicino | 2,5-4 |
| `nostalgia` | 30% | il segno o la zampa, poi il muso | davanti, verso quello che manca | si allontana piano | 5-7 |
| `quiete` | 13% | bassi, nel luogo | largo e leggero | ferma | 5-8 |

`solitudine` e `quiete` si somigliano: la differenza è che nella quiete il vuoto sta attorno a due, o a uno che sta bene; e la luce è calda.
Dopo `paura` o `minaccia` si torna sempre su chi protegge (regola 4 di `docs/REGIA_FILM.md`).

## L'arco del primo film

**Rocco: dal bordo al centro.** Tutto passa dal corno.

| Fin qui | Come sta nel quadro |
|---|---|
| ep01-ep04 | Grande agli occhi degli altri, dal basso. Quando la testa si gira va di lato, verso il bordo vicino. |
| ep05 | s11: il bordo gli copre quasi il corno. s21: non si gira, il corno resta dentro il quadro. È la prima volta. |
| ep07 | s04 e s13: si gira. s16: stessa inquadratura, e guarda. s29: di fronte, al centro, in piena luce. |
| ep09-ep10 | Torna piccolo: casa sua è più grande di lui. Poi il corno è una chiave, vicinissimo (ep10 s15). |
| ep12 | Sempre al centro. Il corno intero in primo piano è s14: **è l'inquadratura a cui arriva tutto il film.** |

Quindi **prima di ep07 s29 Rocco non sta mai di fronte, al centro, col corno in piena luce**: se succede prima, quel momento si spreca.

**Zara: dal movimento allo stare.** All'inizio corre e la camera la insegue, sola, con lo spazio davanti. Quando pensa a Toraki accanto a lei
resta **un posto vuoto**, sempre dalla parte dove guarda: Rocco non ci si siede mai sopra. In ep08 esce dal quadro tre volte e l'ultima si ferma. In ep12
s03 è la camera che resta con lei mentre va lui; in s19 è lei che chiude il lato scoperto.

**Loro due: la distanza.** Zara a sinistra e Rocco a destra, quando si può: chi guarda la misura a colpo d'occhio.

| | Tra i due |
|---|---|
| ep01, l'incontro | largo; si accorcia di giorno in giorno, a camera ferma |
| ep05 s16 | lei si siede nel vuoto che lui ha lasciato |
| ep08 s15-s17 | il più largo di tutti; si chiude con uno sguardo in s23 |
| ep12 s03 | lui va via da solo, e lei lo lascia andare |
| ep12 s22 | nessuna distanza: un disegno solo |

## Come si usa

```ts
import { quadro, taglio } from "../../../cel/inquadrature";
import { testaDi } from "../../../cel/inquadrature/teste";

const Z = testaDi("zara", 1080, 1190);          // dove poggiano: la testa la sa lui
const R = testaDi("rocco", 1838, 1190);
const Q = [quadro("diffidenza", [Z, R]), quadro("vergogna", [R], { verso: 1 })];

tagli: [taglio(Q[0], 4.7), taglio(Q[1], 99)],
camera: (i) => respiro(perTaglio(i, Q), i.mondo),
```

- `verso` è da che parte guarda chi è da solo in quadro: 1 destra, -1 sinistra. Nella vergogna è il bordo vicino.
- Ogni numero si cambia per una volta: `quadro("quiete", [Z, R], { testa: 0.33 })`. Se lo si cambia sempre, si cambia la grammatica.
- Chi non è in `teste.ts` si scrive a mano: `{ x, y, h }`, il centro della testa e quanto è alta, senza orecchie né corna.
- `misura: luogo.misura` tiene la camera dentro la tela del luogo.
- È un punto di partenza: si guarda il foglio e si ritocca. Una testa che si abbassa molto vuole la sua `dy`.
- Quello che non è una testa (una nocca, un nodo) è un cerchio: `{ x, y, h }` attorno alla cosa, con `sforzo` o `nostalgia`.

Nei testi di ep05-ep12 (`adattamento.md`, tabella «Le inquadrature») l'ultima colonna dice l'emozione e che cosa ne viene. Chi gira parte da lì; se
sul set l'emozione è un'altra, si cambia la colonna e non solo la scena. Ep01-ep04 la prendono nella rigenerazione (Ray, 23/12/2026).

## Provata su

Ep01 s14, 23/12/2026: le stesse voci e gli stessi tempi con la regia di prima e con questa. Quello che ha funzionato: Zara piccola nel campo largo
e subito dopo grande su «Sono giovane»; il vuoto dietro a Rocco che si gira, e lei che nel taglio dopo è lì; due giorni con la stessa inquadratura
ferma. Quello che si perde: il primo piano di Zara che dice il suo nome.
