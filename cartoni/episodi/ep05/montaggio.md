# ep05 — il montaggio

Testo approvato: `adattamento.md`. Qui: come si passa da una scena all'altra, che cosa non si tocca, a che punto siamo.

## I passaggi

La regola è in `docs/REGIA_FILM.md`. La prima parola viene almeno 0,3 s dopo la fine dello sfumato o del nero.

| Scena | Entra con | Perché |
|---|---|---|
| s03, s05, s06, s07, s09, s14, s16, s20, s25 | dissolvenza 1,5 s | posto vicino, o la stessa luce un poco dopo |
| s02, s15, s17, s21, s22, s24, s26 | dissolvenza 2 s | cambia l'ora o il posto |
| s19 | nero 2,6 s | passa la notte |
| le altre | stacco | stesso posto, stessa luce |

## Le pause che non si toccano

s13, il molo che geme prima della frase e dopo che si è seduto; s14, i due fermi; s20, dopo «non si mosse»; s22, la nocca sul
palo e il silenzio dopo; s25, il sassolino e i suoi due rimbalzi; s26, la fronte sul palo.

La cascata c'è sempre: il suo volume (`corrente`) scende quando ci si allontana, e la musica sta lì.

## Come sono fatte le scene

Quello che hanno in comune sta in `cel/comune.ts`, che serve anche a ep06. In s17, s18, s20 e s21 Rocco sta nell'acqua bassa e la
Leonessa sul molo: il palo è tra i due. s20 è un'inquadratura sola: il molo si ricostruisce con `crollo` (`nuovo`, `fatti`), e chi
cammina segue il bordo già costruito. I rumori sono in `suoni` di ogni scena e cadono sui gesti: se cambia un gesto, si sposta il suono.

## Secondo giro, dopo la critica (nel codice, si vede nella rigenerazione unica)

- **Sul molo** Rocco poggia a `SUL_MOLO` (`cel/comune.ts`): le assi sono profonde 86 px, più in basso le zampe davanti escono dal bordo.
- **s03**: la fila più larga, e una schiena sola davanti al tasso (due incrociate parevano un capriolo con due teste). **s12**: i tre tengono il palo dall'altra parte, il corno arriva al palo.
- **s20**: chi corre si gira con un saltello, così le zampe non strisciano. In s16 lo stacco cade mentre Zara si siede.
- **s15, s16**: Rocco più a destra, il corno non tocca il bordo; s15 ha due inquadrature; in s16 Zara entra da fuori, lungo la banchina, e
  passa dietro di lui (prima camminava sull'acqua, già in quadro durante la dissolvenza).
- **s22**: la nocca con gli occhi di Rocco in quadro. **s26**: Zara non tiene più gli occhi socchiusi.
- **Zampe**: `terreno: true` in ogni scena con peso (`docs/PESO.md`); in s12 e s20 ricci e caprioli poggiano al centro delle assi.
- La vita dietro le scene (`popola`), con le quantità decise per tutto il film; spenta in s14, s17, s22 e s26.

## Consuntivo

Montato il 23/12/2026: 27 scene, 6′29″ (sette secondi sono la coda, che nel film non c'è). −18,3 LUFS. Render: circa 40 minuti in 1080p (4
processori, un processo per scena), più 5 di montaggio.
