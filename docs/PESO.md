# PESO — come le figure stanno per terra

> Doc-compagno di `cartoni-peso`. Ray ha approvato la prova il 23/12/2026: **da ep05 in poi ogni regia scrive `peso: true`**. Senza, è spento.
> Ep01-ep04 si rigirano una volta sola, alla fine.

## Come si usa

- **In una scena**: `peso: true` nella regia. Le `ombre` scritte a mano sotto le figure non si disegnano più.
- **Per guardare soltanto**: `--peso` su `gira.ts`; i file escono con `_peso` nel nome.
- **Chi sta a terra** si capisce da solo: niente `finoA`, e `y` vicina al terreno del luogo: fino a 150 px più in alto, fino a 330 più
  avanti verso di noi (150 se è nell'acqua, `posa.acqua`). Su un gradino alto o un masso si scrive `appoggia: true` sull'attore; su una cosa che non è terreno, `appoggia: false`.
- **Un luogo** dice di che cosa è fatto con `suolo: { tipo: "erba" }` (`duro`, `erba`, `sabbia`, `fango`, `neve`, `acqua`), anche
  diverso da punto a punto. Senza, è duro. `cede` (0…1) corregge quanto affonda.
- **Un luogo che finisce davanti** (un molo, una terrazza) dice dove con `orlo(x)`: oltre non cade nessuna ombra, e `--sonde` elenca chi
  ci mette una zampa. L'esempio è `luoghi/forterocca/comune/molo.ts`.
- **Un pupazzo** dice dove ha le zampe in `cast/<id>/appoggi.ts`. Senza, il palco le trova dal bordo basso della sagoma:
  ombre sì, impronte e correzione del passo no.

## Le zampe sul terreno

`terreno: true` nella regia (insieme a `peso: true`) fa decidere al motore dove posa ogni zampa. Serve su sassi, passerelle, gradini e
ogni volta che si vede camminare; senza, è spento e i fotogrammi restano identici.

- **La regia dice solo la strada**: la `x`, il passo, e `y: luogo.terra(x)`. Niente archi tra un sasso e l'altro, niente `salita`,
  niente `appoggia` che cambia sopra i vuoti: quando c'è `terreno`, sono solo d'intralcio.
- **Un luogo** dice la forma del suolo con `terra(x)` (la quota) e `tratti` (dove si può posare, da sinistra a destra; in mezzo è
  vuoto). Senza `tratti` si posa dappertutto. Una scala ha un tratto per pedata, accostati. L'esempio è `luoghi/rivalba/index.ts`.
- **Un pupazzo** partecipa se i suoi `appoggi` dicono `alta` (quanto la suola sta sopra il suo posto) e se applica `posa.piante`, lo
  scarto di ogni zampa nel corpo: di lato, in giù, in avanti. Oggi: Rocco, Zara, lince, Cervara, le famiglie di orso e montanaro.
- **Chi si volta e torna indietro** può farlo nello stesso taglio: oltre 0,3 radianti di `yaw` il motore gli fa rimettere le zampe sotto di sé.
- **Un salto vero** resta della regia: `appoggia: false` per la durata del volo, e lì il motore non tocca niente.
- **Per provarlo** su una scena com'è: `--terreno` su `gira.ts`, anche con `--sonde`.

Il conto sta in `motore/pianta.ts`: guarda tutto il taglio, sceglie per ogni passo un punto buono, tiene lì la zampa finché regge,
la alza sopra quello che sporge; il corpo sale, si inclina e cede un poco quando una zampa prende il peso.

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
npx tsx cartoni/cel/gira.ts --episodio ep04 --sonde --terreno            # zampa che scivola, che si stacca, che regge sul vuoto
npx tsx cartoni/cel/gira.ts --prova cartoni/cel/prove/terreno.ts         # dalla passerella ai sassi
```

Costo, a 1080p, una misura per scena: s25 da 40 a 50 secondi, s12 da 27 a 31.

## Limiti di oggi

- Restano gli scivolamenti dei cambi di posa e dei corpi spostati a zampe ferme (ep01: s11, s14, s25 per Zara, s26 per Rocco): vanno corretti nella regia.
- `dx` di `cammina` (Rocco) tiene conto della prospettiva: se la scena non applica anche la scala che dà, le zampe scivolano.
- Senza `terreno` la pendenza è una sola per figura, non zampa per zampa.
- In `rive_basse` `terra` ha un gradino al varco che non è quello dipinto: lì `terreno` non si usa, finché il luogo non dice la quota vera.
- Chi si gira su sé stesso camminando può scivolare di 20-30 px per un disegno (ep05 s20). L'ombra non si piega sulle rocce.
- I salti sono in `motore/salto.ts` (li chiede la regia); urti tra figure, niente. L'erba si rialza subito dopo il passo.
- Fango e acqua sono visti solo da fermi. Un luogo che dipinge da sé l'acqua davanti alle zampe (`luogo.vivo`) la mette due volte.
