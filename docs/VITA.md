# VITA — chi abita i luoghi dei cartoni

> Doc-compagno di `cartoni-vita`. Chiesta da Ray il 23/12/2026 («creare la vita dei regni e rendere viva ogni
> scena che lo richiede»). **È spenta di base**: c'è solo nelle scene che la chiamano.

## La riga da scrivere

```ts
import { popola } from "../../../cel/vita";

export const regia: Regia = popola({ …la regia di prima… });
export const regia: Regia = popola(recita({ … }), { quanto: 0.5, emozione: "nostalgia" });
```

| Campo | Che cosa fa |
|---|---|
| `quanto` | 0…1 (1). Con meno vita restano i primi dell'elenco del luogo |
| `emozione` | una di `docs/INQUADRATURE.md`: nella paura non c'è nessuno, nella solitudine meno della metà |
| `senza` | chi non serve qui: `senza: ["barca"]` (per esempio se la barca della storia è già in quadro) |
| `seme` | un altro numero, un'altra sorte: se due scene di fila hanno gli uccelli nello stesso punto |

Aggiunge solo `cose` dietro alle figure: attori, camera, luce e tempi non cambiano. La scena si rigira una volta.

## Che cosa decide da sola

- **Il luogo del taglio**, non quello della scena: ogni taglio ha gli abitanti suoi. Un luogo che non è in elenco resta com'è.
- **Il fuoco**: solo nei tagli a fuoco `"tutto"`. Nei primi piani non c'è niente dietro i volti.
- **Il tempo e l'ora**: con la pioggia, il vento forte, il fronte e la piena rientrano tutti, piano. Di notte (`notteLuna`) restano
  il fumo e le foglie; con `notteTempesta` niente.
- **Chi passa si vede**: gli uccelli si calcolano dalla camera del taglio, da un lato e non sopra le teste; se non c'è cielo non ci sono.

## Chi vive dove

Le specie vengono da `saga/cartografia/regni/_faunario.md`: **ognuna in un regno solo**. Niente vestiti (quindi niente bucato),
niente luci magiche. Gabbiani, cormorani, anatre, oche, lucciole e pipistrelli stanno in altri regni.

| Regno | Luoghi | Chi |
|---|---|---|
| Laghi del Vespro | `rivalba*`, `coppelle`, `rive_basse`, `vespro*` | linci e lontre sulle passerelle, la lontra alle reti, l'airone, pesci, il fumo nei boschi, foglie |
| La Soglia | `soglia`, `soglia_{aperto,laghi,riva,conca}` | uccelli piccoli, farfalle, pesci; sulla riva l'airone |

Mancano ancora la Conca, l'Orlo e il Gran Ducato.

## Aggiungere un abitante

1. In `cartoni/cel/vita/abitanti.ts`, una riga nel luogo: posizione nelle misure dello strato `p` su cui sta. `p` va scritta uguale a
   quella dello strato: la cosa si dipinge subito dopo. L'ordine è l'importanza.
2. Una specie nuova è una riga in `vita/forme.ts`: arriva nei dati, e non fa rigirare gli altri. Una cosa nuova è un file suo, `cartoni/cel/inserti/vita_<nome>.ts`: così chi non la usa non si rigira.
3. Colori con `lontano(f, aria)` di `vita/tinte.ts`; movimento da `tempoAria(f)` e `dado(seme)`; piccolo, lento, poco contrasto.
4. `npx tsx cartoni/cel/gira.ts --prova cartoni/cel/vita/prova.ts --foglio 17` e poi `test/cartoni.vita.test.ts`.

**Il render**: 3 secondi di ep03 s01b a 1920, 22,2 s senza e 22,9 s con la vita (23/12/2026): circa il 3% in più.
