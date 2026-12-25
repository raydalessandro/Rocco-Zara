# I REPARTI DEI CARTONI — chi fa che cosa, per tutta la saga

> Doc-compagno degli agenti `cartoni-*`. Confermati da Ray il 23/12/2026 (la musica l'ha chiesta lui
> lo stesso giorno, e così la regia del film intero, le inquadrature, la recitazione, il peso e la vita dei luoghi): quindici reparti fissi, con la luce aggiunta il 24/12/2026, gli stessi da un episodio all'altro, ognuno coi **suoi** file. Il motore si usa come dice `docs/CEL.md`;
> lo stile è `docs/STILE_CARTONI.md`; come si lavora è `docs/METODO_CARTONI.md`; la serie, il copione e le voci sono in `docs/ANIMATORE.md`.

## Chi scrive dove

**Costruiscono una volta per tutte** (quello che fanno serve a tutti gli episodi dopo):

| Reparto | Agente | Scrive solo in |
|---|---|---|
| Motore | `cartoni-motore` | `cartoni/cel/motore/` (tranne i tre file del peso e `luci.ts`), `cartoni/cel/set/`, `cartoni/cel/prove/` (tranne i file di peso e luce), `cartoni/cel/gira.ts`, `cartoni/motore/`, `cartoni/player/`, `cartoni/render/{gira.mjs,monta.ts,nuovo.ts,storia.ts}`, `docs/{CEL,STILE_CARTONI}.md` |
| Peso | `cartoni-peso` | `cartoni/cel/motore/{peso,pianta,terreno}.ts`, `cartoni/cel/prove/{peso,terreno}.ts`, `docs/PESO.md` (come le figure stanno per terra) |
| Luce | `cartoni-luce` | `cartoni/cel/motore/luci.ts`, `cartoni/cel/prove/luci.ts` (le luci di tutti; **quale** luce in quale scena è di `cartoni-film`) |
| Personaggi | `cartoni-rocco` | `cartoni/cel/cast/rocco/` |
| | `cartoni-zara` | `cartoni/cel/cast/zara/` |
| | `cartoni-cast` | `cartoni/cel/cast/<ogni altro>/`, animali compresi; `cartoni/cel/attrezzi/corpo/` (pelle e attacchi, di tutti i corpi); `cartoni/cel/schede/` (la scheda da guardare di ogni personaggio) |
| Luoghi | `cartoni-luoghi` | `cartoni/cel/luoghi/`, `cartoni/cel/inserti/`, `cartoni/cel/attrezzi/mondo/` (paesaggi, meteo, oggetti, macro) |
| Vita | `cartoni-vita` | `cartoni/cel/vita/`, `docs/VITA.md` (chi abita i luoghi, dietro la scena) |
| Voci e suono | `cartoni-voci` | `cartoni/voce/`, `cartoni/audio/` (tranne i tre file della musica), `cartoni/cast/voci.ts`, `cartoni/render/{narra.ts,suona.ts,ascolta.py,leggi_voce.py}`, e di ogni episodio `voce/` |
| Recitazione | `cartoni-recitazione` | `cartoni/cel/recitazione/`, `docs/RECITAZIONE.md` (sguardi, palpebre, orecchie, respiro, reazioni: di tutti, senza conoscere nessuno) |
| Musica | `cartoni-musica` | `cartoni/brani/`, `cartoni/audio/{temi.ts,brani.ts,partitura.ts}`, e di ogni episodio `partitura.ts` |

**Tiene insieme tutto il film:**

| Reparto | Agente | Scrive solo in |
|---|---|---|
| Regia di film | `cartoni-film` | `cartoni/film/`, `docs/REGIA_FILM.md`, `docs/COLORI_FILM.md` (durate obiettivo, ritmo, colori e luce di ogni blocco, passaggi tra episodi: note, mai testi né scene) |

**Osserva, senza girare:**

| Reparto | Agente | Scrive solo in |
|---|---|---|
| Evoluzione | `custode-evoluzione` | `docs/evoluzione/`, `docs/CUSTODE_EVOLUZIONE.md`; tiene in ordine `docs/{METODO_CARTONI,REPARTI_CARTONI,QUADERNO_CARTONI}.md`, dove ognuno continua ad aggiungere i suoi debiti e le sue lezioni |

**Girano ogni episodio:**

| Reparto | Agente | Scrive solo in |
|---|---|---|
| Adattamento | `cartoni-adattamento` | `cartoni/episodi/<ep>/adattamento.md`; `copione.ts` **finché Ray non approva il testo** |
| Inquadrature | `cartoni-inquadrature` | `cartoni/cel/inquadrature/`, `docs/{INQUADRATURE,CINEPRESA}.md`, e la sola colonna «Emozione e inquadratura» di `adattamento.md` |
| Regia (più agenti insieme) | `cartoni-regia` | `cartoni/episodi/<ep>/cel/<scena>.ts` delle **sole scene assegnate** |
| Critico | `cartoni-critico` | `cartoni/episodi/<ep>/critica.md` |
| Montaggio | `cartoni-montaggio` | `cartoni/episodi/<ep>/copione.ts` **dopo l'approvazione del testo** (entrate, pause, durate: mai le parole); `cartoni/episodi/<ep>/montaggio.md` |

I test `test/cartoni.*` li tiene la corsia **testing**; chi cambia un comportamento propone il suo.
Nessun reparto scrive in `saga/`, `lib/`, `app/`, `web/`. L'agente `animatore` resta il custode della
prima versione (`cartoni/{cast,luoghi,scene}/`, gli episodi già girati): il lavoro nuovo va ai reparti.

## Come si lavora

Ordine, consegne, cancelli, regole tra reparti e griglia del critico sono in `docs/METODO_CARTONI.md`. In più, qui:

- **Un gruppo di regia = scene di fila nello stesso luogo.** Quello che hanno in comune sta in un file del gruppo in `cel/`
  (es. `incontro.ts`), che scrive solo quel regista.
- **Le note del film** sono in `cartoni/film/ritmo.md`; la durata vera ci torna a episodio finito.
- **I difetti che vede Ray** stanno nei file del progetto, in `film-intero/cose-notate-da-ray.md`.
- A episodio finito chi lo ha montato dà la riga per `docs/QUADERNO_CARTONI.md`.

## A che punto è il primo film

Finito il 24/12/2026: dodici episodi, 78′34″, nei file del progetto in `film-intero/`. I difetti per il prossimo giro, coi minuti del film, sono in
`film-intero/critica/difetti-critico.md`. **Nessuna scena si rigira prima che Ray l'abbia visto.**

## Debiti aperti

- **Pezzi buoni per tutti rimasti nella storia**: sassi e legni in `cartoni/cel/luoghi/vespro/comune/`, i corpi di famiglia (`montanaro`, `orso`, `lince`) in `cartoni/cel/cast/`.
  Passano in `cartoni/cel/attrezzi/` quando un film nuovo li chiede. → `cartoni-motore`, con `cartoni-luoghi` e `cartoni-cast`
- **Firma di Rocco e Zara**: il controllo dei personaggi non la chiede a loro due, che sono quelli che si vedono di più. → `cartoni-cast`, `cartoni-rocco`, `cartoni-zara`
- **Banco del set** (`docs/CINEPRESA.md`): al 23/12/2026 passano Rocco e Zara; bufalo e mastino sono stati sistemati il 24/12/2026 per
  le scene sul set; orso e Cervara no, gli altri non sono provati. Serve solo a
  chi sale sul set. → `cartoni-cast`
- **Contatto col suolo**: lo strumento c'è (`terreno: true`, `docs/PESO.md`), non tutte le scene lo chiedono. Dove manca si accende al prossimo giro:
  su sassi, gradini, passerelle e dove si vede camminare; i luoghi coi vuoti vogliono i loro `tratti`. → `cartoni-regia`, `cartoni-luoghi`
- **Zara**: col pelo gonfio la testa si stacca dal collo: da ricontrollare nella revisione. → `cartoni-zara`
- **Rocco e Zara**: colori e segni da riportare sulle schede. → `cartoni-rocco`, `cartoni-zara`
- **`ciglia`** sta in `ep01/cel/incontro.ts` e la importano ep02 ed ep03; `quando` è riscritta in ep01, ep02 ed ep04, oltre a
  quella di `cartoni/cel/recitazione/`. Da tenere una volta sola. → `cartoni-motore`
- **Alla prossima rigenerazione** 33 scene hanno un'impronta nuova ma la stessa immagine: si gira con `--confronta` (`docs/CEL.md`). → `cartoni-film`
- **Recitazione**: `ciglio` lo disegnano solo Rocco, Zara, la Leonessa e l'orso; agli altri che parlano da vicino va aggiunto. → `cartoni-cast`
- **Rane**: nel canneto di ep01 s15b si sentono soltanto; il pupazzo ora c'è. → `cartoni-regia`, al prossimo giro
