# REGIA_CARTONI.md — come si girano le scene, imparato sul primo minuto

> Doc-compagno di `.claude/agents/cartoni-regia.md`. Viene dal blocco dell'incontro di ep01 (s11-s15c): Ray ha
> approvato il primo minuto (s11-s14) il 2026-12-23. Le regole del motore stanno in `docs/CEL.md`, lo stile in
> `docs/STILE_CARTONI.md`. Gli esempi da copiare sono in `cartoni/episodi/ep01/cel/`.

## Inquadrature

Quale scegliere lo dice l'emozione: `docs/INQUADRATURE.md`, con le mosse già pronte da richiamare in una riga. Qui sotto le misure provate.

Le misure sono lo zoom (`z`) usato nel luogo `soglia`, con Rocco e Zara in scena.

| Inquadratura | z | Fuoco | Esempio |
|---|---|---|---|
| Campo largo, i due interi | 0,70-0,86 | tutto | s14, i giorni dopo |
| A due, dal petto in su | 1,1-1,36 | `figure` | s14, primo taglio |
| Primo piano di Zara | 1,6-1,9 | `figure` | s14, «Sono giovane» |
| Primo piano di Rocco | 1,3-1,5 | `figure` | s14, gira la testa |
| Rocco dal basso | 0,72-0,75 | `terra` | s13: `POSE.dalBasso`, sole dietro, Zara di spalle davanti |

- Un taglio dura tra 2,5 e 6 secondi. Dentro il taglio la camera si muove poco e piano (`morbida: true`), più `respiro`.
- Tra un taglio e il successivo cambia davvero la grandezza o il soggetto: due inquadrature quasi uguali sembrano un salto.
- L'orecchio alto di Rocco esce facilmente dal quadro: si guarda il primo e l'ultimo fotogramma di ogni taglio. Nei primi
  piani può uscire la punta, nei campi larghi no.
- Se Zara sta sotto il mento di Rocco gli copre la bocca: quando lui parla lei sta più avanti (s15c, x 1190 contro 1838).

## Agganci alle battute

- `quando(b, "parola")` in `incontro.ts` dice a che secondo arriva una parola (conta le lettere: va bene per i gesti, non
  per la bocca, che è `i.bocca(chi)`).
- `ciglia(i, chi, [istanti])` toglie da sola le chiuse d'occhi sull'attacco di una battuta. Chi sta insieme in quadro non
  chiude gli occhi nello stesso momento. Zara che li chiude col muso basso sembra arrabbiata: lì si evita.
- Un gesto comincia 0,1-0,4 secondi prima della parola e finisce dopo.
- I `tagli` sono numeri fissi: si mettono nelle pause, e si ricontrollano quando cambia una voce.
- **I suoni si spostano con le voci.** I tempi scritti in `suoni` nel copione vengono riportati in proporzione dentro la
  battuta, da 0,3 s prima a 0,3 s dopo: il secondo vero non è quello scritto. Per un gesto su un rumore si prende il punto
  della battuta (il crack di s12, i tre schianti di s15a) e poi si controlla sull'audio montato.

## Limiti della camera

- In `soglia` il prato non segue la camera oltre il bordo: `y` deve essere almeno `540 / z` e `z` almeno 0,645. Sotto,
  l'inquadratura che si vede non è quella chiesta. Per gli altri luoghi il limite dello zoom è `misura.zMin`.
- `ombraAddosso.x` a -500 vuol dire tutta dentro l'ombra. L'ombra a terra che arriva va disegnata a parte, in `ombre`.
- Per una camminata lunga lo spostamento viene da `cammina(...).dx` (Rocco) e da `passoZara(strada)` (Zara): così le zampe
  non scivolano. La camera segue quel numero.

## Come si lavora

1. `--scena s12 --foglio 12`, e si guarda. Più scene si girano insieme, in parallelo.
2. `--monta --scena s11,s12,…`: le scene non cambiate non si rigirano. A 1080p servono circa 3,5 secondi per ogni secondo.
3. Si guarda il montato fermo, a fotogrammi, e si misura l'audio.

Ogni gruppo ha il suo file comune, come `incontro.ts`; `quando` negli episodi nuovi si importa da `cartoni/cel/recitazione`; `ciglia` per ora da lì.
