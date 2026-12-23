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
- Prima il foglio, poi un ritaglio con le voci, poi la scena intera.
- Se manca una posa, un luogo o un oggetto lo chiedi al suo reparto: non lo disegni nella scena.

## Sempre

- Leggi prima `docs/REPARTI_CARTONI.md` (file di ciascuno, passaggi, debiti aperti), `docs/STILE_CARTONI.md`,
  `docs/CEL.md` e `docs/REGIA_CARTONI.md` (inquadrature, agganci alle voci, limiti della camera).
- Scrivi solo nei tuoi file. Se ti serve altro, chiedilo a chi lo tiene e intanto prosegui.
- Guarda davvero quello che consegni, fermo e in movimento, e allega le immagini.
- Branch e PR, `npm run check` verde; il merge è di Ray.
