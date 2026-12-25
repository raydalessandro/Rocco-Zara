# 05 — Innovazioni

> Capacità nuove rispetto allo stato precedente del motore, una scheda ciascuna. Forma e significato degli stati: `docs/CUSTODE_EVOLUZIONE.md`.
> I conteggi d'uso sono file di episodio su `main` al commit osservato (00). IN_PRODUZIONE vuol dire «usata nel film», non «senza difetti».

| Scheda | Nome | Stato |
|---|---|---|
| RZ-001 | Cartone in codice, prima versione a SVG | SUPERATA |
| RZ-002 | I tempi seguono le voci | IN_PRODUZIONE |
| RZ-003 | La regia è una funzione del tempo, il fotogramma è fatto di soli dati | IN_PRODUZIONE |
| RZ-004 | Disegno a inchiostro da cartone dipinto | IN_PRODUZIONE |
| RZ-005 | Il motore non conosce la storia: scoperta per nome e confine controllato | IN_PRODUZIONE |
| RZ-006 | Ripresa per scena con impronta | IN_PRODUZIONE |
| RZ-007 | Ventiquattro disegni al secondo | IN_PRODUZIONE |
| RZ-008 | Luce con un nome e mappa dei colori del film | IN_PRODUZIONE |
| RZ-009 | Grammatica delle inquadrature per emozione | IN_PRODUZIONE |
| RZ-010 | Recitazione dei volti sopra la regia | IN_PRODUZIONE |
| RZ-011 | Peso: ombre di contatto e suolo che cede | IN_PRODUZIONE |
| RZ-012 | Le zampe conoscono il terreno | IN_PRODUZIONE |
| RZ-013 | Le sonde: i salti si trovano senza girare | IN_PRODUZIONE |
| RZ-014 | I passi suonano quando la zampa tocca | IN_PRODUZIONE |
| RZ-015 | Il salto con un peso | IN_PRODUZIONE |
| RZ-016 | Inerzia della coda | IN_PRODUZIONE |
| RZ-017 | Gli arti nascono dal corpo | IN_PRODUZIONE |
| RZ-018 | Dettagli che affiorano invece di scattare | IN_PRODUZIONE |
| RZ-019 | Scheda e firma di ogni personaggio | IN_PRODUZIONE |
| RZ-020 | Vita sullo sfondo | IN_PRODUZIONE |
| RZ-021 | Set a 360 gradi con figure disegnate | IN_PRODUZIONE |
| RZ-022 | Officina: più scene insieme, a pezzi, tra più macchine | IN_PRODUZIONE |
| RZ-023 | Set più svelto e identico, con la prova che lo dice | VALIDATA |
| RZ-024 | Il film come un'opera sola | IN_PRODUZIONE |
| RZ-025 | Un altro film coi motori che ci sono | VALIDATA |
| RZ-026 | La ripresa della voce la sceglie un riconoscitore | IN_PRODUZIONE |
| RZ-027 | Il secondo cancello: l'adattamento | IN_PRODUZIONE |
| RZ-028 | Reparti: un file, un padrone | IN_PRODUZIONE |
| RZ-029 | Disegno in volume | SPERIMENTALE |

## RZ-001 — Cartone in codice, prima versione a SVG

- **Identificativo univoco**: RZ-001
- **Data e commit di riferimento**: 2026-09-26, `ae9c4ea` (PR 52)
- **Problema originario**: dalla prosa illustrata a un cartone animato senza generatori di immagini o video: stessi dati, stesso cartone
- **Soluzione implementata**: palco a parallasse, pupazzi e luoghi in SVG, un copione per episodio, Chromium che fotografa ogni istante, ffmpeg che mette in fila
- **File e componenti coinvolti**: `cartoni/motore/`, `cartoni/cast/`, `cartoni/luoghi/`, `cartoni/scene/`, `cartoni/player/`, `cartoni/render/gira.mjs`
- **Dipendenze**: Chromium, Playwright, ffmpeg, esbuild
- **Risultati osservati**: quattro episodi girati (ep01-ep04, PR 53-63); poi «palco vivo» (PR 64) e pupazzi e camera vivi (PR 65)
- **Evidenza sperimentale**: circa 150 ms a fotogramma, un episodio in 8-10 minuti con 2 lavoratori (`cartoni/README.md`; non rimisurato dal custode)
- **Limiti e compromessi**: tratto uniforme da grafica vettoriale; un episodio si rigira tutto anche per una scena sola
- **Specificità rispetto all'opera**: bassa: i pupazzi sono dell'opera, il palco no
- **Potenziale di generalizzazione**: basso per l'immagine; montaggio, didascalie, tempi e audio sono invece passati al motore nuovo
- **Prerequisiti per il trasferimento**: non rilevato: nessuno chiede di portarla altrove
- **Test necessari per verificare il trasferimento**: `test/cartoni.motore.test.ts`, `test/cartoni.episodi.test.ts`
- **Stato di maturità**: SUPERATA

Superata da RZ-004 e RZ-006 per l'immagine. Il codice è ancora nella repo (vedi 06, «Due motori»).

## RZ-002 — I tempi seguono le voci

- **Identificativo univoco**: RZ-002
- **Data e commit di riferimento**: 2026-09-26, `ae9c4ea` (PR 52)
- **Problema originario**: secondi scritti a mano nel copione: ogni voce cambiata rompeva bocche, tagli e rumori
- **Soluzione implementata**: le riprese danno le durate; il copione si allunga o si stringe di conseguenza; la bocca è una cifra 0-9 ogni 40 ms ricavata dalla registrazione; la regia si aggancia alle battute, non ai secondi
- **File e componenti coinvolti**: `cartoni/motore/voce.ts` (`conVoce`, `boccaRipresa`), `cartoni/motore/montaggio.ts`, `cartoni/render/narra.ts`, campo `battute` di `Istante` in `cartoni/cel/motore/contratti.ts`
- **Dipendenze**: le riprese registrate, tenute in git accanto all'episodio
- **Risultati osservati**: le voci definitive hanno sostituito quelle vecchie negli episodi già girati senza riscrivere le regie (PR 84)
- **Evidenza sperimentale**: `test/cartoni.motore.test.ts`, `test/cartoni.episodi.test.ts`
- **Limiti e compromessi**: quando arrivano le voci le pause si stringono e un taglio può scendere sotto il secondo: va riletto a mano; senza voci registrate la regia che cerca una parola si ferma
- **Specificità rispetto all'opera**: nessuna
- **Potenziale di generalizzazione**: alto: vale per qualunque film parlato
- **Prerequisiti per il trasferimento**: una ripresa per battuta con durata e bocca; una regia che legge le battute
- **Test necessari per verificare il trasferimento**: sostituire una voce con una più lunga e controllare che gesti, bocca e rumori restino agganciati
- **Stato di maturità**: IN_PRODUZIONE

## RZ-003 — La regia è una funzione del tempo, il fotogramma è fatto di soli dati

- **Identificativo univoco**: RZ-003
- **Data e commit di riferimento**: 2026-12-23, `b84ab39` (PR 68)
- **Problema originario**: nella prima versione disegno e regia stavano insieme: non si potevano controllare, confrontare o dividere senza girare
- **Soluzione implementata**: `Regia` è una funzione pura dell'istante e dà un `Fotogramma` serializzabile; solo dopo una pagina in Chromium lo dipinge; il caso è sempre seminato
- **File e componenti coinvolti**: `cartoni/cel/motore/contratti.ts`, `cartoni/cel/motore/ripresa.ts`, `cartoni/cel/motore/cinepresa.ts`, `cartoni/cel/motore/palco.ts`
- **Dipendenze**: RZ-002 per gli agganci alle battute
- **Risultati osservati**: impronte (RZ-006), sonde (RZ-013), passi sonori (RZ-014), inerzia (RZ-016) e rendering a pezzi (RZ-022) lavorano tutti sui dati, senza dipingere
- **Evidenza sperimentale**: 318 scene con la stessa impronta dopo la PR 203; `test/cartoni.cel.test.ts`
- **Limiti e compromessi**: ciò che dipende dal passato (molle, passi) va ricalcolato da una finestra di fotogrammi precedenti
- **Specificità rispetto all'opera**: nessuna
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: nessun `Math.random`, `Date` o orologio nella regia e nei disegni
- **Test necessari per verificare il trasferimento**: girare la stessa scena due volte, e a pezzi in ordine diverso, e confrontare i byte
- **Stato di maturità**: IN_PRODUZIONE

L'indipendenza dall'ordine era dichiarata ma non era vera sul set con lo sfondo sfocato fino alla PR 211: vedi RZ-023.

## RZ-004 — Disegno a inchiostro da cartone dipinto

- **Identificativo univoco**: RZ-004
- **Data e commit di riferimento**: 2026-12-23, prova `1187f8a`, moduli `b84ab39` (PR 68)
- **Problema originario**: l'SVG dava figure piatte; si voleva l'aspetto di un disegno animato dipinto a mano
- **Soluzione implementata**: volumi come guscio di cerchi, contorno a spessore variabile, una sola ombra netta ottenuta sottraendo la sagoma spostata, pelo e strisce fissati alla pelle con tre assi, fondi a pennellate dipinti una volta
- **File e componenti coinvolti**: `cartoni/cel/motore/{inchiostro,pittura,numeri,palco}.ts`, `cartoni/cel/attrezzi/`
- **Dipendenze**: canvas 2D del browser
- **Risultati osservati**: dodici episodi, 36 cartelle di personaggi, 82 di luoghi
- **Evidenza sperimentale**: il film consegnato sul commit `0280a49`; Ray il 23/12/2026 sulla prova del set: «tecnicamente per ora va bene»
- **Limiti e compromessi**: ogni personaggio è codice disegnato a mano: cast e luoghi pesano più del doppio dei motori; visti dall'alto gli animali diventano sagome piatte (F22); nessuna figura umana
- **Specificità rispetto all'opera**: media: gli attrezzi sono comuni, la gamma di forme è da animali
- **Potenziale di generalizzazione**: medio: contorno, ombra e pennellate servono a qualsiasi film disegnato; le persone vogliono altro
- **Prerequisiti per il trasferimento**: canvas 2D; uno stile che accetti contorno e ombra netta
- **Test necessari per verificare il trasferimento**: un personaggio nuovo guardato da otto lati (RZ-019)
- **Stato di maturità**: IN_PRODUZIONE

## RZ-005 — Il motore non conosce la storia: scoperta per nome e confine controllato

- **Identificativo univoco**: RZ-005
- **Data e commit di riferimento**: 2026-12-23, scoperta `b84ab39` (PR 68), controllo `e48e813` (PR 103)
- **Problema originario**: un motore che nomina personaggi e luoghi si può usare una volta sola
- **Soluzione implementata**: personaggi, luoghi, oggetti e scene si trovano dal nome della cartella, senza registro; un test cerca nelle cartelle del motore i nomi della storia
- **File e componenti coinvolti**: `cartoni/cel/gira.ts`, `test/cartoni.confine.test.ts`
- **Dipendenze**: nessuna
- **Risultati osservati**: ha reso possibile RZ-025
- **Evidenza sperimentale**: `test/cartoni.confine.test.ts` (2 test)
- **Limiti e compromessi**: alcune prove in `cartoni/cel/prove/` importano ancora personaggi e il test non le guarda; restano della storia `cartoni/audio/temi.ts`, `cartoni/cel/inquadrature/teste.ts` e quattro file di `cartoni/cel/vita/`
- **Specificità rispetto all'opera**: nessuna
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: una convenzione di cartelle: `cast/<id>/index.ts`, `luoghi/<id>/index.ts`, `inserti/<id>.ts`, `episodi/<ep>/cel/<scena>.ts`
- **Test necessari per verificare il trasferimento**: girare una storia finta senza toccare il motore (`test/cartoni.nuovo.test.ts`)
- **Stato di maturità**: IN_PRODUZIONE

## RZ-006 — Ripresa per scena con impronta

- **Identificativo univoco**: RZ-006
- **Data e commit di riferimento**: 2026-12-23, `b84ab39` (PR 68)
- **Problema originario**: girare un episodio intero per ogni ritocco costava decine di minuti
- **Soluzione implementata**: l'unità è la scena; ognuna porta l'impronta (sha256 dei dati e dei disegni che usa) e si rigira solo se cambia; `--confronta` tiene la scena se sono cambiati i disegni ma non l'immagine
- **File e componenti coinvolti**: `cartoni/cel/gira.ts`, `cartoni/cel/officina.ts`
- **Dipendenze**: RZ-003; esbuild per sapere quali disegni usa una scena
- **Risultati osservati**: si ritocca una scena senza rigirare l'episodio; un render interrotto riprende da dov'era
- **Evidenza sperimentale**: 309, 285 e 318 impronte invariate contate nelle PR 203-205
- **Limiti e compromessi**: un file comune toccato fa cadere tutte le impronte che lo usano; `--confronta` guarda due fotogrammi al secondo e può non vedere un cambiamento più breve di mezzo secondo
- **Specificità rispetto all'opera**: nessuna
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: scene fatte di dati serializzabili e un elenco dei file da cui dipende il disegno
- **Test necessari per verificare il trasferimento**: toccare un commento, un disegno e un dato: devono dare rispettivamente nessun, un possibile e un sicuro nuovo giro
- **Stato di maturità**: IN_PRODUZIONE

L'idea di girare per scena è di Ray (23/12/2026).

## RZ-007 — Ventiquattro disegni al secondo

- **Identificativo univoco**: RZ-007
- **Data e commit di riferimento**: 2026-12-23, `0c2b03d` (PR 72)
- **Problema originario**: i disegni andavano a 12 al secondo: un fotogramma su due era identico al precedente e il movimento scattava
- **Soluzione implementata**: una costante sola, `DISEGNI`, per tutta la saga
- **File e componenti coinvolti**: `cartoni/cel/motore/ripresa.ts`
- **Dipendenze**: RZ-003
- **Risultati osservati**: movimento continuo; il tempo di render non è cambiato
- **Evidenza sperimentale**: confronto descritto nella PR 72
- **Limiti e compromessi**: si perde il passo «a due» dell'animazione disegnata a mano, che qualcuno può volere
- **Specificità rispetto all'opera**: media: è una scelta di gusto
- **Potenziale di generalizzazione**: alto come parametro
- **Prerequisiti per il trasferimento**: una sola costante letta da tutti
- **Test necessari per verificare il trasferimento**: contare i fotogrammi uguali consecutivi in una scena in movimento
- **Stato di maturità**: IN_PRODUZIONE

## RZ-008 — Luce con un nome e mappa dei colori del film

- **Identificativo univoco**: RZ-008
- **Data e commit di riferimento**: 2026-12-23, luci `b84ab39` (PR 68), saturazione PR 127, mappa `54ca05e` (PR 129)
- **Problema originario**: scene vicine sembravano di ore diverse, e un film di 78 minuti rischiava di essere piatto
- **Soluzione implementata**: sette luci con un nome che cambiano insieme figure e fondo; una mappa di 110 blocchi dà a ogni tratto del film luce, tinta e passo
- **File e componenti coinvolti**: `cartoni/cel/motore/luci.ts`, `cartoni/film/colori.ts`, `docs/COLORI_FILM.md`
- **Dipendenze**: RZ-004
- **Risultati osservati**: 146 file di scene leggono la luce dalla mappa
- **Evidenza sperimentale**: `test/cartoni.film.test.ts`; il giudizio sull'effetto è a occhio
- **Limiti e compromessi**: l'ombra che scurisce solo la figura e non il prato attorno si legge come errore di colore (F1); le luci sono poche e tarate su questi luoghi
- **Specificità rispetto all'opera**: alta per i colori scelti, bassa per il meccanismo
- **Potenziale di generalizzazione**: medio: la mappa come dato è riusabile, i valori no
- **Prerequisiti per il trasferimento**: luoghi dipinti in più luci; una regia di film che assegni i blocchi
- **Test necessari per verificare il trasferimento**: due scene vicine nello stesso posto affiancate in un foglio
- **Stato di maturità**: IN_PRODUZIONE

## RZ-009 — Grammatica delle inquadrature per emozione

- **Identificativo univoco**: RZ-009
- **Data e commit di riferimento**: 2026-12-23, `70d0fc0` (PR 115)
- **Problema originario**: le distanze si sceglievano scena per scena e molte scene non si sentivano
- **Soluzione implementata**: 17 emozioni con un nome; ognuna dà distanza, posto nel quadro, vuoto e movimento, calcolati dalla testa del personaggio
- **File e componenti coinvolti**: `cartoni/cel/inquadrature/index.ts`, `cartoni/cel/inquadrature/teste.ts`, `docs/INQUADRATURE.md`
- **Dipendenze**: misure delle teste dei personaggi
- **Risultati osservati**: 15 file di episodio importano lo strumento; gli adattamenti segnano l'emozione di ogni scena
- **Evidenza sperimentale**: `test/cartoni.inquadrature.test.ts` (5 test); prove prima e dopo approvate da Ray il 23/12/2026
- **Limiti e compromessi**: molte scene la applicano a mano, non con lo strumento; le inquadrature che mostrano le zampe possono tagliare la testa di chi è molto alto
- **Specificità rispetto all'opera**: media: l'arco di Rocco e Zara è dell'opera, le emozioni no
- **Potenziale di generalizzazione**: alto per l'elenco e il calcolo
- **Prerequisiti per il trasferimento**: una scheda «testa» per personaggio
- **Test necessari per verificare il trasferimento**: la stessa scena inquadrata con due emozioni diverse, guardata da chi non sa quale sia
- **Stato di maturità**: IN_PRODUZIONE

Sul set la stessa grammatica passa dalle mosse di `cartoni/cel/set/mosse.ts`.

## RZ-010 — Recitazione dei volti sopra la regia

- **Identificativo univoco**: RZ-010
- **Data e commit di riferimento**: 2026-12-23, `5493f50` (PR 118)
- **Problema originario**: i volti restavano fermi, soprattutto quelli di chi ascolta
- **Soluzione implementata**: `recita(regia, …)` avvolge una regia già scritta e aggiunge respiro, sguardi, palpebre e reazioni in ritardo, più gesti con un nome agganciati alle parole
- **File e componenti coinvolti**: `cartoni/cel/recitazione/index.ts`, `cartoni/cel/recitazione/gesti.ts`, `docs/RECITAZIONE.md`
- **Dipendenze**: RZ-002, RZ-003
- **Risultati osservati**: 212 file di episodio la usano; Ray il 23/12/2026: «le nuove versioni sono più naturali, scorrono meglio»
- **Evidenza sperimentale**: `test/cartoni.recitazione.test.ts` (10 test); due fermi identici al byte quando è spenta
- **Limiti e compromessi**: al momento dell'unione era stata provata coi dati su 28 scene e vista in video in una sola; `ciglio` lo disegnano solo quattro personaggi; un occhio mezzo chiuso tenuto a lungo si legge come rabbia (F23)
- **Specificità rispetto all'opera**: bassa
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: una posa con palpebre, pupille e orecchie
- **Test necessari per verificare il trasferimento**: stessa scena con e senza, in movimento, su un personaggio nuovo
- **Stato di maturità**: IN_PRODUZIONE

## RZ-011 — Peso: ombre di contatto e suolo che cede

- **Identificativo univoco**: RZ-011
- **Data e commit di riferimento**: 2026-12-23, `3366707` (PR 119), affondo delle zampe `03c7cbd` (PR 126)
- **Problema originario**: le figure galleggiavano e le zampe scivolavano
- **Soluzione implementata**: ogni zampa dichiara dove tocca; ne vengono ombra di contatto, ombra portata, correzione dello scivolamento, impronte; sei tipi di suolo, alcuni cedono
- **File e componenti coinvolti**: `cartoni/cel/motore/{peso,terreno}.ts`, `docs/PESO.md`, `appoggi.ts` dei personaggi
- **Dipendenze**: RZ-003
- **Risultati osservati**: 154 file di episodio la usano
- **Evidenza sperimentale**: `test/cartoni.peso.test.ts` (15 test); 8 fotogrammi identici al byte quando è spenta; costo: ep01 s25 da 40 a 50 s, s12 da 27 a 31 s
- **Limiti e compromessi**: non funziona con la camera che gira (là c'è un'altra ombra, RZ-021); nessun contatto tra due figure; `appoggi.ts` c'è per 20 personaggi
- **Specificità rispetto all'opera**: bassa
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: punti d'appoggio per ogni zampa e un tipo di suolo per ogni luogo
- **Test necessari per verificare il trasferimento**: `gira.ts --zampe` prima e dopo; la stessa scena su suolo duro e su neve
- **Stato di maturità**: IN_PRODUZIONE

Tentativo fallito: il primo affondo era un bordo dipinto attorno alla zampa, e sembrava un piattino staccato. La PR 126 lo ha sostituito facendo entrare la zampa nel suolo.

## RZ-012 — Le zampe conoscono il terreno

- **Identificativo univoco**: RZ-012
- **Data e commit di riferimento**: 2026-12-23, `4786581` e `08a0a05` (PR 150, 152)
- **Problema originario**: su sassi, gradini e passerelle le zampe stavano nel vuoto
- **Soluzione implementata**: i passi si pianificano per ogni taglio: ogni zampa sceglie un punto che regge, ci resta, scavalca i vuoti, e il corpo la segue; la regia dà solo la x
- **File e componenti coinvolti**: `cartoni/cel/motore/pianta.ts`, `cartoni/cel/motore/terreno.ts`, campo `tratti` di `Luogo`
- **Dipendenze**: RZ-011
- **Risultati osservati**: 128 file di episodio la chiedono
- **Evidenza sperimentale**: `test/cartoni.peso.test.ts`; 3 fermi identici al byte quando è spenta
- **Limiti e compromessi**: non è accesa dappertutto; i luoghi coi vuoti devono dichiarare i loro `tratti`; in ep01 s14 le sonde contano ancora zampe di Zara che scivolano fino a 125 px
- **Specificità rispetto all'opera**: bassa
- **Potenziale di generalizzazione**: alto per quadrupedi visti di lato
- **Prerequisiti per il trasferimento**: RZ-011 e luoghi con l'altezza del suolo
- **Test necessari per verificare il trasferimento**: `gira.ts --sonde --terreno` su un sasso, un gradino e una passerella
- **Stato di maturità**: IN_PRODUZIONE

## RZ-013 — Le sonde: i salti si trovano senza girare

- **Identificativo univoco**: RZ-013
- **Data e commit di riferimento**: 2026-12-23, `ff93724` (PR 122)
- **Problema originario**: gli scatti di una figura si vedevano solo guardando il video finito
- **Soluzione implementata**: si confrontano i punti del corpo tra due fotogrammi di dati e si segnala chi si sposta troppo; gli strappi voluti si dichiarano
- **File e componenti coinvolti**: `cartoni/cel/motore/sonde.ts`, campo `voluti` di `Regia`, `punti.ts` di Rocco e Zara
- **Dipendenze**: RZ-003
- **Risultati osservati**: trovati subito un salto di 283 px in ep01 s14 e uno di 129 px in ep03 s16
- **Evidenza sperimentale**: `test/cartoni.sonde.test.ts` (5 test)
- **Limiti e compromessi**: solo Rocco e Zara hanno i `punti`; non vede difetti di disegno, solo spostamenti; si lancia a mano
- **Specificità rispetto all'opera**: nessuna
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: un elenco di punti del corpo per personaggio
- **Test necessari per verificare il trasferimento**: spostare a mano una figura di 100 px per un fotogramma: la sonda deve dirlo
- **Stato di maturità**: IN_PRODUZIONE

L'idea viene dallo studio di Papermotion (vedi 00).

## RZ-014 — I passi suonano quando la zampa tocca

- **Identificativo univoco**: RZ-014
- **Data e commit di riferimento**: 2026-12-23, `fe74043` (PR 124)
- **Problema originario**: i rumori dei passi avevano un ritmo loro, fuori di 0,10-0,38 s
- **Soluzione implementata**: chi gira calcola gli istanti di contatto dalle zampe e li passa al suono
- **File e componenti coinvolti**: `cartoni/cel/motore/passi.ts`, `cartoni/render/suona.ts` (`--passi`)
- **Dipendenze**: RZ-011, RZ-003
- **Risultati osservati**: i passi di Rocco cadono sul contatto
- **Evidenza sperimentale**: `test/cartoni.passi.test.ts` (3 test)
- **Limiti e compromessi**: nessuno l'aveva ascoltata al momento dell'unione; vale per chi ha gli appoggi
- **Specificità rispetto all'opera**: nessuna
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: istanti di contatto ricavabili dai dati
- **Test necessari per verificare il trasferimento**: misurare lo scarto tra colpo e contatto, e ascoltare
- **Stato di maturità**: IN_PRODUZIONE

## RZ-015 — Il salto con un peso

- **Identificativo univoco**: RZ-015
- **Data e commit di riferimento**: 2026-12-23, `29b4d19` (PR 132)
- **Problema originario**: i salti erano curve scritte a mano, senza carico né atterraggio
- **Soluzione implementata**: arco balistico con gravità, preparazione e atterraggio
- **File e componenti coinvolti**: `cartoni/cel/motore/salto.ts`, `cartoni/cel/cast/zara/salto.ts`
- **Dipendenze**: formula dell'arco presa da Papermotion (MIT, `cartoni/LICENZE_TERZI.md`)
- **Risultati osservati**: quattro file di episodio la usano (ep02, ep03, ep06, ep09)
- **Evidenza sperimentale**: `test/cartoni.salto.test.ts` (8 test, con l'inerzia)
- **Limiti e compromessi**: poco usata; va chiesta dalla regia a mano
- **Specificità rispetto all'opera**: bassa
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: una posa con le gambe che si piegano
- **Test necessari per verificare il trasferimento**: un salto alto e uno basso affiancati
- **Stato di maturità**: IN_PRODUZIONE

## RZ-016 — Inerzia della coda

- **Identificativo univoco**: RZ-016
- **Data e commit di riferimento**: 2026-12-23, `29b4d19` (PR 132)
- **Problema originario**: la coda si muoveva rigida col corpo
- **Soluzione implementata**: molla smorzata scritta come media pesata dei fotogrammi passati: nessuno stato, nessun ritardo nel moto uniforme
- **File e componenti coinvolti**: `cartoni/cel/motore/inerzia.ts`, `molle.ts` di Zara
- **Dipendenze**: RZ-003
- **Risultati osservati**: 55 file di episodio la chiedono; strappo della coda da 126 a 32 px; render 59 s contro 60 s
- **Evidenza sperimentale**: `test/cartoni.salto.test.ts`
- **Limiti e compromessi**: solo Zara ha le `molle`; non cura gli strappi della regia (ep01 s14 da 283 a 214 px); se la spinta superava la lunghezza dell'osso la coda si ribaltava di circa 100 px, corretto mettendo un tetto alla piega
- **Specificità rispetto all'opera**: bassa
- **Potenziale di generalizzazione**: alto: la forma senza stato è utile a chi gira a pezzi e in parallelo
- **Prerequisiti per il trasferimento**: catene di punti per la parte molle
- **Test necessari per verificare il trasferimento**: una fermata brusca: la coda arriva dopo; moto uniforme: nessun ritardo
- **Stato di maturità**: IN_PRODUZIONE

Papermotion usa uno stato che chiede i fotogrammi in ordine: per questo non si è potuto adottare intero.

## RZ-017 — Gli arti nascono dal corpo

- **Identificativo univoco**: RZ-017
- **Data e commit di riferimento**: 2026-12-23, Zara `37cdc56` (PR 71), Brénta e gli altri `feac571` (PR 142)
- **Problema originario**: spalle e anche sembravano appoggiate sul tronco; Ray lo ha segnalato su Zara e sulla tartaruga
- **Soluzione implementata**: uno scheletro solo; l'attacco dell'arto sta dentro il volume del tronco in ogni posa, e la pelle li unisce
- **File e componenti coinvolti**: `cartoni/cel/attrezzi/corpo/{attacchi,pelle}.ts`
- **Dipendenze**: RZ-004
- **Risultati osservati**: usata nei pupazzi rifatti prima della rigenerazione
- **Evidenza sperimentale**: per Zara, 20.000 pose a caso senza un arto fuori dal tronco (PR 71)
- **Limiti e compromessi**: la zampa alzata di Rocco non ha gomito in tre punti del film (F6); la prova sulle pose a caso non è un test nella repo
- **Specificità rispetto all'opera**: media: attrezzi per quadrupedi
- **Potenziale di generalizzazione**: medio
- **Prerequisiti per il trasferimento**: personaggi fatti di volumi
- **Test necessari per verificare il trasferimento**: le pose estreme guardate da otto lati
- **Stato di maturità**: IN_PRODUZIONE

## RZ-018 — Dettagli che affiorano invece di scattare

- **Identificativo univoco**: RZ-018
- **Data e commit di riferimento**: 2026-12-23, `2a898b8` (PR 162)
- **Problema originario**: girando attorno a un personaggio orecchie, occhi e strisce comparivano di colpo
- **Soluzione implementata**: ogni dettaglio entra ed esce gradualmente secondo quanto guarda la camera; un banco gira mezzo grado per fotogramma e uno script elenca gli scatti
- **File e componenti coinvolti**: `cartoni/cel/motore/passaggio.ts`, `cartoni/cel/prove/giro/banco.ts`, `cartoni/cel/prove/giro/scatti.py`
- **Dipendenze**: RZ-004
- **Risultati osservati**: somma degli scatti: Rocco da 5345 a 415, Zara da 5069 a 192
- **Evidenza sperimentale**: il banco: scatto più forte Rocco 15, Zara 19, bufalo 22 (soglia 25)
- **Limiti e compromessi**: orso (47) e Cervara (173) non passano, il mastino ha superato la soglia da dietro; gli altri non sono provati; resta un leggero sfarfallio a pochi angoli
- **Specificità rispetto all'opera**: nessuna
- **Potenziale di generalizzazione**: alto per figure disegnate che girano
- **Prerequisiti per il trasferimento**: disegni parametrizzati sull'angolo
- **Test necessari per verificare il trasferimento**: il banco su ogni personaggio nuovo
- **Stato di maturità**: IN_PRODUZIONE

## RZ-019 — Scheda e firma di ogni personaggio

- **Identificativo univoco**: RZ-019
- **Data e commit di riferimento**: 2026-12-23, `8135340` (PR 178), firma PR 183
- **Problema originario**: i personaggi entravano in scena senza che nessuno li avesse visti da ogni lato
- **Soluzione implementata**: ogni personaggio ha le sue pose in una scheda; un test li disegna da otto lati su una tela finta e controlla passo e contatto; se il disegno cambia la firma cade e il test resta rosso finché qualcuno non riguarda
- **File e componenti coinvolti**: `cartoni/cel/schede/`, `cartoni/cel/prove/schede.ts`, `test/cartoni.schede.test.ts`
- **Dipendenze**: RZ-004
- **Risultati osservati**: guardati i 37 personaggi del film e corretti i difettosi (PR 178)
- **Evidenza sperimentale**: `test/cartoni.schede.test.ts` (4 test)
- **Limiti e compromessi**: la firma dice che qualcuno ha guardato, non che il disegno sia bello; Rocco e Zara sono esentati
- **Specificità rispetto all'opera**: nessuna
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: RZ-003; un elenco di pose per personaggio
- **Test necessari per verificare il trasferimento**: cambiare un colore nel disegno: il test deve diventare rosso
- **Stato di maturità**: IN_PRODUZIONE

## RZ-020 — Vita sullo sfondo

- **Identificativo univoco**: RZ-020
- **Data e commit di riferimento**: 2026-12-23, `7b282f0` e `48e89f7` (PR 145; altri regni con la PR 146)
- **Problema originario**: i luoghi erano belli e vuoti
- **Soluzione implementata**: per ogni luogo si dice chi ci abita e quanto spesso passa; `popola` aggiunge le presenze senza toccare la regia
- **File e componenti coinvolti**: `cartoni/cel/vita/`, `docs/VITA.md`
- **Dipendenze**: RZ-003
- **Risultati osservati**: 197 file di episodio la usano
- **Evidenza sperimentale**: `test/cartoni.vita.test.ts` (5 test); costo circa 3% (3 secondi di video da 22,2 a 22,9 s)
- **Limiti e compromessi**: gli abitanti sono scritti nella cartella del motore; che non rubino l'occhio si giudica guardando
- **Specificità rispetto all'opera**: alta per gli abitanti, bassa per il meccanismo
- **Potenziale di generalizzazione**: medio
- **Prerequisiti per il trasferimento**: luoghi a strati con un piano di fondo
- **Test necessari per verificare il trasferimento**: la stessa scena con e senza, chiedendo che cosa si è guardato
- **Stato di maturità**: IN_PRODUZIONE

## RZ-021 — Set a 360 gradi con figure disegnate

- **Identificativo univoco**: RZ-021
- **Data e commit di riferimento**: 2026-12-23, prova `47ce596`, set `afff5bb` (PR 162), prime scene del film `fd83ed3` (PR 186)
- **Problema originario**: la camera poteva solo scorrere e stringere; Ray voleva girare attorno ai personaggi
- **Soluzione implementata**: camera con prospettiva vera in un mondo a terra, orizzonte e cartelli; le figure restano disegni che cambiano con l'angolo; mosse con un nome e limiti di velocità controllati
- **File e componenti coinvolti**: `cartoni/cel/set/`, `mondo.ts` dei luoghi, `set.ts` dei personaggi, `docs/CINEPRESA.md`
- **Dipendenze**: RZ-009, RZ-018
- **Risultati osservati**: 9 scene del film in ep01, ep09 ed ep12; Ray il 23/12/2026: «Ancora qualche leggero sfarfallio ma molto più stabile»
- **Evidenza sperimentale**: `test/cartoni.set.test.ts` (8 test), `test/cartoni.volume.test.ts` (2 test)
- **Limiti e compromessi**: non è tre dimensioni piene: figure 2D in uno spazio 3D; oltre 30 gradi dall'alto il disegno si sforma; solo 4 personaggi hanno `set.ts`; costa di più (vedi 07)
- **Specificità rispetto all'opera**: bassa
- **Potenziale di generalizzazione**: alto per scene con pochi personaggi all'aperto
- **Prerequisiti per il trasferimento**: RZ-018 per ogni personaggio; un luogo col suo `mondo.ts`
- **Test necessari per verificare il trasferimento**: banco, `difettiMosse`, un giro completo guardato in movimento
- **Stato di maturità**: IN_PRODUZIONE

## RZ-022 — Officina: più scene insieme, a pezzi, tra più macchine

- **Identificativo univoco**: RZ-022
- **Data e commit di riferimento**: 2026-12-24, `1e7cd62` e `c20b317` (PR 166)
- **Problema originario**: sommando i tempi degli episodi (27-43 minuti l'uno) il film intero su una macchina sola avrebbe chiesto tra cinque e nove ore, e un arresto buttava la scena
- **Soluzione implementata**: un lavoratore per processore se c'è memoria, pezzi da 4 secondi, un deposito comune dove le macchine cercano e lasciano le scene, tele di servizio più piccole
- **File e componenti coinvolti**: `cartoni/cel/officina.ts`, `cartoni/cel/gira.ts` (`--parte`, `--deposito`, `--lavoratori`)
- **Dipendenze**: RZ-006
- **Risultati osservati**: film intero rigirato in 8 parti nella notte del 24/12/2026
- **Evidenza sperimentale**: circa il 20% in meno a fotogramma (PR 166); `test/cartoni.officina.test.ts` (7 test)
- **Limiti e compromessi**: ha avuto un effetto collaterale: la sagoma della barca di ep02 era sbagliata, corretta nella PR 189; il deposito vuole una cartella vista da tutte le macchine; il tempo per macchina non è stato registrato
- **Specificità rispetto all'opera**: nessuna
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: RZ-006 e un commit solo per tutte le macchine
- **Test necessari per verificare il trasferimento**: interrompere un render a metà e riprenderlo; girare la stessa scena su due macchine e confrontare
- **Stato di maturità**: IN_PRODUZIONE

## RZ-023 — Set più svelto e identico, con la prova che lo dice

- **Identificativo univoco**: RZ-023
- **Data e commit di riferimento**: 2026-12-25, `530c9b9` (PR 211)
- **Problema originario**: una scena sul set costava molto più di una dipinta
- **Soluzione implementata**: meno lavoro ripetuto nel dipingere il mondo; `--misura` cronometra i fotogrammi e con `--contro` li confronta byte per byte con quelli di prima
- **File e componenti coinvolti**: `cartoni/cel/motore/palco.ts`, `cartoni/cel/set/mondo.ts`, `cartoni/cel/gira.ts`
- **Dipendenze**: RZ-021, RZ-003
- **Risultati osservati**: da 6 a 29% in meno nelle nove scene (tabella in 07); trovato e corretto un difetto: con lo sfondo sfocato ai bordi restava il fotogramma precedente, fino a 11 livelli su 255
- **Evidenza sperimentale**: 216 fotogrammi su 216 identici sul set, 72 su 72 in tre scene dipinte (PR 211)
- **Limiti e compromessi**: arrivata dopo il film: il video consegnato ha ancora il difetto ai bordi
- **Specificità rispetto all'opera**: nessuna
- **Potenziale di generalizzazione**: alto: soprattutto la misura che confronta i byte
- **Prerequisiti per il trasferimento**: RZ-003
- **Test necessari per verificare il trasferimento**: la stessa misura sulle scene dell'altro motore, prima e dopo
- **Stato di maturità**: VALIDATA

Già ripresa dall'Isola dei Tre Venti (vedi 00).

## RZ-024 — Il film come un'opera sola

- **Identificativo univoco**: RZ-024
- **Data e commit di riferimento**: 2026-12-23, `169a549` (PR 134)
- **Problema originario**: dodici episodi in fila, ognuno col suo titolo e la sua coda, non sono un film
- **Soluzione implementata**: titoli e code segnati `solo: "episodio"`; passaggi tra episodi dichiarati; una coda sola; una mappa di ritmo e durate
- **File e componenti coinvolti**: `cartoni/film/{unisci,film,coda}.ts`, `docs/REGIA_FILM.md`
- **Dipendenze**: RZ-006
- **Risultati osservati**: 78 minuti e 34 secondi consegnati il 24/12/2026
- **Evidenza sperimentale**: `test/cartoni.film.test.ts` (4 test)
- **Limiti e compromessi**: unire dura circa mezz'ora; dissolvenze fra due quadri uguali mostrano due o tre figure affiancate (F16)
- **Specificità rispetto all'opera**: bassa
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: episodi montati con lo stesso formato video
- **Test necessari per verificare il trasferimento**: unire due episodi finti (`test/film_finto`)
- **Stato di maturità**: IN_PRODUZIONE

## RZ-025 — Un altro film coi motori che ci sono

- **Identificativo univoco**: RZ-025
- **Data e commit di riferimento**: 2026-12-24, `f0b66cb` (PR 203), PR 204, 205 e 207
- **Problema originario**: il motore era separato nei test ma i comandi leggevano solo questa storia
- **Soluzione implementata**: un file dice che film è; `--storia <cartella>` fa lavorare gli stessi attrezzi su un'altra cartella
- **File e componenti coinvolti**: `cartoni/render/storia.ts`, `cartoni/film/film.ts`, `cartoni/render/nuovo.ts`, `test/film_finto/`
- **Dipendenze**: RZ-005
- **Risultati osservati**: due episodi finti di pochi secondi girati, montati e uniti, camera a 360 gradi compresa
- **Evidenza sperimentale**: `test/cartoni.nuovo.test.ts` (6 test); scene del primo film invariate (318, 309, 285 impronte)
- **Limiti e compromessi**: mai usata per un film vero; per l'Isola si è scelta la copia del motore (09, D-14)
- **Specificità rispetto all'opera**: nessuna
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: RZ-005
- **Test necessari per verificare il trasferimento**: una storia nuova di un episodio vero, con voci registrate
- **Stato di maturità**: VALIDATA

## RZ-026 — La ripresa della voce la sceglie un riconoscitore

- **Identificativo univoco**: RZ-026
- **Data e commit di riferimento**: 2026-12-23, PR 84 (`4611691`)
- **Problema originario**: i modelli di voce che campionano sbagliano, saltano o ripetono parole, ogni volta in modo diverso
- **Soluzione implementata**: quattro riprese per battuta con semi derivati dal testo; Whisper trascrive e si tiene quella che si capisce meglio; la ripresa scelta resta in git
- **File e componenti coinvolti**: `cartoni/render/leggi_voce.py`, `cartoni/render/narra.ts`, `cartoni/render/ascolta.py`, `cartoni/voce/voce.json`
- **Dipendenze**: Sibilia-TTS, Qwen3-TTS, Kokoro, Piper; faster-whisper
- **Risultati osservati**: voci di tutti e dodici gli episodi
- **Evidenza sperimentale**: soglia 0,85 di parole riconosciute; il giudizio finale è l'orecchio di Ray, che ha scelto 5 voci
- **Limiti e compromessi**: rifare una ripresa non dà lo stesso suono; Whisper inciampa sui nomi inventati; Sibilia e Qwen insieme non stanno in 15 GB; 24 voci su 29 sono provvisorie
- **Specificità rispetto all'opera**: bassa
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: 15 GB di memoria e i modelli scaricabili
- **Test necessari per verificare il trasferimento**: una battuta con un nome inventato e una molto breve
- **Stato di maturità**: IN_PRODUZIONE

## RZ-027 — Il secondo cancello: l'adattamento

- **Identificativo univoco**: RZ-027
- **Data e commit di riferimento**: 2026-10-26, `d58aea8` (PR 66, su `main` con la PR 67)
- **Problema originario**: la prosa del libro letta per intero è lunga da ascoltare e ripete quello che si vede
- **Soluzione implementata**: un documento per episodio dice, scena per scena, che cosa si dice e che cosa si vede; un lettore automatico controlla che ogni parola del copione venga da lì e che lo stato sia approvato
- **File e componenti coinvolti**: `cartoni/motore/adattamento.ts`, `cartoni/episodi/`, `docs/ANIMATORE.md`
- **Dipendenze**: una prosa approvata
- **Risultati osservati**: dodici adattamenti approvati, quattro in bozza
- **Evidenza sperimentale**: `test/cartoni.storia.test.ts` e `test/cartoni.episodi.test.ts`
- **Limiti e compromessi**: chiede una persona che approvi
- **Specificità rispetto all'opera**: bassa
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: un'opera scritta da cui partire
- **Test necessari per verificare il trasferimento**: cambiare una parola nel copione: il test deve diventare rosso
- **Stato di maturità**: IN_PRODUZIONE

## RZ-028 — Reparti: un file, un padrone

- **Identificativo univoco**: RZ-028
- **Data e commit di riferimento**: 2026-12-23, `f7b5bac` (PR 68), squadra di cinematografia `92a2f1e` (PR 174)
- **Problema originario**: un agente solo non teneva il livello di dettaglio, e più agenti insieme si pestavano i file
- **Soluzione implementata**: un agente per mestiere, ognuno coi suoi file, una consegna che si guarda e un cancello; oggi sono quindici reparti e diciassette agenti
- **File e componenti coinvolti**: `.claude/agents/`, `docs/REPARTI_CARTONI.md`, `docs/METODO_CARTONI.md`
- **Dipendenze**: modelli capaci di leggere e scrivere codice; GitHub
- **Risultati osservati**: dodici episodi girati in parallelo tra il 23 e il 24 dicembre 2026
- **Evidenza sperimentale**: la storia delle PR 68-207; nessun confronto con un metodo diverso
- **Limiti e compromessi**: il critico è stato saltato o non registrato in 8 episodi su 12; strumenti comuni toccati tardi rompevano il già girato
- **Specificità rispetto all'opera**: nessuna
- **Potenziale di generalizzazione**: alto
- **Prerequisiti per il trasferimento**: contratti stabili (RZ-003) e cartelle separate (RZ-005)
- **Test necessari per verificare il trasferimento**: due reparti che lavorano insieme sullo stesso episodio senza conflitti in git
- **Stato di maturità**: IN_PRODUZIONE

## RZ-029 — Disegno in volume

- **Identificativo univoco**: RZ-029
- **Data e commit di riferimento**: 2026-12-25, `11a7b01`, ramo `claude/project-thread-aecga6`, mai unito
- **Problema originario**: le figure disegnate cambiano con l'angolo ma non hanno volume vero: servivano persone e una camera libera
- **Soluzione implementata**: maglie, pennelli e luci in WebGL2, con uno scheletro umano e tre fratelli di prova
- **File e componenti coinvolti**: dodici file sul ramo: `solido/` nel motore cel e i fratelli in una storia a parte
- **Dipendenze**: WebGL2
- **Risultati osservati**: in questo repository nessuno: è passato all'Isola dei Tre Venti, dove è cresciuto
- **Evidenza sperimentale**: non rilevato in questo repository
- **Limiti e compromessi**: su `main` non c'è
- **Specificità rispetto all'opera**: nato per l'Isola
- **Potenziale di generalizzazione**: da valutare nelle schede dell'Isola
- **Prerequisiti per il trasferimento**: vedi le schede dell'Isola
- **Test necessari per verificare il trasferimento**: vedi le schede dell'Isola
- **Stato di maturità**: SPERIMENTALE

Registrata qui solo perché il primo commit sta nella nostra storia.
