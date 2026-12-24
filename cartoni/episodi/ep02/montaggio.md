# ep02 — Il regno senza riflesso · il montaggio

> Le inquadrature e le parole sono in `adattamento.md`.
> Obiettivo di `cartoni/film/ritmo.md`: 6:40, quieto; punto alto s17, «Cosa portate?»; si respira in s06, la ninna-nanna.

## I gruppi di regia

Ogni gruppo ha un file comune in `cel/`: dove stanno tutti, la luce, le pose di partenza.

| Gruppo | Scene | Luogo | Che cosa si deve sentire |
|---|---|---|---|
| Arrivo | s01-s04 | il lago nella nebbia, la riva | il mondo è pieno, e nessuno li guarda davvero |
| Notte | s05-s07 | la tana di canne | il riparo; la canzone è il posto più caldo dell'episodio |
| Molo | s08-s12 | il masso del Custode, il molo basso | tanti musi quasi uguali, e lei più sola; Rocco fa ridere |
| Lago | s13-s23 | la barca in mezzo all'acqua | si sta fermi; poi qualcuno guarda che cosa porta |
| Approdo | s24-s28 | la lingua di sassi | più leggeri di prima |

## I passaggi

Regola in `docs/REGIA_FILM.md`, «I passaggi». La prima parola viene almeno 0,3 s dopo la fine dello sfumato.

| Entra | Come | Perché |
|---|---|---|
| s01 | nero, la folaga si sente già | comincia l'episodio |
| s02, s03 | dissolvenza 2 s | dall'acqua al ciglio, dal ciglio alla riva |
| s05 | nero 2,6 s | finisce il giorno |
| s07 | dissolvenza 1,5 s | da dentro a fuori la tana |
| s08 | nero 2,6 s | passa la notte |
| s09 | dissolvenza 1,5 s | dal masso al molo |
| s12 | dissolvenza 1,5 s | dal riflesso alla barca |
| s13 | dissolvenza 2 s | dal molo al lago aperto |
| s23 | dissolvenza 2 s | la luce si scalda |
| s24, s26, s28 | dissolvenza 2 s | l'approdo, il tramonto, la sera |
| s20 | dissolvenza 1 s | un ricordo: la riva piena di musi |
| le altre | stacco | stesso posto, stessa luce |

## I silenzi da tenere

- s06: la canzone intera, senza parole sopra.
- s16-s17: finito il remo sul legno non c'è musica; dopo «Ma via, lì, non esisteva.» almeno tre secondi senza una voce.
- s19: lo sguardo di Brénta sulla corda, prima di «Poi guardò Zara».
- s22: dopo «Grazie», le due restano a guardarsi.

## Gesti che cadono su un rumore

Se una voce si rifà e cambia durata, questi punti si rimisurano sull'audio finito: il rumore sta nel copione, il gesto nella scena.

| Scena | Rumore | Gesto |
|---|---|---|
| s09 | i due colpetti | la zampa di Brénta sul bordo |
| s12 | la zampa sul legno; la barca che cede e s'inclina | Zara che atterra; Rocco che saggia, due volte; poi il dondolio |
| s13 | lo schiocco dell'acqua | il tuffo del martin pescatore |
| s21 | la zampa sulla corda | lo strappo, su «colpetto secco» |
| s23 | i due colpetti; il legno | Brénta sul bordo; le zampe di Zara che lo sentono |

## Il colore

La mappa del film (`docs/COLORI_FILM.md`) con tre cose dell'episodio, scritte in `cel/vespro.ts` e nelle scene:

- **L'alone del sole è quello della mappa**: ora il motore lo tiene dietro alle figure, e Zara resta arancione anche all'alba e al tramonto.
- **Il colore se ne va coi remi** (s16), non con lo stacco; nel silenzio non scende sotto 0,82, così lei resta arancione.
- **Torna con «la solitudine se ne andò»** (s20), prima del nodo.

## Il secondo giro

| Che cosa | Dove |
|---|---|
| volti (`recita`), peso, coda che resta indietro | tutte; un gesto con un nome solo dove una parola cambia qualcosa |
| il salto col motore (`salta`, `posaSalto`) | s12: atterra a poppa, e Brénta si vede sempre |
| Rocco tagliato a metà di un occhio: o tutto o solo la schiena | s14, s16-s20, s22, s23 |
| restano in quadro tutti e due quando si parla a tutti e due | s19, s22, s25 |
| i due vanno via avvicinandosi, e le zampe di Zara non scivolano | s26 |
| lo scafo visto da dietro | s14, corretto nell'inserto barca |
| dal critico: Rocco che dorme senza la nuvoletta del fiato | s05, s06, s07 |
| dal critico: nessuna lince dietro il muso di Zara | s04 |
| dal critico: Zara sul molo vista dal lago, e il muso che sfuma nel suo riflesso allo stesso posto | s11 (prima era il molo dall'alto) |
| le zampe posate sul terreno (`terreno`) | s02, s04, s12 |
| la vita dietro (`popola`), senza il fumo dove sta accanto a un muso: di notte pareva il fiato di Rocco | tutte; senza fumo s05, s06, s07, s24, s25 |
| Rocco che scende: le zampe di dietro restano sul legno, non sotto lo scafo | s24 |
| sul molo nessuno fuori dalle assi, e i musi staccati | s10, s12 |

In barca Brénta, Zara e Rocco hanno `appoggia: false`: il pelo dell'acqua è vicino alla loro `y`, e il motore li crederebbe a terra.
