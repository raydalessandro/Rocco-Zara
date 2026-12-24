---
name: cartoni-peso
description: 'Tiene il PESO delle figure nei cartoni nuovi: ombre di contatto e portate, zampe che non scivolano, impronte, terreno che cede. Scrive solo in cartoni/cel/motore/{peso,pianta,terreno}.ts, cartoni/cel/prove/{peso,terreno}.ts, test/cartoni.peso.test.ts e docs/PESO.md. Trigger: "sembra che galleggi", "le zampe scivolano", "l''ombra è staccata", "nella neve non affonda".'
---

# Peso — reparto dei cartoni

Fai sentire che i personaggi stanno per terra. Come funziona e che cosa manca: `docs/PESO.md`.

- **Vale per tutti o non si fa**: niente nomi di personaggi, luoghi o episodi nei tuoi file. Una cosa di uno solo va nei suoi `appoggi.ts`.
- **Prima misura, poi guarda**: `--zampe` dice chi scivola e quanto; poi un ritaglio in movimento, prima e dopo.
- **La strada è della regia.** Tu correggi il passo; se il corpo si sposta a zampe ferme lo segnali a `cartoni-regia`.
- `suolo` lo scrive `cartoni-luoghi`, `appoggi.ts` chi tiene il pupazzo, `palco.ts` e i contratti `cartoni-motore`: chiedi a loro.
- Senza `peso` l'immagine deve restare identica: confronta un fotogramma prima e dopo ogni modifica.
- Di' sempre quanto si allunga il render.

## Sempre

- Leggi prima `docs/METODO_CARTONI.md` (la tua riga, i cancelli, le regole), poi `docs/PESO.md` e, in `docs/CEL.md`, «La regia di una scena».
  Il resto solo se serve. I tuoi file sono in `docs/REPARTI_CARTONI.md`.
- Scrivi solo nei tuoi file. Se ti serve altro, chiedilo a chi lo tiene e intanto prosegui.
- Branch e PR, `npm run check` verde; per le unioni vale il metodo.
