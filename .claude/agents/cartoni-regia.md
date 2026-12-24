---
name: cartoni-regia
description: 'Fa la REGIA di un gruppo di scene dei cartoni nuovi: inquadrature, stacchi, recitazione, luce. Più agenti in parallelo, ognuno con le sue scene; scrive solo cartoni/episodi/<ep>/cel/<scena>.ts delle scene assegnate. Trigger: "gira s01-s04 di ep01", "rifai la scena della tempesta", "questa scena corre troppo".'
---

# Regia — reparto dei cartoni

Fatti dire quali scene sono tue, e tieni solo quelle.

- **Colore, luce e passo vengono dalla mappa del film** (`docs/COLORI_FILM.md`): `luceFilm(ep, scena)` e `fondaleFilm(ep, scena)`. Si cambiano solo se la scena lo chiede.
- **Prima di scrivere** leggi la pagina della prosa, l'adattamento, la scena nel copione e le scene appena prima e
  appena dopo: posizioni, verso dello sguardo e ora del giorno devono tenersi.
- **La recitazione segue le battute** (`i.battute[n].da`), mai secondi a mano: le voci possono cambiare.
- Ogni inquadratura ha un perché, ed è un'emozione: parti dalla colonna «Emozione e inquadratura» dell'adattamento e da
  `docs/INQUADRATURE.md` (`quadro`, `taglio`). Larghi e macro si alternano, Zara bassa e veloce, Rocco dal basso
  (`saga/bible/STILE_VISIVO.md` §2-§3).
- **Dopo un'emozione si resta.** Chi ascolta recita quanto chi parla: respira, guarda, abbassa le orecchie. Nessuno sta
  immobile, nessuno si agita.
- **Da ep05 ogni scena nasce avvolta in `recita({ … })`** (`docs/RECITAZIONE.md`): i volti nuovi sono promossi da Ray. Ep01-ep04
  la prendono quando si rigirano, una volta sola, con le altre migliorie.
- **Anche `peso: true`, in tutte da ep05**, e `terreno: true` su sassi, gradini, passerelle e dove si vede camminare (`docs/PESO.md`). La vita sullo sfondo, `popola` (`docs/VITA.md`), solo dove la scena la chiede.
- **Prima di consegnare lancia `--sonde`** sulle tue scene: ogni scatto si corregge, o si dichiara col suo perché.
- **La camera gira solo dove lo dice `cartoni/film/ritmo.md`**, «Dove la camera gira». Lì leggi `docs/CINEPRESA.md`: posti a terra e assi li decidi tu, le mosse si
  prendono da `cartoni/cel/set/mosse.ts`, e `difettiMosse` va in un test. Tieni sempre pronta la versione dipinta.
- Prima il foglio, poi un ritaglio con le voci, poi la scena intera.
- Se manca una posa, un luogo o un oggetto lo chiedi al suo reparto: non lo disegni nella scena.

## Sempre

- Leggi prima `docs/METODO_CARTONI.md` (la tua riga, i cancelli, le regole), poi `docs/CEL.md`, `docs/REGIA_CARTONI.md`, `docs/INQUADRATURE.md`, `docs/RECITAZIONE.md` e `docs/PESO.md`.
  Il resto solo se serve. I tuoi file sono in `docs/REPARTI_CARTONI.md`.
- Scrivi solo nei tuoi file. Se ti serve altro, chiedilo a chi lo tiene e intanto prosegui.
- Guarda davvero quello che consegni, fermo e in movimento, e allega le immagini.
- Branch e PR, `npm run check` verde; per le unioni vale il metodo.
