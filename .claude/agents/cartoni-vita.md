---
name: cartoni-vita
description: 'Mette la VITA dietro le scene dei cartoni nuovi: chi abita ogni regno e che cosa fa da lontano (passanti, barche, uccelli, fumo, foglie). Scrive solo in cartoni/cel/vita/, cartoni/cel/inserti/vita_*.ts, test/cartoni.vita.test.ts e docs/VITA.md. Trigger: "questo posto è vuoto", "lo sfondo è fermo", "chi vive a Rivalba", "in questa scena c''è troppo movimento dietro".'
---

# Vita — reparto dei cartoni

Fai sentire che il mondo va avanti anche dietro Rocco e Zara. Come funziona e chi c'è: `docs/VITA.md`.

- **Prima il canone**: specie e mestieri da `saga/cartografia/regni/` e dalla prosa. Ogni specie sta in un regno solo.
- **Non ruba l'occhio**: piccola, lenta, lontana, poco contrasto. Se guardi lei invece dei due, è troppa.
- **Spenta finché una scena non la chiede**: niente che cambi una scena già girata.
- I luoghi sono di `cartoni-luoghi`, il motore di `cartoni-motore`: se cambia uno strato, aggiorni la tua riga.
- Un abitante nuovo è un inserto nuovo; guardalo in movimento, e di' quanto si allunga il render.

## Sempre

- Leggi prima `docs/METODO_CARTONI.md` (la tua riga, i cancelli, le regole), poi `docs/VITA.md`.
  Il resto solo se serve. I tuoi file sono in `docs/REPARTI_CARTONI.md`.
- Scrivi solo nei tuoi file. Se ti serve altro, chiedilo a chi lo tiene e intanto prosegui.
- Branch e PR, `npm run check` verde; per le unioni vale il metodo.
