# I REPARTI DEI CARTONI — chi fa che cosa, per tutta la saga

> Doc-compagno degli agenti `cartoni-*`. Confermati da Ray il 23/12/2026 (la musica l'ha chiesta lui
> lo stesso giorno, e così la regia del film intero, le inquadrature, la recitazione, il peso e la vita dei luoghi): quattordici reparti fissi, gli stessi da un episodio all'altro, ognuno coi **suoi** file. Il motore si usa come dice `docs/CEL.md`;
> lo stile è `docs/STILE_CARTONI.md`; la serie, il copione e le voci sono in `docs/ANIMATORE.md`.

## I quattordici reparti

**Costruiscono una volta per tutte** (quello che fanno serve a tutti gli episodi dopo):

| Reparto | Agente | Scrive solo in |
|---|---|---|
| 1. Motore | `cartoni-motore` | `cartoni/cel/motore/` (tranne i due file del peso), `cartoni/cel/prove/`, `cartoni/cel/gira.ts`, `cartoni/motore/`, `cartoni/player/`, `cartoni/render/{gira.mjs,monta.ts,nuovo.ts}`, `docs/{CEL,REPARTI_CARTONI,STILE_CARTONI,QUADERNO_CARTONI}.md` |
| 12. Peso | `cartoni-peso` | `cartoni/cel/motore/{peso,pianta,terreno}.ts`, `cartoni/cel/prove/{peso,terreno}.ts`, `docs/PESO.md` (come le figure stanno per terra) |
| 2. Personaggi | `cartoni-rocco` | `cartoni/cel/cast/rocco/` |
| | `cartoni-zara` | `cartoni/cel/cast/zara/` |
| | `cartoni-cast` | `cartoni/cel/cast/<ogni altro>/`, animali compresi |
| 3. Luoghi | `cartoni-luoghi` | `cartoni/cel/luoghi/`, `cartoni/cel/inserti/` tranne `vita_*.ts` (paesaggi, meteo, oggetti, macro) |
| 14. Vita | `cartoni-vita` | `cartoni/cel/vita/`, `cartoni/cel/inserti/vita_*.ts`, `docs/VITA.md` (chi abita i luoghi, dietro la scena) |
| 4. Voci e suono | `cartoni-voci` | `cartoni/voce/`, `cartoni/audio/` (tranne i tre file della musica), `cartoni/cast/voci.ts`, `cartoni/render/{narra.ts,suona.ts,ascolta.py,leggi_voce.py}`, e di ogni episodio `voce/` |
| 13. Recitazione | `cartoni-recitazione` | `cartoni/cel/recitazione/`, `docs/RECITAZIONE.md` (sguardi, palpebre, orecchie, respiro, reazioni: di tutti, senza conoscere nessuno) |
| 5. Musica | `cartoni-musica` | `cartoni/brani/`, `cartoni/audio/{temi.ts,brani.ts,partitura.ts}`, e di ogni episodio `partitura.ts` |

**Tiene insieme tutto il film:**

| Reparto | Agente | Scrive solo in |
|---|---|---|
| 10. Regia di film | `cartoni-film` | `cartoni/film/`, `docs/REGIA_FILM.md`, `docs/COLORI_FILM.md` (durate obiettivo, ritmo, colori e luce di ogni blocco, passaggi tra episodi: note, mai testi né scene) |

**Girano ogni episodio:**

| Reparto | Agente | Scrive solo in |
|---|---|---|
| 6. Adattamento | `cartoni-adattamento` | `cartoni/episodi/<ep>/adattamento.md`; `copione.ts` **finché Ray non approva il testo** |
| 11. Inquadrature | `cartoni-inquadrature` | `cartoni/cel/inquadrature/`, `docs/INQUADRATURE.md`, e la sola colonna «Emozione e inquadratura» di `adattamento.md` |
| 7. Regia (più agenti insieme) | `cartoni-regia` | `cartoni/episodi/<ep>/cel/<scena>.ts` delle **sole scene assegnate** |
| 8. Critico | `cartoni-critico` | `cartoni/episodi/<ep>/critica.md` |
| 9. Montaggio | `cartoni-montaggio` | `cartoni/episodi/<ep>/copione.ts` **dopo l'approvazione del testo** (entrate, pause, durate: mai le parole); `cartoni/episodi/<ep>/montaggio.md` |

I test `test/cartoni.*` li tiene la corsia **testing**; chi cambia un comportamento propone il suo.
Nessun reparto scrive in `saga/`, `lib/`, `app/`, `web/`. L'agente `animatore` resta il custode della
prima versione (`cartoni/{cast,luoghi,scene}/`, gli episodi già girati): il lavoro nuovo va ai reparti.

## Come nasce un episodio

0. **Regia di film** dà le note: durata, parole, punto alto, apertura e chiusura (`cartoni/film/ritmo.md`).
1. **Adattamento** prepara il testo dalla prosa, con quelle note. → **Ray approva.** Poi **Inquadrature** segna, scena per scena, emozione e inquadratura.
2. **Voci e suono** registra le battute: da qui i tempi sono veri. Una voce nuova la conferma Ray, ascoltandola.
3. **Elenco del nuovo**: chi avvia l'episodio scrive in `montaggio.md` i personaggi, i luoghi e gli oggetti che
   mancano, e chi li fa; e divide le scene in gruppi, uno per regista.
4. **Personaggi e Luoghi** costruiscono quello che manca, in parallelo. → **Ray guarda i fogli in movimento**
   dei personaggi nuovi.
5. **Regia**: più agenti in parallelo, ognuno le sue scene. Prima di tutte, un minuto di fila. → **Ray guarda il
   minuto montato** (a ogni episodio finché il metodo è nuovo, poi quando lo chiede).
6. **Montaggio** cuce; **Musica** scrive la partitura sulle scene coi tempi veri; **Critico** guarda e
   scrive; ognuno corregge i suoi file; si rimonta. Due giri di solito
   bastano: quello che resta aperto dopo tre si porta a Ray.
7. → **Ray guarda e ascolta l'episodio intero.** La durata vera va in `cartoni/film/ritmo.md`.

Ep01 collauda anche la squadra. Da ep02 si aggiunge solo quello che manca. Dopo ep04 si possono portare
avanti più episodi insieme: i reparti che costruiscono sono comuni, le squadre di regia no.

## Le regole tra reparti

- **Un file, un padrone.** Se ti serve una modifica nel file di un altro, la chiedi e intanto prosegui con quello che c'è.
- **Un gruppo di regia = scene di fila nello stesso luogo.** Quello che le scene del gruppo hanno in comune sta in un
  file del gruppo in `cel/` (es. `incontro.ts`), che scrive solo quel regista.
- **Il catalogo cresce, non si copia**: un pupazzo, un luogo o un oggetto non si rifà mai dentro un episodio.
- **Un ritocco non rompe il già girato.** Chi cambia un pupazzo, un luogo o il motore rigira il foglio di una scena
  che lo usa e guarda prima e dopo.
- **Si consegna con le immagini**: foglio e ritaglio in movimento, e in due righe che cosa guardare.
- Feature branch, PR verso `main`, `npm run check` verde; il merge è di Ray.

## La griglia del critico

Scena per scena, col secondo esatto: 1. si capisce la storia a occhi soli? 2. il personaggio è il suo, come da
scheda, e sta sulle zampe? 3. arti, collo e testa sono attaccati, niente trema o salta? 4. gli occhi guardano chi
devono? 5. la bocca va con la voce? 6. la luce è quella dell'ora, e uguale tra scene vicine? 7. posizioni e versi si
tengono da uno stacco all'altro? 8. c'è il tempo di sentire l'emozione? 9. parole, suoni e immagini non si ripetono
né si coprono? 10. c'è qualcosa che lo stile vieta?

Ogni nota ha: scena e secondo, che cosa si vede, gravità (**blocca**, **da correggere**, **rifinitura**), reparto.

A episodio finito chi lo ha montato dà a `cartoni-motore` la sua riga per `docs/QUADERNO_CARTONI.md`: scene, durata, che cosa si è
riusato e che cosa inventato, tempi.

## Debiti aperti

- **Zara**: il corpo e l'attacco degli arti (chiesto da Ray); col pelo gonfio la testa si stacca dal collo. → `cartoni-zara`
- **Rocco e Zara**: colori e segni da riportare sulle schede. → `cartoni-rocco`, `cartoni-zara`
- **`ciglia`** sta in `ep01/cel/incontro.ts` ma serve a tutte le regie: da portare nel motore (`quando` adesso è in `cartoni/cel/recitazione/`). → `cartoni-motore`
- **Recitazione**: `ciglio`, `strizza` e `naso` li disegnano solo Rocco e Zara; agli altri che parlano da vicino vanno aggiunti. → `cartoni-cast`
- **Rane**: nel canneto di s15b si sentono soltanto, manca il pupazzo. → `cartoni-cast`
- **Brani sotto più scene**: oggi un brano sta in una sola inquadratura. Va permesso a una `Sezione` della partitura (da/a
  inquadratura) di suonare un taglio di un brano. Il motore non cambia: le sezioni seguono già i tempi veri; in
  `cartoni/render/suona.ts` si aggiunge solo la lettura di quei posti. → `cartoni-musica`, d'accordo con `cartoni-voci`
- **Passaggi del film**: `monta.ts --film` unisce gli episodi sul nero, come sono. Le dissolvenze tra episodi e i suoni che
  cominciano sul nero (`cartoni/film/ritmo.md`, «I passaggi») vanno ancora fatti. → `cartoni-motore`
- **Titoli solo dell'episodio**: segnati in ep01; in ep02-ep04 li segna chi li gira (`solo`, `docs/CEL.md`). → `cartoni-montaggio`
