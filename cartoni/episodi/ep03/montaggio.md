# ep03 — il montaggio

Testo approvato: `adattamento.md`. Qui: come si passa da una scena all'altra, che cosa manca, a che punto siamo.
Obiettivo di durata: 7 minuti (`cartoni/film/ritmo.md`).

Quattro scene cambiano luogo a metà e un luogo solo può stare in una regia: sono divise in due, una battuta per parte
(s01a-s01b, s11a-s11b, s15a-s15b, s23a-s23b). Le parole non cambiano.

## I passaggi

La regola è in `docs/REGIA_FILM.md`. La prima parola viene almeno 0,3 s dopo la fine dello sfumato o del nero.

| Scena | Entra con | Perché |
|---|---|---|
| s01b, s03, s04, s05, s06, s16 | dissolvenza 1,5 s | posto vicino, stessa luce |
| s07, s11a, s17, s24, s26, s28 | dissolvenza 2 s | cambia l'ora o il posto |
| s23b | dissolvenza 2 s | dalle Coppelle ai Massi: la stessa notte, la stessa zampa |
| s13, s15a | nero 2,6 s | passa una notte; passa un giorno |
| s15b | dissolvenza 1,5 s | dalla tana al sentiero |
| le altre | stacco | stesso posto, stessa luce |

## Le pause che non si toccano

s05 dopo il «tec»; s08 intera; s12, dopo che Rocco si è seduto; s19, dopo la frase che cade; s20, prima e dopo «Tu almeno
vai da qualche parte»; s23a, la zampa che si posa; s27, quattro secondi dopo la domanda.

Quello che le scene hanno in comune sta in `cel/comune.ts`.

## Consuntivo

Montato il 23/12/2026: 32 scene, 7′11″ (sette secondi sono la coda, che nel film non c'è). −18 LUFS. Render: circa 28 minuti in 1080p
(4 processori, un processo per scena), più 6 di montaggio.

I rumori sono scritti in `suoni` di ogni scena e cadono sui gesti della regia: il «tec» di s05 col telo che si muove, l'asse di s06 con
la zampa che scivola, i sassi di s07 a ogni atterraggio, i colpetti di s16 col telo. Cervara sui Massi (s08), e Zara di notte
quando ha imparato (s23b), non suonano: è voluto. Se cambia un gesto, si sposta il suono.

### Rigirato una volta, il 23/12/2026, con le migliorie approvate

Volti (`recita`), `peso`, coda con inerzia e luce dalla mappa del film in tutte le scene; durate, voci e tagli sono gli stessi di prima.
I balzi sono in `cel/comune.ts`: `balza` di sasso in sasso senza fretta (s02, s04, s08, s23b), `galoppa` per la corsa di s07, che tiene
lo stesso passo di 0,43 s: i rumori dei sassi cadono dov'erano. Su molo e massi la luce passa da `soloSotto`: l'ombra portata
lunga cadeva nell'aria sopra l'acqua.

Dopo quel giro, per la rigenerazione finale (nel codice, non ancora nel video): `terreno: true` in tutte le scene con figure, e la sonda
non segna più zampe che scivolano se non il freno voluto di s07; s03, Rocco più indietro, perché il corno copriva il muso della lince.
