# CEL — il motore nuovo dei cartoni: contratti, comandi, trappole

> Per chiunque lavori in `cartoni/cel/` o scriva la regia di una scena. Lo stile è in
> `docs/STILE_CARTONI.md`. I campi, uno per uno, sono commentati in
> `cartoni/cel/motore/contratti.ts`: quella è la fonte, qui c'è come si usano.

## Come è fatto

```
regia (funzione pura del tempo) → fotogramma (solo dati) → disegno (canvas in Chromium) → ffmpeg
```

| Dove | Che cosa | Come lo si chiama |
|---|---|---|
| `cartoni/cel/motore/` | contratti, camera, luci, inchiostro, palco | si importa |
| `cartoni/cel/recitazione/` | dà vita ai volti di chi parla e di chi ascolta | `recita(regia, { gesti })` |
| `cartoni/cel/vita/` | mette la vita dietro la scena: passanti, barche, uccelli, fumo (`docs/VITA.md`) | `popola(regia, { quanto })` |
| `cartoni/cel/cast/<id>/index.ts` | un pupazzo: `export const pupazzo` | `attori: [{ chi: "<id>", … }]` |
| `cartoni/cel/cast/<id>/posa.ts` | quello che sa fare in più di `PosaBase` | |
| `cartoni/cel/luoghi/<id>/index.ts` | un luogo a strati: `export const luogo` | `luogo: "<id>"` |
| `cartoni/cel/inserti/<id>.ts` | un oggetto o un effetto: `export const inserto` | `cose: () => [{ tipo: "<id>", dati }]` |
| `cartoni/episodi/<ep>/cel/<scena>.ts` | la regia di **una** scena: `export const regia` | nome = id nel copione |
| `prova.ts`, `cartoni/cel/prove/` | pagine di prova: `export const prova` | `--prova <file>` |

Non c'è nessun registro da aggiornare: un file col nome giusto si trova da solo. Così più persone
lavorano insieme senza toccare gli stessi file.

**La promessa dei contratti.** I campi che ci sono non cambiano nome né significato; se ne aggiungono
di nuovi solo facoltativi. Serve qualcosa in `motore/`? Si chiede a chi cura il motore.

## Comandi

```bash
export PLAYWRIGHT_MODULE=/percorso/playwright CHROME_PATH=/percorso/chrome   # se non sono nei posti soliti

npm run cartone:cel -- --episodio ep01 --elenco                    # le scene, e a che punto sono
npm run cartone:cel -- --episodio ep01 --scena s12 --foglio 12     # 12 fotogrammi su un foglio: il modo più svelto di guardare
npm run cartone:cel -- --episodio ep01 --scena s12 --fermo 9.8     # un fotogramma
npm run cartone:cel -- --episodio ep01 --scena s12 --da 8 --a 11 --larghezza 960   # un ritaglio, con le voci
npm run cartone:cel -- --episodio ep01 --scena s12                 # la scena intera, 1080p
npm run cartone:cel -- --episodio ep01 --monta --scena s12,s13,s14 # cuce scene di fila
npm run cartone:cel -- --episodio ep01 --monta                     # l'episodio (vuole la regia di tutte le scene)
npm run cartone:cel -- --prova cartoni/cel/cast/zara/prova.ts --foglio 16
```

Tutto esce in `cartoni/out/cel/`, che non va in git. Una scena si rigira solo se cambiano i suoi dati
o i disegni che usa.

### Rigirare tanto: un episodio, o il film intero

```bash
D=/cartella/che/vedono/tutte/le/macchine

# una macchina sola
npm run cartone:cel -- --episodio ep01-ep12 --film --monta --deposito $D

# quattro macchine: ognuna gira la sua parte (1/4, 2/4, 3/4, 4/4)…
npm run cartone:cel -- --episodio ep01-ep12 --film --scena tutte --parte 1/4 --deposito $D
# …e quando hanno finito tutte, ognuna monta i suoi episodi (o una sola li monta tutti, senza --parte)
npm run cartone:cel -- --episodio ep01-ep12 --film --monta --parte 1/4 --deposito $D

# il film: gli episodi montati sono in $D/epNN-intero/epNN_film.mp4
npx tsx cartoni/film/unisci.ts --da $D --uscita film.mp4
```

- **Tutte le macchine sullo stesso commit.** Se i disegni non sono gli stessi le impronte non combaciano, e chi monta
  rigira le scene degli altri.
- **Si è fermato?** Si rilancia lo stesso comando: le scene finite restano, quella a metà riparte dal pezzo dopo (quattro
  secondi l'uno). Se una macchina è sparita, si rilancia la sua parte da un'altra: nel deposito c'è quello che aveva finito.
- **Quante scene insieme** lo decide lui: una per processore, se la memoria basta. Una scena la porta in fondo un lavoratore
  solo, coi suoi fondali; alla fine chi è libero aiuta le scene lunghe. A ogni scena Chromium si chiude e la memoria torna
  libera; se cade, il pezzo si rifà con uno nuovo.
- **Una scena rotta non ferma le altre**: alla fine c'è l'elenco, e il suo episodio non si monta.
- **`--confronta`**, dopo aver aggiornato il motore: se i dati di una scena sono gli stessi ma i disegni no, guarda due
  fotogrammi al secondo e se l'immagine è uguale la tiene. Può sfuggirgli un cambio che dura meno di mezzo secondo: per la
  versione da consegnare si gira senza.

**Quanto costa una scena, e se è rimasta uguale.** `--misura 24` non fa video: gira 24 fotogrammi, a gruppi di fila, e dice quanto ci mette
uno. Dice anche se in un fotogramma resta qualcosa di quello prima (lo rifà dopo un altro taglio: deve venire identico). Per toccare il motore senza toccare l'immagine:

```bash
npm run cartone:cel -- --episodio ep09 --scena s16 --misura 24                   # prima
cp -r cartoni/out/cel/misure /tmp/prima                                          # …si cambia il motore…
npm run cartone:cel -- --episodio ep09 --scena s16 --misura 24 --contro /tmp/prima   # uguali 24 su 24, byte per byte
```

**Che cosa costa.** Quasi tutto il tempo è dipingere i pixel: ogni fotogramma si ridisegna da capo, e una tela grande usata
come figura si copia intera (8 MB). Perciò chi disegna un pezzo usa `pezzo`, o una tela di servizio presa con `piccola(w, h)`,
mai una sua grande come il quadro. Una sfocatura (`filter`) costa quanto la tela che vede: prima si ritaglia attorno a quello che si sfoca.
Sul set la camera sta ferma per buona parte dei tagli: cielo e terreno si rifanno solo quando si muove, e le passate su una figura si fermano al suo riquadro.

## Un film nuovo

I motori non sanno che film girano. Lo dice un file solo, `cartoni/film/film.ts`: titolo, episodi in ordine, dove si entra in dissolvenza,
dove sta la prosa, come si chiama chi parla, di chi sono i passi, i titoli di coda, le puntate (che cosa vuol dire ogni voce: `cartoni/motore/film.ts`).

Una **storia** è una cartella fatta come `cartoni/`: `film/film.ts`, `cel/{cast,luoghi,inserti}/`, `episodi/`, e se ci sono `cast/voci.ts`,
`voce/voce.json`, `brani/`. Tutti gli attrezzi (`gira`, `suona`, `narra`, `nuovo`, `monta`, `unisci`, `coda`) prendono `--storia <cartella>`; senza, girano questa.
Quello che esce va in `<cartella>/out/`. Un film nuovo sta in `storie/<nome>/`: i test ne guardano i personaggi e git non ne prende i video.

```bash
npx tsx cartoni/render/nuovo.ts --storia storie/altro --episodio ep01              # lo scheletro, dalla prosa
npx tsx cartoni/cel/gira.ts --storia storie/altro --episodio ep01 --controlla      # si può girare? (senza browser)
npx tsx cartoni/cel/gira.ts --storia storie/altro --episodio ep01-ep12 --monta --film
npx tsx cartoni/film/unisci.ts --storia storie/altro --uscita film.mp4
```

**Gli attrezzi del disegno** sono in `cartoni/cel/attrezzi/`, e valgono per ogni storia: `mondo/` (i colori in ogni luce, cieli, prato, erba, canne, acqua,
massi, alberi, vento, tempesta, fumo) e `corpo/` (la pelle sulle ossa, come nasce un arto). La vita dietro le scene si accende dando a `popolaCon`
chi abita nei luoghi nuovi (`docs/VITA.md`).

**I personaggi nuovi si guardano e si firmano** come i nostri: le schede in `cel/schede/index.ts` della storia, le pagine `prova.ts` e `moto.ts` accanto (una riga
l'una, si copiano dal film finto), poi `STORIA=storie/altro VISTI=nome npx vitest run test/cartoni.schede.test.ts`. Il banco del set è lo stesso:
`CHI=nome npx tsx cartoni/cel/gira.ts --storia storie/altro --prova cartoni/cel/prove/giro/banco.ts`. I luoghi di prova sono del motore, in `cartoni/cel/prove/luoghi/`.

Il film più piccolo che c'è è `test/film_finto/` (una palla in un cortile): lo gira `test/cartoni.nuovo.test.ts` a ogni controllo, e da lì si può
partire. `--controlla` stampa anche l'impronta di ogni scena: se prima e dopo una modifica al motore è la stessa, l'immagine è la stessa.

I test di questa storia sono `cartoni.storia`, `cartoni.film` e `cartoni.episodi`; a un film nuovo servono i suoi.

## La regia di una scena

```ts
export const regia: Regia = {
  luogo: "soglia",
  tagli: [{ fino: 3.2 }, { fino: 99, fuoco: "figure" }],   // l'ultimo dura fino in fondo
  camera: (i) => camTra([1500, 800, 0.74], [1500, 795, 0.8], i.taglio.u),
  luce: () => LUCI.giorno,
  attori: (i) => [{ chi: "zara", x: 1130, y: 1190, posa: { bocca: i.bocca("zara"), sorriso: rampa(i.t, i.battute[1].da, i.battute[1].da + 0.4) } }],
};
```

- **Le azioni si agganciano alle battute** (`i.battute[n].da`), non a secondi scritti a mano: quando
  arriva una voce definitiva i tempi cambiano, e la recitazione la segue. La durata della scena è
  `i.durata`. Inquadrature, agganci e limiti della camera provati sul campo: `docs/REGIA_CARTONI.md`.
- **Ogni scena sta in piedi da sola**: non sa che cosa c'era prima. Quello che più scene hanno in comune
  (posizioni, pose di partenza) sta in un file accanto, come `cartoni/episodi/ep01/cel/incontro.ts`.
- **Stacchi, dissolvenze e neri tra una scena e l'altra** sono nel copione (`entrata`) e li fa il
  montaggio. Prima di una dissolvenza la scena gira qualche fotogramma in più (la coda): la regia deve
  reggere un poco oltre `i.durata`.
- **Le luci** sono in `cartoni/cel/motore/luci.ts`. Si passa dall'una all'altra con `mescolaLuce`.
  `satura` toglie colore a tutto il quadro (1 o niente com'è, 0 grigio) senza cambiare chiaro e scuro.

- **Il tempo che fa** è `meteo: (i) => ({ pioggia: 0.6, vento: 0.8 })`: lo dice la regia, lo dipinge il luogo. Senza,
  c'è una brezza. `cielo` sceglie il disegno delle nuvole (senza, ogni scena ha il suo).
- **Un passaggio sfumato dentro la scena** (cambia il giorno, l'ora, la luce) è `sfuma` sul taglio in cui si entra:
  `{ fino: 17.7, sfuma: 1.2 }`. Il taglio di prima va avanti sotto per quei secondi, e tempi e voci non cambiano: per
  questo il suo `i.taglio.u` arriva a 1 quando la dissolvenza finisce. Fra due scene c'è `entrata`, nel copione.
- **Un taglio in un altro luogo** (il varco, poi i massi) ha `luogo`, e se serve `fondale`, sul taglio stesso:
  `{ fino: 99, luogo: "rivalba", sfuma: 1.3 }`. Senza, valgono quelli della regia. Chi esce in dissolvenza resta nel suo.
- **Chi sta in una barca o nell'acqua** ha `finoA`: sotto quella quota y del mondo non si disegna. Il taglio è dritto,
  quindi davanti ci vuole qualcosa che lo copra (lo scafo, il pelo dell'acqua).
- **Un oggetto in cui si sta dentro** si divide in «dietro» e «davanti» pezzo per pezzo, non lato per lato: di scorcio un
  fianco gira, e da un certo punto se ne vede il dentro. Davanti va solo quello che mostra il fuori, a riquadri dello
  stesso verso (un contorno che si ripiega resta bucato). Esempio: `scafoDi` in `inserti/barca/bordo.ts`; la prova da
  tutte le direzioni è `inserti/barca/giro.ts`, il controllo `test/cartoni.barca.test.ts`.
- **Il peso** è `peso: true` sulla regia, da ep05 in tutte: ombre vere, zampe che non scivolano, terreno che cede. Con `terreno: true` le zampe si posano sul terreno del luogo, sassi e vuoti compresi. Si usano come dice `docs/PESO.md`.
- **Un salto** si fa con `salta(t, { stacco, da, a, alto })` (`motore/salto.ts`): dà posto, volo, carica e atterraggio che assorbe, a ogni
  secondo. Per Zara la posa la dà `posaSalto` (`cast/zara/salto.ts`). In volo e sulle pietre `appoggia: false`. Esempio: `prove/salto.ts`.
- **La coda che resta indietro** è `inerzia: true` sulla regia: negli strappi, nelle frenate e negli atterraggi la coda arriva dopo il
  corpo e si riassesta; andando dritti non cambia niente. Vale per chi ha `cast/<id>/molle.ts` (oggi Zara). Con `--inerzia` si prova senza scriverlo.
- **I passi di Rocco** (`passi` nei `suoni` del copione) suonano quando le sue zampe toccano terra, entro la durata scritta: `gira.ts` lo
  legge dalla regia. Dove non lo si vede camminare resta il `ritmo` del copione. Se cammina anche dopo, si allunga la durata.
- **Un riflesso nell'acqua** è `riflesso` sull'attore: `{ y: 870, sfuma: 0.4 }` lo capovolge sotto quella quota; senza `y`
  l'acqua è vista dall'alto, da chi ci si specchia, e la figura resta dritta. `sfuma` e `onda` possono cambiare nel
  tempo, `solo: true` lascia il riflesso senza la figura. Prova: `cartoni/cel/prove/riflesso.ts`.
- **La versione film** (`docs/REGIA_FILM.md`): nel copione `solo: "episodio"` segna i titoli, e le inquadrature di coda, che nel
  film non ci sono; `solo: "film"` i titoli che ci sono solo lì (il nome del regno). Si monta con `--monta --film`; i tempi del
  resto non cambiano, per questo si saltano solo inquadrature in fondo.
- **I volti si animano da soli** avvolgendo la regia: `export const regia = recita({ … })`, da `cartoni/cel/recitazione`. Con poche
  righe si aggiungono gesti sulle parole: `docs/RECITAZIONE.md`.
- **I titoli di testa e di coda** sono nel copione (`titoli`) e li mette il motore, sopra a tutto. La regia non fa
  niente: lascia solo un cielo libero dove cadono le righe. Per cambiarne le parole o i tempi si cambia il copione.

## Come nasce un arto

Vale per ogni corpo, anche i prossimi. Il difetto da non rifare: un braccio disegnato tutto intero sopra il petto. La spalla
lontana sta dietro il corpo; disegnata davanti diventa un salsicciotto col capo tondo, appoggiato lì.

1. **La spalla è del tronco**: una massa nella sua sagoma, col colore del pelo. La macchia chiara del petto le gira attorno,
   così sotto l'attacco c'è lo stesso colore dell'arto.
2. **L'arto si disegna due volte**: intero sotto il tronco, e sopra solo da dove esce dal corpo.
3. **Dove la spalla è dalla nostra parte** l'arto affiora dalla pelle senza contorno. Una sfumatura tra due colori diversi
   è una sbavatura: prima si sistema il colore sotto.

Lo fanno `attacca` ed `esce` in `cartoni/cel/attrezzi/corpo/attacchi.ts` (esempi: la lontra, la marmotta); chi ha il petto di un
altro colore e niente spalle nella sagoma usa `spallaInVista` (esempio: `cast/orso/corpo.ts`). Un corpo nuovo si aggiunge a
`cast/brenta/prova_attacchi.ts`, che mostra ognuno da quattro lati, e si guarda da vicino prima di consegnarlo.

## Come si costruisce un personaggio

Un personaggio non si giudica dalla sua posa più bella: si gira, cammina, si siede, dà le spalle. Quasi tutti i difetti trovati nel
primo film stavano lì, dove nessuno aveva guardato.

1. **Un corpo solo.** Tronco, spalle, anche e collo sono una sagoma unica, dello stesso colore; le macchie chiare le girano attorno.
2. **Gli arti nascono dal corpo**, come sopra. Una zampa alzata si piega al gomito, si assottiglia verso il piede, e l'ombra corre
   lungo l'arto: dritta e tutta larga uguale è un tubo.
3. **Oltre il profilo** (`yaw` in radianti: 0 di fronte, ±1.57 di profilo, 3.14 di spalle) il muso non si spegne: naso, bocca e becco si
   disegnano prima della testa, così spuntano da dietro la guancia, e l'occhio si chiude piano con `voltaOcchio`.
4. **Di spalle** la testa sta dietro il corpo solo se il corpo la copre davvero (`oltreIlDorso`), e la coda nasce dal dorso (`coda`).
   Niente tondi chiari su orecchie scure e niente righe orizzontali sulla nuca: sembrano occhi e bocca, un secondo muso.
5. **Una riga in `cartoni/cel/schede/index.ts`**, con le pose che le scene usano davvero. Senza, il test è rosso.
6. **Si guarda**: `cartone:cel -- --prova cartoni/cel/schede/prova.ts` dà ogni posa dagli otto lati, `schede/moto.ts` lo stesso
   personaggio che si gira su sé stesso e cammina. Certi difetti si vedono solo in moto: un pezzo che sparisce di colpo, una zampa che scatta.
7. **Si firma**: `VISTI=nome npx vitest run test/cartoni.schede.test.ts`. Il test controlla da solo che ogni posa si disegni e che le zampe
   tocchino terra; il resto lo vede solo chi guarda. Un disegno cambiato, anche da un file comune, fa cadere la firma: si riguarda e si
   rifirma. Rocco e Zara hanno i loro fogli e non chiedono la firma.

Gli strumenti dei punti 2-4 sono in `cartoni/cel/attrezzi/corpo/attacchi.ts`. In scena, chi si guarda a lungo tiene `testaYaw` entro 1.6: oltre,
l'occhio è già nascosto ed è giusto così.

## Chi dipinge un luogo

- Uno strato si dipinge una volta (`dipingi(luce, cielo)`); quello che si muove su di lui sta in `strato.vivo`, alla sua
  parallasse e **dietro** le figure. `luogo.vivo` è davanti alle zampe, `luogo.aria` davanti a tutto, a schermo.
- Uno strato con `deriva` **si ripete**: il bordo destro deve continuare nel sinistro.
- In primo piano gli strati sono sfocati, ma `strato.vivo` no: guarda `f.fuoco` e disegna più morbido o niente. Sul piano
  delle figure (`p: 1`) in primo piano non viene chiamato.

## Prima di consegnare

0. Se hai toccato il motore: `test/cartoni.confine.test.ts`. Il motore non importa e non nomina personaggi, luoghi o episodi: chi
   vuole una cosa speciale per un personaggio la mette nel pupazzo, o chiede al motore un campo che valga per tutti.
1. `npx vitest run test/cartoni.cel.test.ts`: tagli dentro la scena, numeri veri, bocca che si muove
   quando si parla, occhi aperti sull'attacco di una battuta, file che esistono.
2. `npx tsx cartoni/cel/gira.ts --episodio ep01 --sonde --scena s14`: in pochi secondi, senza girare, dice dove una figura salta da
   un disegno all'altro e quali zampe scivolano oltre 40 px. Uno scatto voluto si dichiara nella regia,
   `voluti: [{ da: 9.2, a: 9.5, perche: "il crac del ramo" }]`: resta scritto, ma si sa che è giusto. Vede il corpo di chi ha
   `cast/<id>/punti.ts` (Rocco e Zara); degli altri vede solo se si spostano di colpo. Non vede le figure che si toccano.
3. Se hai toccato un pupazzo: il suo foglio, e la firma (`test/cartoni.schede.test.ts`, «Come si costruisce un personaggio»).
4. Il foglio della scena o la prova del pupazzo, **guardati davvero**, e un ritaglio in movimento.
5. `npm run check`.

## Trappole

- Niente `Math.random`, `Date` o `performance.now`: il caso è `dado(seme)`.
- Un fotogramma è fatto di soli dati: niente funzioni o tele dentro `posa` e `dati`.
- Il passo dei disegni è **uno per tutta la saga**: `DISEGNI` in `cartoni/cel/motore/ripresa.ts`, oggi 24 come la
  camera. Nessun pupazzo e nessuna scena ha il suo: niente tempi arrotondati a mano. Dentro `attori` `i.t` va già a quel
  passo; per una cosa o un'ombra legata a un personaggio si usa `i.q`, così si muovono insieme anche se il passo cambia.
- `ombraAddosso.x` è a schermo (0…1920), tutto il resto è nel mondo del luogo.
- La grandezza dei personaggi sta in `pupazzo.scala`: la proporzione tra loro non si ritocca nelle scene.
- Le luci tingono il luogo «di giorno»: per una notte o un'alba vera il luogo dipinge la sua versione
  (`strato.dipingi(luce)`) e la scena la sceglie con `fondale`.
