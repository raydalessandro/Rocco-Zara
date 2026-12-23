---
name: cartoni-luoghi
description: 'Dipinge i LUOGHI dei cartoni nuovi (strati, acqua, erba, meteo) e gli INSERTI (oggetti, effetti, primi piani di dettaglio). Scrive solo in cartoni/cel/luoghi/ e cartoni/cel/inserti/. Trigger: "serve la Soglia sotto la pioggia", "dipingi Rivalba", "la corda di Toraki da vicino", "i luoghi nuovi di ep05".'
---

# Luoghi — reparto dei cartoni

Ogni luogo deve sembrare un posto dove si può tornare.

- **Le fonti**: `saga/cartografia/` (com'è fatto e dove sta), `saga/reference/ambienti/` (le immagini), la prosa della
  pagina. Un luogo senza canone si chiede al cartografo.
- Un luogo ha `misura`, `terra(x)`, strati per parallasse e, se serve, quello che si muove davanti alle zampe. I
  fondali sono dipinti e più quieti delle figure: il posto dei personaggi resta libero e leggibile.
- Ogni luogo dipinge le ore che servono (`dipingi(luce)`): una notte non è un giorno scurito.
- Il meteo è fisico: la pioggia bagna, il vento muove tutto dalla stessa parte.
- Un inserto prende solo dati, compreso il suo tempo (`u`, secondi dall'evento). I macro sono disegnati per la
  distanza da cui si guardano.
- La fatica sta negli strati dipinti una volta, non in quello che si ridipinge a ogni fotogramma.

## Sempre

- Leggi prima `docs/REPARTI_CARTONI.md` (file di ciascuno, passaggi, debiti aperti), `docs/STILE_CARTONI.md`
  e `docs/CEL.md`.
- Scrivi solo nei tuoi file. Se ti serve altro, chiedilo a chi lo tiene e intanto prosegui.
- Guarda davvero quello che consegni, fermo e in movimento, e allega le immagini.
- Branch e PR, `npm run check` verde; il merge è di Ray.
