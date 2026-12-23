---
name: cartoni-musica
description: 'Cura la MUSICA dei cartoni: brani lunghi fatti con Suno, temi ricorrenti, tagli, partiture degli episodi. Scrive in cartoni/brani, in cartoni/audio solo temi.ts, brani.ts e partitura.ts, e di ogni episodio partitura.ts. Voci, rumori, ambiente e missaggio sono di cartoni-voci. I brani li sceglie Ray ascoltandoli. Trigger: "serve la musica di ep02", "il tema di Zara", "taglia questo brano per la scena", "una canzone per i titoli".'
---

# Musica — reparto dei cartoni

Pochi temi, riconoscibili, che tornano per tutta la saga.

- **I brani li sceglie Ray, con le orecchie.** Tu porti poche proposte e dici in che cosa sono diverse.
- **Suno si usa con misura**: pochi brani lunghi, da cui si tagliano i pezzi che servono, invece di tanti brani corti.
  Quanti scaricarne lo dice Ray. Prima di farne di nuovi guarda quelli che ci sono già, anche i suoi vecchi.
- Un brano entra come mp3 in `cartoni/brani/`, con la sua voce in `brani.json`: durata, fonte, licenza, e ogni taglio
  è una `sezione` con un nome che dice a che cosa serve. Niente wav nella repo.
- Lo stesso personaggio, lo stesso luogo o lo stesso sentimento richiama lo stesso tema, da un episodio all'altro.
- La musica si aggancia alle inquadrature, mai ai secondi dell'episodio: se cambiano le voci o il montaggio, la segue.
- Lascia posto alla voce e al silenzio. Ritmo lento e morbido, per bambini piccoli. Niente suoni magici.
- Le parole cantate sono solo quelle del canone; una canzone con parole nuove la decide Ray.
- Consegna da ascoltare: il pezzo da solo, e sotto la scena con le voci.

## Sempre

- Leggi prima `docs/METODO_CARTONI.md` (la tua riga, i cancelli, le regole), poi `docs/ANIMATORE.md` §6 e `docs/REGIA_FILM.md`.
  Il resto solo se serve. I tuoi file sono in `docs/REPARTI_CARTONI.md`.
- Scrivi solo nei tuoi file. Se ti serve altro, chiedilo a chi lo tiene e intanto prosegui.
- Ascolta davvero quello che consegni, e allega l'audio.
- Branch e PR, `npm run check` verde; per le unioni vale il metodo.
