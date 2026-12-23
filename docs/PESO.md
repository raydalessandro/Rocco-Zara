# PESO — come le figure stanno per terra

> Doc-compagno di `cartoni-peso`. Ray ha approvato la prova il 23/12/2026: **da ep05 in poi ogni regia scrive `peso: true`**. Senza, è spento.
> Ep01-ep04 si rigirano una volta sola, alla fine.

## Come si usa

- **In una scena**: `peso: true` nella regia. Le `ombre` scritte a mano sotto le figure non si disegnano più.
- **Per guardare soltanto**: `--peso` su `gira.ts`; i file escono con `_peso` nel nome.
- **Chi sta a terra** si capisce da solo: `y` vicina al terreno del luogo e niente `finoA`. Su un gradino alto o un masso
  si scrive `appoggia: true` sull'attore; su una cosa che non è terreno, `appoggia: false`.
- **Un luogo** dice di che cosa è fatto con `suolo: { tipo: "erba" }` (`duro`, `erba`, `sabbia`, `fango`, `neve`, `acqua`), anche
  diverso da punto a punto. Senza, è duro. `cede` (0…1) corregge quanto affonda.
- **Un pupazzo** dice dove ha le zampe in `cast/<id>/appoggi.ts`. Senza, il palco le trova dal bordo basso della sagoma:
  ombre sì, impronte e correzione del passo no.

## Che cosa fa

`motore/peso.ts` è puro: aggiunge al fotogramma appoggi, pendenza, impronte e passo corretto. `motore/terreno.ts` e il palco disegnano:
ombra sotto ogni zampa, penombra sotto il corpo, ombra portata secondo la luce (`Luce.portata`), colore del luogo addosso,
terreno che cede. In neve, fango, sabbia e acqua la parte affondata della zampa si toglie dalla figura (`affonda`): davanti si vede il
terreno vero, con la sua ombra, e non una toppa dipinta.

Il passo si corregge solo in `posa.passo`: la strada resta della regia, e se la correzione scivola di più si tiene l'originale.

## Misurare

```bash
npx tsx cartoni/cel/gira.ts --episodio ep01 --zampe --scena s25          # quali zampe scivolano, e di quanto
npx tsx cartoni/cel/gira.ts --episodio ep01 --zampe --scena s25 --peso   # dopo la correzione
npx tsx cartoni/cel/gira.ts --prova cartoni/cel/prove/peso.ts --foglio 6
```

Costo, a 1080p, una misura per scena: s25 da 40 a 50 secondi, s12 da 27 a 31.

## Limiti di oggi

- Restano gli scivolamenti dei cambi di posa e dei corpi spostati a zampe ferme (ep01: s11, s14, s25 per Zara, s26 per Rocco): vanno corretti nella regia.
- `dx` di `cammina` (Rocco) tiene conto della prospettiva: se la scena non applica anche la scala che dà, le zampe scivolano.
- La pendenza è una sola per figura, non zampa per zampa. L'ombra non si piega sulle rocce.
- Niente salti, atterraggi o urti. L'erba si rialza subito dopo il passo.
- Fango e acqua sono visti solo da fermi. Un luogo che dipinge da sé l'acqua davanti alle zampe (`luogo.vivo`) la mette due volte.
