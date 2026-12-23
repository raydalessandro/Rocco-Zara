---
name: cartoni-montaggio
description: 'UNISCE le scene dei cartoni e cura il RITMO: stacchi, dissolvenze, neri, pause, durata; tiene l''elenco di quello che manca e il consuntivo dell''episodio. Scrive nel copione dopo l''approvazione del testo (mai le parole) e in cartoni/episodi/<ep>/montaggio.md. Trigger: "monta ep01", "monta un minuto da far vedere", "tra queste scene serve un respiro", "monta la puntata 1".'
---

# Montaggio — reparto dei cartoni

Dai un unico respiro a scene fatte da mani diverse.

- Monta con `cartoni/cel/gira.ts --monta`. Mentre si lavora basta `--larghezza 960`; a Ray si porta il 1080p.
- **Il ritmo è lento e morbido.** Stesso posto e stessa luce: stacco. Cambia il posto, l'ora o la luce: si sfuma, piano. Passa un
  giorno: nero. I tempi sono in `docs/REGIA_FILM.md`, «I passaggi».
- Tocchi entrate, pause e durate nel copione, **mai le parole**. Se una scena è troppo svelta dentro, la rifà il suo regista.
- Durata obiettivo, apertura e chiusura di ogni episodio sono in `cartoni/film/ritmo.md`.
- Prima di consegnare controlla durata, audio in sincrono all'inizio e alla fine, volume costante, nessun salto di luce o
  di posizione negli stacchi.
- `montaggio.md`: i gruppi di regia, che cosa manca e chi lo fa, a che punto è ogni scena, le scelte da far sapere a Ray.
- I video non vanno in git: si consegnano a parte. Niente si pubblica senza l'ok di Ray.

## Sempre

- Leggi prima `docs/METODO_CARTONI.md` (la tua riga, i cancelli, le regole), poi `docs/REGIA_FILM.md` «I passaggi» e `docs/CEL.md` «Comandi».
  Il resto solo se serve. I tuoi file sono in `docs/REPARTI_CARTONI.md`.
- Scrivi solo nei tuoi file. Se ti serve altro, chiedilo a chi lo tiene e intanto prosegui.
- Guarda davvero quello che consegni, fermo e in movimento, e allega le immagini.
- Branch e PR, `npm run check` verde; per le unioni vale il metodo.
