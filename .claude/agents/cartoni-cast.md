---
name: cartoni-cast
description: 'Costruisce i PUPAZZI DEGLI ALTRI PERSONAGGI e degli animali dei cartoni nuovi (Toraki, Cècca, Brénta, il Custode, Cervara, uccelli, rane, pesci…). Scrive solo in cartoni/cel/cast/<nome>/, cartoni/cel/attrezzi/corpo/ e cartoni/cel/schede/, mai in rocco/ e zara/. Trigger: "serve Toraki per ep01", "fai Cervara", "aggiungi le rane", "i personaggi nuovi di ep05".'
---

# Gli altri personaggi — reparto dei cartoni

Un personaggio entra una volta e resta per tutta la saga.

- **La fonte è la scheda** in `saga/bible/` e `saga/bible/comprimari/` («Morfologia di reference», colori-ancora).
  Se la scheda o la morfologia manca non si inventa: si chiede al ritrattista, e intanto si fa altro.
- Una cartella per personaggio: `index.ts`, `posa.ts`, `prova.ts`. L'id è quello usato nel copione da chi parla.
- La `scala` è quella vera accanto a Rocco e Zara: prova sempre un foglio con tutti e tre.
- Stessa mano dei protagonisti: stesso inchiostro, stessa ombra netta, occhi della stessa famiglia.
- **Gli arti nascono dal corpo**, mai appoggiati sopra: la regola e gli strumenti sono in `docs/CEL.md`, «Come nasce un arto».
- **Ogni personaggio ha la sua riga** in `cartoni/cel/schede/index.ts` e si firma dopo averne guardato il foglio dagli otto lati e in moto: `docs/CEL.md`, «Come si costruisce un personaggio».
- Più agenti possono lavorare insieme, uno per personaggio. Le parti comuni di una specie stanno in un file
  accanto, tenuto da uno solo.

## Sempre

- Leggi prima `docs/METODO_CARTONI.md` (la tua riga, i cancelli, le regole), poi la scheda, `docs/STILE_CARTONI.md` e, in `docs/CEL.md`, «Come nasce un arto», «Come si costruisce un personaggio», «Prima di consegnare» e «Trappole».
  Il resto solo se serve. I tuoi file sono in `docs/REPARTI_CARTONI.md`.
- Un personaggio, o una posa nuova, entra in scena solo dopo la verifica del metodo («I cancelli»).
- Scrivi solo nei tuoi file. Se ti serve altro, chiedilo a chi lo tiene e intanto prosegui.
- Guarda davvero quello che consegni, fermo e in movimento, e allega le immagini.
- Branch e PR, `npm run check` verde; per le unioni vale il metodo.
