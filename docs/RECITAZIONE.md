# RECITAZIONE — i volti che parlano e quelli che ascoltano

> Doc-compagno di `.claude/agents/cartoni-recitazione.md`. Chiesta da Ray il 23/12/2026: «microespressioni più articolate
> durante le interazioni». Il codice è in `cartoni/cel/recitazione/`; il motore in `docs/CEL.md`.

## In una scena

```ts
import { recita } from "../../../cel/recitazione";

export const regia: Regia = recita(
  { luogo: "soglia", tagli: […], attori: … },          // la regia di sempre
  { gesti: [{ chi: "zara", gesto: "dubbio", su: "Sei piccola", dopo: 1.3 }] },   // facoltativo
);
```

Senza `gesti` funziona già. Tocca solo il volto, l'inclinazione della testa e il respiro: posizioni, corpo, camera, tagli
e la bocca che segue la voce restano com'erano.

## Che cosa fa da sola

| Strato | Che cosa si vede |
|---|---|
| Il ritardo | gli occhi arrivano prima della testa, le orecchie dopo; quando la testa si volta le palpebre calano un poco |
| Chi parla | prende fiato prima, un piccolo cenno sulle parole piene, e alla fine resta ad aspettare la risposta |
| Chi ascolta | tende le orecchie, poi alza gli occhi; capisce tre decimi **dopo** che l'altro ha finito |
| La vita | lo sguardo che si sposta e si ferma, le ciglia, un fremito del naso, il sorriso che arriva agli occhi |

Le ciglia battono solo dove la regia non le ha già chiuse, mai mentre si parla, mai tutti insieme, mai col muso basso
(sembra rabbia). La narratrice non la sente nessuno. Chi dorme o ha gli occhi chiusi li tiene chiusi.

## I gesti

Si agganciano a una **parola** delle battute (`su`), non a un secondo; `dopo` sposta (negativo = prima), `dura` e `forza` si
cambiano di rado. Anche una parola della narratrice va bene. Se la parola non c'è, la scena non parte e lo dice.

`dubbio` · `esita` · `capisce` · `imbarazzo` · `tenerezza` · `sollievo` · `fierezza` · `annusa` · `allerta` · `malinconia`

Che cosa vuol dire ognuno è scritto accanto, in `gesti.ts`. Uno ogni tre o quattro secondi per personaggio basta: due gesti
insieme si sommano e si confondono. Una reazione comincia 0,3-0,6 secondi dopo la parola.

`vita: 0.5` abbassa tutto quello che viene da solo; `vita: { rocco: 0.3 }` solo per uno (chi trattiene il fiato, chi è stanco).

## Per chi disegna un pupazzo

Tre campi facoltativi di `PosaBase`: `ciglio: [sinistra, destra]` (a schermo, come `orecchie`), `strizza`, `naso`. Chi non li
disegna recita lo stesso con occhi, orecchie, testa e respiro. Un sopracciglio che scende porta con sé la sua palpebra.

**Occhi socchiusi tenuti.** Una palpebra dritta a metà occhio sembra cattiva (critica del primo film, V1). Perciò `palpebra`, in
`motore/inchiostro.ts`, a metà strada resta ad arco e scende dalla parte di fuori; con `rabbia` torna dritta. `recita` alza poco la
palpebra di sotto quando quella di sopra è già scesa. Per la tenerezza `chiuso` fino a 0,45 circa; oltre pare sonno o fatica.

Un limite di Rocco: quasi di fronte, con la testa girata di poco, il sopracciglio lontano alzato del tutto (`ciglio` 1) esce
dal bordo della testa e se ne vede solo un pezzetto. Per quello lontano meglio restare sotto 0,5 circa (stima: provato solo
a 1); con un gesto si abbassa `forza`, soprattutto `allerta` e `capisce`, che lo alzano di più.
