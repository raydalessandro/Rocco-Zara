# CINEPRESA.md — il set in tre dimensioni e i movimenti di camera

> Accanto a `docs/INQUADRATURE.md`: quella dice **che quadro** vuole un'emozione, questa dice **come ci si muove dentro** quando il luogo
> è in volume. Chiesta da Ray il 23/12/2026: «copiare le tecniche del cinema diventa eseguire delle specifiche». Il codice è in
> `cartoni/cel/set/`. Vale solo per le scene girate sul set: tutte le altre restano su `quadro()` e `taglio()`.

## Il set

Ogni personaggio ha un posto a terra (`x`, `z`), una quota e **un asse suo**; la camera ha un posto, un punto che guarda e una lente.
Nessuno dei tre sa degli altri: si dirigono separati e il quadro viene da solo. Misure in px del mondo, angoli in radianti, `yaw` 0 verso +z.

| File | Che cosa fa |
|---|---|
| `camera.ts` | `vista(o)`: da un punto del mondo al quadro; `daPosto`: «mettiti qui e guarda là» |
| `cammino.ts` | `strada(punti)` una via curva a velocità costante; `piante(...)` tiene ferme a terra le zampe che reggono, anche in curva |
| `mosse.ts` | i movimenti, con un nome; i limiti; `difettiMosse` che li controlla |
| `proietta.ts` | dalla regia nel mondo alla regia che il palco sa già dipingere |

Il terreno è una funzione sola del posto: dà la quota sotto ogni zampa. Nei luoghi di sempre la profondità non conta (`luogo.terra(x)`, `docs/PESO.md`).
La recitazione si applica **nel mondo**, prima di `proietta`: dopo, un giro di camera verrebbe letto come una testa che si volta.

## I movimenti

| Mossa | Che cosa racconta | Con quali emozioni |
|---|---|---|
| `campo` | dove siamo, chi c'è | tutte; è il punto di partenza |
| `L.controcampo` | uno in faccia, l'altro fuori: ognuno nel suo pensiero | `diffidenza`, `lite`, `intesa` |
| `L.spalla` | uno visto da vicino all'altro: sono già insieme | `tenerezza`, `intesa`, `riparo` |
| `segui` | andiamo con lui | `coraggio`, `riparo` |
| `carrello` | qualcosa si scopre, un poco alla volta | `minaccia`, `nostalgia` |
| `panoramica` | da chi guarda a quello che guarda | `meraviglia`, `paura` |
| `gru` | si diventa piccoli, il mondo si apre | `solitudine`, `meraviglia`, `quiete` |
| `giroLento` | un momento che cambia due che si guardano | `intesa`, `coraggio`, `quiete` |
| `passaA` | una mossa diventa un'altra senza staccare | dove l'emozione cambia dentro il taglio |

```ts
const L = linea(soggetto("zara", [560, -40]), soggetto("rocco", [-500, 20], { corpo: 1.5 }));
const M = [L.campo("diffidenza"), L.controcampo("intesa", 1), L.spalla("tenerezza", 0), giroLento(L.campo("quiete"), 60)];
```

La grandezza della testa, il posto nel quadro e quanto ci si avvicina li dà `EMOZIONI`: si scrive l'emozione, non i numeri.

## Le regole

1. **Ferma è la regola, anche qui.** Un movimento per scena, sul momento che conta. Il giro lento due o tre volte in un episodio intero, e mai per far vedere che si può.
2. **Piano.** Chi guarda ha cinque anni: al massimo 12 gradi al secondo di giro e il 6% al secondo di avvicinamento.
3. **La linea non si scavalca.** Una `linea` per scena: campi, controcampi e spalle che escono da lì restano dalla stessa parte, quindi destra e sinistra non si scambiano. Per passare dall'altra parte ci si va con un `giroLento`, mai con uno stacco.
4. **Uno stacco cambia davvero.** Sulla stessa testa almeno 30 gradi, o una grandezza di un terzo più o meno.
5. **Non oltre 30 gradi dall'alto o dal basso.** Il disegno non inclina la camera: oltre, le figure si sformano. Il quadro a piombo resta un luogo dipinto apposta.
6. **Chi parla si vede.** Se il giro porta un muso di spalle durante la sua battuta, si gira dall'altra parte o si aspetta.
7. **Il corno.** Prima di ep07 s29 Rocco non sta mai di fronte, al centro, col corno in piena luce (`docs/INQUADRATURE.md`): il `controcampo` su di lui sta almeno 30 gradi di lato, e un giro non gli passa davanti.
8. **Zara a sinistra e Rocco a destra** quando si apre una scena, come sempre.

Le regole 1, 2 e 5 le controlla da sé `test/cartoni.volume.test.ts`, fotogramma per fotogramma, su ogni scena in `volume/`; la 3 e la 4 le dà `difettiMosse(tagli, L.due)`. Le altre le guarda chi dirige.

## Dove sta una scena sul set

`cartoni/episodi/<ep>/volume/<scena>.ts`, accanto a quella a strati in `cel/`, che **resta** come riserva: stessi tempi, stesse voci, stessa recitazione. `gira.ts` prende quella in `volume/` quando c'è; con `--dipinte` gira l'altra, per confrontarle. Il primo caso vero è il fuoco di ep09 (`ep09/volume/`): i posti nel mondo, la linea fra i due e la luce stanno in `comune.ts`, una volta per tutte e tre le scene.

Un **luogo in volume** è solo la sua pittura: un file di dati (`luoghi/<nome>/mondo.ts`, tipo `Volume`: terra, piante, oggetti, cielo) che esporta `mondo`: lo si trova dal nome della cartella. Se c'è un fuoco, la regia passa `lume`: il chiarore sta fermo nel mondo, e ogni figura è chiara dalla parte del fuoco da qualunque lato la si guardi. Il fuoco non fa ombre lunghe: solo il buio sotto la pancia.

Si evita, finché i pupazzi non crescono: Zara molto vicina vista da dietro (l'orecchio si sforma) e una testa scura girata oltre il profilo.

## Quando no

Un luogo dipinto a strati regge fino a pochi gradi di giro. Se la scena non **ha bisogno** di girare attorno a qualcuno (uno stacco e un campo largo
dicono la stessa cosa), resta sul luogo dipinto: è più bello, e non costa niente. In volume si fanno pochi luoghi, dove due si fronteggiano o
si trovano. Prati, neve, pietre e buio vengono bene; folle, case e acqua coi riflessi no, per ora.

## Un personaggio prima di salire sul set

Porta con sé i suoi dati in `cast/<nome>/set.ts`, che esporta `set` (tipo `SulSet`, in `cel/set/corpo.ts`): quanto è grande, dove ha la testa, le palle del
corpo per l'ombra, e se cammina la sua andatura. La regia passa a `proietta` quelli di chi c'è (`corpi: { rocco: diRocco, … }`), e gli stessi vanno a `soggetto(diRocco, …)`.
Chi non ce l'ha non sale: `proietta` si ferma e dice quale file manca.

Passa dal banco: fermo, con la vista che gli gira attorno mezzo grado per fotogramma. Se un pezzo scatta, lì il pupazzo non sa ancora girare.

```bash
CHI=bufalo npm run cartone:cel -- --prova cartoni/cel/prove/giro/banco.ts --larghezza 960
python3 cartoni/cel/prove/giro/scatti.py
```

`CHI` è la cartella in `cast/`; `SCALA=1.5` ingrandisce chi è piccolo (Zara ce l'ha già). `scatti.py` esce con errore se lo scatto più forte supera
**25**. La soglia viene da sei personaggi, il 23/12/2026: Rocco 15 e Zara 19, sistemati e guardati; bufalo 35, orso 47, mastino 104 e
Cervara 173, da sistemare. Misura quanto cambia il grigio: su un pupazzo molto scuro, come il bufalo, uno scatto pesa meno, quindi l'elenco si guarda anche sotto soglia.

I segni che spariscono dietro il corpo svaniscono (`affiora`), i pezzi che si scambiano di posto passano piano (`passa`): sono in
`cartoni/cel/motore/passaggio.ts`. La prova completa del set è `cartoni/cel/prove/giro/set.ts`.
