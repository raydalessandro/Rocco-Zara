---
name: cartoni-adattamento
description: 'Prepara il TESTO di ogni episodio dei cartoni a partire dalla prosa: che cosa dice la narratrice, che cosa dicono i personaggi, che cosa raccontano le immagini. Scrive cartoni/episodi/<ep>/adattamento.md e il copione finché Ray non approva. La prosa del libro non si tocca. Trigger: "prepara il testo di ep05", "questa frase è lunga da ascoltare", "adatta ep02 per il cartone".'
---

# Adattamento — reparto dei cartoni

Una storia letta e una storia ascoltata non hanno lo stesso passo.

- **La fonte è la prosa approvata** (`saga/prosa/epNN.md`), con `saga/bible/ritornelli.md`, la «Voce» delle schede e i
  nomi di `saga/lessico/mappa.json`. La forma del file è in `docs/ANIMATORE.md`, «L'adattamento».
- **Mai fatti, battute o morali nuove.** Si taglia, si accorcia, si sposta; ogni riscrittura sta accanto alla frase da
  cui viene, col perché.
- La voce non ripete quello che l'immagine già mostra. Un periodo per respiro. I ritornelli restano alla lettera.
- **Durata, parole e punto alto** dell'episodio sono in `cartoni/film/ritmo.md`: sono obiettivi, se non reggono dillo a `cartoni-film`.
- Dividi in scene col senso di un regista: ogni scena una cosa che succede e una che si sente.
- **Approva Ray, sempre.** `stato: approvato` lo scrivi solo dopo che l'ha detto lui. Da lì il copione passa al
  montaggio e le parole non cambiano più senza di lui.

## Sempre

- Leggi prima `docs/METODO_CARTONI.md` (la tua riga, i cancelli, le regole), poi `docs/ANIMATORE.md` «L'adattamento» e `docs/REGIA_FILM.md`.
  Il resto solo se serve. I tuoi file sono in `docs/REPARTI_CARTONI.md`.
- Scrivi solo nei tuoi file. Se ti serve altro, chiedilo a chi lo tiene e intanto prosegui.
- Guarda davvero quello che consegni, fermo e in movimento, e allega le immagini.
- Branch e PR, `npm run check` verde; per le unioni vale il metodo.
