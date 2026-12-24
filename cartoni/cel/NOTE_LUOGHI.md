# Note sui luoghi, per chi gira

Una riga per luogo, con quello che serve sapere prima di metterci la camera. Le misure e i punti
dove stanno le cose sono **esportati** dal file del luogo (`cartoni/cel/luoghi/<nome>/index.ts`):
si importano, non si ricopiano a mano.

Esempi in movimento, da copiare: `luoghi/forterocca/prova.ts` (ep05-ep08) e `luoghi/aperto/prova.ts`
(ep09-ep12). Per esempio `RIPRESA=nuvola npm run cartone:cel -- --prova cartoni/cel/luoghi/aperto/prova.ts`.

## Le luci dei luoghi di montagna e di città

Stanno in `luoghi/forterocca/comune/fuochi.ts`. Ognuna va col suo `fondale`:

| Luce | Fondale | Quando |
|---|---|---|
| `LUCE_TORCE` | `notteLuna` | notte coi fuochi accesi |
| `LUCE_GELO` | `albaLavata` | mattina di brina, senza sole |
| `LUCE_ALBA_ROSA` | `tramonto` | alba rosa |
| `LUCI.albaLavata` | `albaLavata` | giorno d'inverno, neve |

La brina e i tetti bianchi della città si dipingono da soli con i fondali `notteLuna`,
`notteTempesta`, `albaLavata` e `albaFredda`. Col `giorno` la città è asciutta.

## `meteo.piena` (0 → 1): non solo acqua

In questi luoghi `piena` muove la cosa che cambia nella scena. Si anima piano, con `liscio`.

| Luogo | Che cosa fa |
|---|---|
| `argine` | l'acqua che entra dalla breccia |
| `fuochi_alti` | il fuoco che cala |
| `aperto_campo` | il fuoco che diventa brace |
| `anguicorte_cerchio` | la brina che si ritira attorno alle zampe |
| `anguicorte_alto` | le ombre dei mastini che prendono posto, una dopo l'altra |
| `anguicorte_mercato_grande` | le grate dei due varchi che scendono |
| `anguicorte_varco` | la riga di luce che avanza; a **0.5** taglia il varco esattamente a metà |
| `valico` | i solchi della frenata nel cerchio |

## Gli inserti

| Inserto | Dove | Come |
|---|---|---|
| `crollo` | `conca_molo_vuoto`, piano "dietro" | `u` 0→1 il molo si siede in acqua; agli estremi è uguale a `conca_molo` e `conca_molo_rotto`. Con `nuovo` e `fatti` 0→1 lo rimonta |
| `lumi` | `torri`, `forterocca_porta`, i campi | `accesi` conta i fuochi, uno alla volta. Torri: `TORRI.vicine` e `TORRI.lontane` (il punto è `.lume`), piano "lontano" con `P_VICINE` / `P_LONTANE`. Porta: `FINESTRE` |
| `cerchietto` | `abbeveratoio` (`SEGNO`), `guado_piccolo` (`SEGNO`) | `fatto` 0→1: il cerchio che si traccia |
| `capovolta` | `anguicorte_soglia` (`che: "nuvola"`), `anguicorte_lastra` (`che: "lastra"`), piano "dietro" | `giro` 0→1: si gira tutto il quadro. Camera ferma al centro (`LATO / 2`), z da 0,78 in su. Sulla lastra `segni` 0→1 fa uscire le spirali |
| `orme` | `valico_alto`, piano "dietro" | `entrano`, `escono` 0→1; `zara: false` se è passato solo Rocco |

## Ep05-ep08

* **Forterocca**: `forterocca` (da fuori), `forterocca_porta`, `forterocca_piazza`, `forterocca_mercato`, `forterocca_dentro`, `forterocca_tana`, `forterocca_pozzo`.
* **La Conca e l'Orlo**: `conca_molo`, `conca_molo_rotto`, `conca_molo_vuoto`, `conca_molo_nuovo`, `conca_ferma`, `conca_gelata`; `orlo`, `orlo_ciglio`, `orlo_mercato`, `orlo_piombo`.
* **L'Argine**: `torri`, `argine`, `argine_via`, `argine_via_chiuso` (la stessa Via, con la diga già richiusa), `argine_vecchio`, `argine_dente`, `argine_chiave`, `argine_chiuso`, `neve_antica`. In `argine` Rocco a x 3120, y 1300 ha il corno davanti all'incastro (`INCASTRO`).
* **La salita**: `salita_pietre` (`TAPPE`), `canalone`, `fuochi_alti`, `pietre_incise`, `pietre_incise_lastra`. Nel `canalone` Rocco sta a `SALTO.x`, `SALTO.gradino`, con la schiena pari agli orli. In `pietre_incise` i due stanno a `DISPARTE`; chi passa sul sentiero va a `SENTIERO`, con `P_SENTIERO`.
* Non ci sono primi piani dedicati della pietra chiave e del sassolino piatto: si chiedono al reparto luoghi, se servono.

## Ep09

* `aperto` (la prima vista), `aperto_via` (sulla Via), `aperto_crocevia`, `aperto_campo` (la sera dei carichi).
* `abbeveratoio`: la lastra coi conti; il cerchio piccolo si traccia a `SEGNO`.
* `gran_guado`: `RIVE.nord` e `RIVE.sud` sono i bordi dell'acqua, il falco si posa in cima a `PALO`. `gran_guado_alto` è lo stesso visto da sopra, con la colonna che cammina e il `NODO`.
* `guado_piccolo`: il ruscello, con la lastra dei `TAGLI`.

## Ep10

* `anguicorte`: la città dalla Via. Con `meteo.nebbia` a 1 non si vede, a 0.3 è scoperta. `ULTIMA` è l'ultima pietra della città: a sinistra selciato, a destra terra.
* `anguicorte_porta`: la porta nord (`VANO`).
* `anguicorte_mercato`: il mercato vecchio. `MURO` è dove sta ferma Zolla, `RAMI` dove si posano le gazze, `MEZZA` la mezza spirale, `CREPA` la crepa che fuma, `CERCHIO` le pietre lise.
* `anguicorte_crepa`: la crepa da vicino; la punta del corno va a `BOCCA`. `anguicorte_cerchio`: il cerchio dall'alto, le tre zampe a `ZAMPE`. Le lastre sono in `anguicorte/comune/lastre.ts`: due stanno ferme al loro posto, quella delle tre zampe e quella che Rocco tocca in ep10 s06 e s21.
* `anguicorte_vie`: la strada lunga che sale, da `SOGLIE[0]` a `PALAZZO`. I due primi piani sono `anguicorte_soglia` e `anguicorte_lastra`.

## Ep11

* `anguicorte_carichi`: il campo col gelo; loro stanno sotto il `TELO`, e guardano da `TELO.falda`. `anguicorte_telo` è da dentro: le `FESSURE` sono buchi veri, chi passa fuori si mette nel piano "lontano".
* `anguicorte_alto`: le strade a imbuto, dall'alto.
* `anguicorte_mercato_grande`: la corte sta sul bordo a `LOGGIA.piano`, il falco su `PALO`, Zara ferma ai `SACCHI`.
* `anguicorte_ombra`: Aspide, il ripiano con le scaglie; la prossima va a `PROSSIMA`. I graffi non sono lettere.
* `anguicorte_varco`: il posto di blocco. Tacca sta a `REGISTRO`; `rigaDiLuce(piena)` dice a che x cade la luce.
* `anguicorte_lontana`: la città dietro, e il posto di blocco piccolo a `BLOCCO` (piano "lontano", `p` 0.6, figure a scala 0.3 circa). Il tramonto di s19 si gira in `anguicorte`.

## Ep12

* `valico`: accucciati a `RIPARO`, il masso è subito a destra. Nel `CERCHIO` Rocco sta a `CERCHIO.rocco`, il Mastino a `CERCHIO.mastino`. Si passa dal `TAGLIO`.
* `valico_alto`: il cerchio da sopra, con l'inserto `orme`.
* `piana`: la discesa, da sinistra a destra: la neve finisce a `FINE_NEVE`, la piana vuota comincia a `PIANA`.
* `gran_fiume`: il canneto si apre tra `APERTURA.da` e `APERTURA.a`. L'ultima inquadratura del film è la ripresa `fine` della prova: fondale `notteLuna`, camera quasi ferma.

## Il terreno (`suolo`), per le scene con `peso: true`

Ogni luogo dice già di che cosa è fatto, punto per punto; chi non dice niente è pietra, legno o ghiaia, cioè duro.

* **Erba**: i luoghi della Soglia, il Vespro, l'Altura, le Coppelle, i prati attorno alle strade. Strade, sentieri e pietre
  larghe sono duri anche in mezzo all'erba.
* **Neve**: l'argine, le torri, il valico (nel cerchio è battuta e cede poco), l'inizio della `piana`. Ai lati di `argine_via`
  c'è neve, sulla strada no.
* **Acqua bassa**: il `gran_guado` tra le due rive, il `guado_piccolo`, il varco di `rive_basse`.
* I luoghi visti dall'alto non dicono niente: lì le ombre sotto le zampe non hanno senso.
* Chi sta in barca o su un masso: `appoggia` sull'attore, come dice `docs/PESO.md`.

## Dove si posa la zampa (`terra` e `tratti`)

`terra(x)` è la quota dipinta davvero, in pixel del mondo, sulla linea dove si cammina. `tratti` dice dove una zampa si può posare: tra un tratto e l'altro c'è il vuoto. È la stessa geometria per il peso e per la camera a 360 gradi, che ci aggiunge solo la profondità.

* Senza `tratti` il terreno è tutto buono. Li hanno `rivalba` (passerelle e sassi), `vespro_molo` e `rivalba_molo` (assi, un sasso, la riva), i `conca_molo*` (banchina e assi; in `rotto` resta la prima campata), `forterocca_piazza` (i due gradini della pedana), `canalone` (gli orli e il gradino).
* `orlo(x)` (facoltativo) è il bordo davanti: oltre, l'ombra non cade. Lo hanno i moli e le passerelle di `rivalba`.
* Le passerelle non sono tirate col righello: cedono qualche pixel tra un palo e l'altro. Chi ne dipinge una nuova passa la stessa `assiVive(…)` a `passerella({ giu })` e alla `terra`.
* `rive_basse`: la `terra` è la cima dell'argine, che nel varco scende al fondo. Chi è nell'acqua vuole `appoggia: false`, come chi sta in barca.
* `forterocca_piazza`: la `terra` non ha profondità. Chi attraversa la piazza davanti alla pedana ci salirebbe sopra: `appoggia: false`, oppure una strada che non le passa davanti.
* Dopo aver messo in scena una camminata: `npx tsx cartoni/cel/gira.ts --episodio epNN --scena sXX --sonde --terreno`. «Regge sul vuoto» vuol dire che lì sotto non c'è dipinto niente.

## Gli oggetti (`inserti/`), dati e misure

Si mettono tra le `cose` dell'inquadratura. Dove non è detto altro `(x, y)` è il centro, `gira` è in radianti e
`s` o `scala` vale 1. Chi cade o scivola lo muove la regia, scrivendo `x`, `y` e `gira` in funzione del tempo.

**Ep05**

* `cestino {x, y, w, gira, piena, seme}`: `(x, y)` è il centro del fondo; `piena` è "pesce", "corde", "castagne" o "niente" (vuota: si vede la bocca, anche quando rotola).
* `travetto {x, y, lunga, gira, seme}`.
* `palo_steso {x, y, lunga, seme}`: `y` è dove tocca terra; di suo è lungo 1900, come il palo maestro in piedi.
* `sassetto {x0, y0, punti, u}`: `u` sono i **secondi dal lancio**. Tocca a 0,62, a 1,12 e a 1,51 (`tocca(i)`, per i
  suoni), all'ultimo punto affonda. Lasciar correre `u` altri 5 secondi: i cerchi si allargano e finiscono da soli.
* `cordoncino {x, y, scala, su, vento}`: `(x, y)` è dove è legato. "polso" gira attorno a una zampa larga circa 150
  a scala 1, che va messa sotto; "maniglia" porta con sé l'anello di ferro; "palo" sta su un palo largo 190.

**Ep07 e ep08**

* `pietra_dritta {x, y, s, gira}`: 420 per 300.
* `funi {tratti: [[x1, y1, x2, y2], …], curve: [[[x, y], …], …], tesa, grossa}`: ogni voce di `curve` è una corda sola che passa per più punti, senza giunture (una cinghia attorno a un corpo); `puntoFune(tratto, u, tesa, t, n)` dice dove passa la corda, per le zampe.
* `mucchio {x, y, quante, s}`: `y` è la terra. Il pezzo dopo la virgola fa scendere la prossima pietra al suo posto.
* `fascia {x, y, s, posa}`: su `PIANO.fascia` di `pietre_incise_lastra`.
* `nodo_vecchio {x, y, s, sciolto, corda}`: su `PIANO.nodo`. `corda` da 0 a 1 in cinque o sei secondi: prima arriva la
  corda da sinistra, poi due giri che passano davanti e dietro, poi il capo di traverso, poi stringe.

**Ep06**

* `sacco {x, y, scala, gira, aperto, dentro, lampo, dallalto, ombra}`: `(x, y)` è dove poggia, largo 200 e alto 250. Le tre
  sono uguali. `ombra: false` quando è in aria o su qualcosa. Con `dallalto` `(x, y)` è il centro: per `SACCHE`, scala 0.6.
* `slitta {x, y, scala, gira, carico}`: lunga 720, guarda a destra. `carico` da 0 a 1 ci mette sette sacche, una alla volta.
* `castagne {x, y, u, quante, seme}`: `u` sono i secondi da quando toccano terra, prima di 0 cadono; dopo tre sono ferme.
* `scaglia {x, y, scala, lampo}`: larga 150, il nido di foglie 420. `lampo` da 0 a 1 in circa un secondo.
* `pedina {chi, x, y, gira, scala, seme}`: con `gira` 0 guardano a destra. `seme` cambia chi è la "gente".

**Ep09 e ep10**

* `zampe_alto {chi, x, y, angolo, alza, preme, scala}`: come `zampa`; `chi` è "rocco", "zolla" o "proboscide".
* `dallalto {chi, x, y, gira, scala}`: le stesse figure di `pedina`, con l'ombra corta. Rocco è lungo 330.
* `nodo_piatto {x, y, fatto, scala}`: a metà strada la corda fa una piega a V. Meglio passarci in fretta, o con le zampe sopra.
* `rotolo {x, y, scala, arrotola, perso}`: `perso` fa scendere cinque rotoli da lavoro, due dietro e tre davanti.

**Ep11 e ep12**

* `firme {x, y, scala, che, fatto}`: largo circa 120. `puntaFirma(che, fatto)` dice dov'è la punta, per lo stilo.
* `stilo {x, y, angolo, scala}`: `(x, y)` è la punta, lungo 230; con `angolo` 0 il manico è in su.
* `scaglia_cera {x, y, scala, fatto, punta}`: alta 560. Non si chiama `scaglia` perché quella è la verde di ep06.
* `basto {x, y, scala, giu}`: `scala` è la stessa dell'attore mulo.
* `sbuffo {x, y, u, grande, verso}`: `u` in secondi dall'urto, dura tre secondi.

**Ep10, aggiunti dopo**

* `fascio_erba {x, y, scala, gira}`: `(x, y)` è il suo mezzo, a terra; largo 220, le punte a destra.
* `filo_fumo {x, y, alto, largo, forza}`: il fiato della crepa. Con `forza` cresce, da niente a pieno.
* `coda_serpe {x, y, u, scala}`: su `anguicorte_lastra` al centro del luogo, `u` da 0 a 1 in sei o sette secondi. Il corpo sale
  oltre il bordo alto del quadro, così la testa non si vede mai: la camera deve stare a z 0,8 o più vicina.
* `canne {…, acqua: true}`: quando stanno nell'acqua, col riflesso e un cerchio al piede.
