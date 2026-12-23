# COLORI_FILM.md — i colori e i tempi lungo tutto il film

> Chiesta da Ray il 23/12/2026: «in modo che non risulti poi in un film lungo troppo piatto […] Se giochiamo anche con palette e tempi
> […] si riesce a dare maggior respiro, più che altro questo pensando al film lungo.» La mappa, blocco per blocco, è in
> `cartoni/film/colori.ts`: quella è la fonte, qui c'è come si legge. Durate e passaggi sono in `docs/REGIA_FILM.md`.

## Le due tecniche

- **60-30-10.** In ogni quadro un colore domina (circa il 60%), uno lo accompagna (30%), uno piccolo chiama l'occhio (10%). Viene
  dall'arredamento e dalla grafica, e chi fa film la usa come guida: non è una misura da contare, è una domanda. *Dove cade l'occhio?*
- **Il copione dei colori** (*color script*, lo fanno Pixar e gli altri grandi studi). Prima di girare si mette in fila tutto il film
  come una striscia di macchie di colore, e si guarda se segue la storia: dove si spegne, dove si accende, che cosa torna.

La prima vale dentro un quadro, la seconda lungo l'ora e mezza. Contro la noia conta soprattutto la seconda.

## Le regole

1. **Due blocchi di fila non si somigliano.** Cambia almeno una cosa tra colore, chiarezza e passo; ai punti alti cambiano tutte e tre.
2. **Dentro un blocco la luce cammina.** Dove c'è `verso`, il sole si sposta piano fino alla scena dopo: non si nota, ma si sente.
3. **Zara è l'accento.** Il suo arancio è il 10% di quasi tutto il film: nei quadri freddi si vede subito. Dove l'accento è un'altra cosa
   (la scaglia verde, il fuoco, il corno), Zara sta in ombra, di lato o fuori quadro.
4. **Un colore si guadagna.** Prima di un momento caldo il quadro si spegne: il silenzio di ep02 prima dei nodi, ep04 s22 prima del
   primo nodo, il bufalo di ep09 prima dell'alba.
5. **Il passo respira col colore.** Metà del film è `largo`, un terzo `piano`, un quinto `stretto`. Mai due blocchi `stretto` di fila
   senza uno sguardo fermo in mezzo; dopo il punto alto viene sempre un `largo`.
6. **Mai buio che nasconde i musi, mai lampi di colore.** Resta tutto dipinto, dolce, per bambini piccoli.

| Passo | Tagli | Dentro il taglio |
|---|---|---|
| `largo` | 5-8 s | un gesto solo, si guarda il posto |
| `piano` | 4-6 s | si parla, ci si muove |
| `stretto` | 2,5-4 s | le cose succedono; i gesti restano lenti, sono i tagli ad avvicinarsi |

La voce vince sempre sul passo, e l'emozione (`docs/INQUADRATURE.md`) sceglie dove si mette la camera.

## La striscia del primo film

| Ep | Il suo colore | Perché non somiglia al vicino |
|---|---|---|
| 01 | verde e oro, poi blu di tempesta, poi pulito | è la misura di tutto il resto |
| 02 | argento, quasi senza colore; il caldo arriva coi nodi | dopo il tramonto acceso di ep01 |
| 03 | perla e turchese in ordine, poi una notte blu e lunga | più chiaro di ep02, e la notte è serena |
| 04 | verde scuro e acqua, poi grigio, poi oro | la notte qui pesa; quella di ep03 brillava |
| 05 | pietra calda e turchese, ruggine, viola | la prima città; il caldo si spegne quando il molo si siede |
| 06 | il più acceso: giallo, rosso, azzurro | la farsa; un solo momento pallido, il silenzio del mercato |
| 07 | bianco, poi notte e fuoco | dal più colorato al meno colorato, e il contrasto più forte |
| 08 | estate verde, luce dura, miele | dopo il gelo; il litigio è bianco, il nodo è miele |
| 09 | verde nuovo e cielo, polvere, grigio, fuoco | tutto largo, dopo le pietre |
| 10 | cenere e lilla; il caldo solo dove è tiepido | il colore se n'è andato con i segni, e torna alla fine |
| 11 | limone e ombre viola, tagliate dritte | stessa città, luce opposta: qui i contorni feriscono |
| 12 | neve e azzurro, sole basso, grigio, fiume, blu | due colori soli; poi il film si spegne piano |

**Dove sale**: ep04 s13, ep07 s18-s22, ep12 s12-s14. **Dove si lascia andare**: ep01 s20, ep04 s28, ep07 s28, ep12 s18 in poi.

## Come si usa

```ts
import { fondaleFilm, luceFilm } from "../../../film/colori";

fondale: fondaleFilm("ep06", "s08"),
luce: (i) => luceFilm("ep06", "s08", i.t / i.durata),
```

- `bloccoDi("ep06", "s08")` dà palette, accento, contrasto e passo.
- La luce è di tutto il quadro. Il 30 e il 10 si fanno con l'inquadratura: quanto cielo, quanta pietra, chi porta l'accento e quanto è grande.
- **Se la scena chiede altro, vince la scena**: un'ora che cambia, un lampo, un ricordo. Si parte dalla luce della mappa e si mescola
  (`mescolaLuce`); se il blocco intero non torna, si dice a `cartoni-film` e si cambia la mappa.
- Se un taglio va in un altro luogo, la luce resta quella del blocco.
- `satura` toglie colore: solo nei blocchi che si devono spegnere, mai sotto 0,65, se no Zara perde il suo arancio.
- Il foglio con tutti i blocchi dipinti: `npm run cartone:cel -- --prova cartoni/film/prova.ts --foglio 110 --larghezza 480`
  (con `EP=ep06` davanti, un episodio solo).

Per ep05-ep12 vale da subito; per ep01-ep04 nel rigiro finale.
