# METODO_CARTONI.md — come lavora lo studio

> Chiesto da Ray il 23/12/2026: «un thread a parte potrebbe proprio tenere in ordine il metodo». Qui c'è solo quello che vale
> **per qualunque film**: nessun personaggio, nessun luogo. Quello che è di questa storia sta nei documenti indicati in fondo.
> Chi prende un reparto legge questa pagina, i documenti della sua riga, e comincia.

## L'idea

Un film è codice: stessi dati, stesse immagini. Il motore e il metodo restano, il contenuto cambia. Ogni reparto ha i suoi file, consegna
una cosa che si può guardare o ascoltare, e passa un cancello prima che il reparto dopo la usi.

## I reparti: da che cosa parti, che cosa consegni, quando passa

I file di ognuno sono in `docs/REPARTI_CARTONI.md`.

| Reparto | Leggi | Ricevi | Consegni | Passa quando |
|---|---|---|---|---|
| Regia di film | `REGIA_FILM`, `COLORI_FILM` | la storia approvata | durata, parole, punto alto, colori e passaggi di ogni episodio | due blocchi vicini non si somigliano; la somma delle durate torna |
| Adattamento | `ANIMATORE` «L'adattamento», `REGIA_FILM` | la prosa e le note del film | il testo, scena per scena | **lo approva Ray** |
| Voci e suono | `ANIMATORE` §4-§6 | il testo approvato | riprese, rumori, missaggio | si capisce ogni parola; una voce nuova **la sceglie Ray** |
| Inquadrature | `INQUADRATURE`; sul set `CINEPRESA` | il testo approvato | emozione e inquadratura di ogni scena | ogni scena ne ha una sola, dell'elenco |
| Personaggi | la scheda, `STILE`, `CEL` «Come nasce un arto», «Come si costruisce un personaggio» e «Prima di consegnare» | la scheda, le pose che servono | il pupazzo e il suo foglio | la verifica qui sotto |
| Luoghi | `STILE`, `CEL` «Chi dipinge un luogo», `cartoni/cel/NOTE_LUOGHI.md`; sul set `CINEPRESA` | la carta, le ore e il tempo che servono | luoghi e oggetti, da ogni lato da cui si vedranno | regge nelle luci chieste, con un personaggio dentro |
| Vita | `VITA` | luoghi finiti, chi ci abita | chi si muove sullo sfondo | non ruba l'occhio |
| Musica | `ANIMATORE` §6, `REGIA_FILM` | i tempi veri delle scene | brani, tagli, partitura | la voce si sente; i brani **li sceglie Ray** |
| Regia | `CEL`, `REGIA_CARTONI`, `INQUADRATURE`, `RECITAZIONE`, `PESO`; sul set `CINEPRESA` | voci, personaggi, luoghi, emozioni | le scene assegnate | sonde e zampe pulite, foglio e ritaglio guardati |
| Luce | `COLORI_FILM`, `CEL` «La regia di una scena»; sul set `CINEPRESA` | la mappa dei colori, i luoghi | le luci col loro nome, e come cadono su figure e fondo | le figure si staccano dal fondo e nessuna sbiadisce; due scene vicine nello stesso posto hanno la stessa luce |
| Recitazione | `RECITAZIONE` | la regia | volti vivi, gesti con un nome | prima e dopo, sulla stessa scena |
| Peso | `PESO` | la regia, il suolo dei luoghi | figure che stanno per terra | nessuna zampa scivola o resta sul vuoto |
| Montaggio | `REGIA_FILM` «I passaggi», `CEL` «Comandi» | le scene | l'episodio, il consuntivo | audio in sincrono, nessun salto agli stacchi |
| Critico | `STILE` | l'episodio montato, senza spiegazioni | `critica.md` | nessuna nota che **blocca** resta aperta |
| Motore | `CEL`, `REPARTI` «Debiti aperti»; per il set `CINEPRESA` | richieste di campi nuovi | strumenti che valgono per tutti | senza il campo nuovo l'immagine è identica |

I nomi in maiuscolo sono `docs/<NOME>.md` (`STILE` e `REPARTI` finiscono in `_CARTONI`). Chi lavora a una riga non legge le altre.

## Come nasce un film

1. **Fondamenta.** Storia approvata, mappa del film, protagonisti, una scena di prova. → Ray guarda un minuto montato. Come si parte coi motori che ci sono è in
   fondo: «Un altro film».
2. **Un episodio pilota, intero**, con tutti gli strumenti accesi dal primo giorno: volti, peso, terreno, inerzia, vita. Collauda anche la squadra. → Ray lo guarda e lo ascolta.
3. **Gli altri episodi, in parallelo**, con quello che c'è. Una miglioria che arriva intanto si prova a parte e aspetta.
4. **La prima versione del film intero**, coi passaggi e una coda sola. → Ray la guarda di fila.
5. **Un giro di migliorie, tutte insieme**: difetti segnalati, personaggi rivisti, motore.
6. **Una rigenerazione sola.** Poi si guarda di nuovo, partendo dai difetti segnalati.

Nel primo film gli strumenti sono arrivati a episodi già girati, e il passo 4 si è saltato per non guardare una versione già vecchia. In un film nuovo ci sono già: la
prima versione serve, perché è lì che si vede il ritmo.

### La rigenerazione, come si fa

1. **Un elenco** di tutto quello che deve essere su `main`, ogni riga col suo padrone. Lo tiene la regia di film; chi finisce lo dice con una riga.
2. **Un commit solo**, scritto nell'elenco, uguale per tutte le macchine. Da lì alla consegna in `cartoni/` non entra niente: basta un disegno diverso e le scene si rifanno.
3. **Primo giro, le scene**: ogni macchina ne gira una parte (`--parte N/8 --deposito`). **Secondo giro, il montaggio**: chi monta quali episodi si decide prima.
4. **Il film** (`cartoni/film/unisci.ts`), con una coda sola. In file da meno di 500 MB, se va nella cartella del progetto.
5. Il critico lo guarda di fila e scrive i difetti coi minuti del film. Quelli che non bloccano aspettano il giro dopo, e Ray vede il film prima che si rigiri qualcosa.

I comandi sono in `CEL`, «Rigirare tanto». Chi gira tiene il turno aperto fino in fondo: a turno chiuso la macchina si ferma. Se si ferma, si rilancia lo stesso comando.

## Come nasce un episodio

1. **Note del film** e **testo**. → Ray approva il testo.
2. **Voci**, subito: danno i tempi a tutto il resto. Insieme, **emozione e inquadratura** di ogni scena.
3. **Elenco del nuovo** in `montaggio.md`: personaggi, luoghi e oggetti che mancano, chi li fa, e le scene divise in gruppi.
4. **Personaggi e luoghi** nuovi, in parallelo. Ognuno passa la sua verifica prima di entrare in scena.
5. **Regia**: più registi insieme, un gruppo di scene di fila per uno.
6. **Montaggio e musica**, sui tempi veri.
7. **Critico**: guarda e scrive, ognuno corregge i suoi file, si rimonta. Quello che resta dopo tre giri si porta a Ray.
8. **Consuntivo**: durata vera nella mappa del film, una riga e una lezione nel `QUADERNO_CARTONI`. → Ray guarda l'episodio.

Il passo 7 non si salta nemmeno di fretta: i test non vedono una testa tagliata o una barca bucata.

## I cancelli

**Un personaggio entra in scena** quando si è guardato il suo foglio: da ogni lato, di spalle compreso; fermo, al passo, seduto e nelle pose
che le scene useranno; accanto agli altri, alla sua misura. Arti, collo e coda nascono dal corpo, le zampe stanno a terra, i segni sul pelo
girano con lui. Un oggetto in cui si sale si prova con qualcuno dentro. Il processo, passo per passo, è in `CEL`, «Come si costruisce un
personaggio»: ognuno ha la sua riga in `cartoni/cel/schede/`, si guarda dagli otto lati e in moto, e si **firma**. Se poi il disegno cambia, anche da un file
comune, la firma cade e il test resta rosso finché qualcuno non lo riguarda. Rocco e Zara non hanno firma: chi li tocca rigira i loro fogli.

**Un personaggio sale sul set in tre dimensioni** quando ha passato anche il **banco**: sta fermo, la vista gli gira attorno mezzo grado per
fotogramma, e uno script elenca i pezzi che scattano (`CINEPRESA`, «Un personaggio prima di salire sul set»). Se lo scatto più
forte supera la soglia lo script dà errore e il personaggio non sale. Sotto soglia l'elenco si guarda lo stesso: su un pelo molto scuro uno scatto conta meno. Chi non sale sul set non ne ha bisogno.

**Una miglioria entra nel sistema** quando si è vista prima e dopo sulla stessa scena vera, con le voci. È spenta di base, dice quanto
allunga il render, e vale per tutti o non si fa.

**Un difetto segnalato** si corregge così:

1. si scrive nell'elenco dei difetti: dove, che cosa si vede, di chi è;
2. si cerca la causa, e chi altro ce l'ha: se è di uno strumento comune, si corregge lì, non nella scena;
3. si aggiunge un controllo automatico, **che sul difetto di prima fallisce**. Se una macchina non lo può vedere, entra nella griglia del critico;
4. si chiude quando si è rivisto nel video nuovo, non quando il codice è unito.

Due segnalazioni sullo stesso difetto vogliono dire che manca un controllo, non una correzione.

## Le regole tra reparti

- **Un file, un padrone.** Serve una modifica nel file di un altro? Si chiede, e intanto si va avanti con quello che c'è.
- **Si chiede un campo per tutti, non un'eccezione per una scena.**
- **Il catalogo cresce, non si copia.** Un personaggio, un luogo o una funzione non si rifanno dentro un episodio.
- **Un ritocco non rompe il già girato**: si rigira il foglio di una scena che lo usa e si guarda prima e dopo.
- **Si aggancia alle parole, non ai secondi**: gesti, tagli, pause e rumori seguono la voce, perché le voci cambiano. Così la regia comincia prima che le voci arrivino.
- **Quando arrivano le voci si rileggono i silenzi e le durate dei tagli**: le pause si stringono, e un taglio può scendere sotto il secondo.
- **Il titolo e la coda di un episodio sono scene a parte**, segnate `solo: "episodio"`: nel film non ci sono, e non lasciano un vuoto.
- **Si consegna con le immagini**, ferme e in movimento, e in due righe che cosa guardare.
- **Unioni.** Branch, PR verso `main`, `npm run check` verde. Per il primo film Ray ha confermato (23/12/2026) che le PR degli episodi e del
  sistema si uniscono a controlli verdi. Testi, voci, brani e scelte che cambiano il film restano suoi.

## Che cosa controlla la macchina

| Controllo | Che cosa ferma |
|---|---|
| `npm run check` (`test/cartoni.*`) | testi non approvati, voci mancanti, tempi che si accavallano, bocche ferme, occhi chiusi sull'attacco, scene fuori mappa |
| `test/cartoni.schede.test.ts` | un personaggio senza scheda, che non tocca terra o affonda in una posa, o che è cambiato e nessuno l'ha riguardato |
| `test/cartoni.confine.test.ts` | un motore che conosce i personaggi (non guarda ancora il set, le inquadrature, la vita e `gira.ts`) |
| `gira.ts --sonde` | figure che saltano, zampe che scivolano: si lancia a mano, prima di consegnare una scena |
| `gira.ts --sonde --terreno` | zampe che scivolano, si staccano o reggono sul vuoto, su sassi, gradini e passerelle: a mano (nelle scene con `terreno: true` basta `--sonde`) |
| `cartoni/cel/prove/giro/scatti.py`, dopo il banco | un personaggio che ha pezzi che scattano quando la camera gli gira attorno: a mano, uno per volta, prima del set |
| `difettiMosse`, in un test per ogni scena sul set | camera che scavalca la linea, gira o si avvicina troppo in fretta, guarda troppo dall'alto, stacca senza cambiare |
| `gira.ts --zampe` | di quanto scivola ogni zampa: a mano |

Tutto il resto lo vedono gli occhi: di chi consegna, del critico, di Ray.

## La griglia del critico

Scena per scena, col secondo esatto: 1. si capisce la storia a occhi soli? 2. il personaggio è il suo, come da scheda, e sta sulle zampe, anche
su sassi e gradini? 3. arti, collo, testa e coda sono attaccati, da ogni lato; niente trema, salta o compare di colpo? 4. gli occhi guardano chi
devono? 5. la bocca va con la voce? 6. la luce è quella dell'ora, e uguale tra scene vicine? 7. posizioni e versi si tengono da uno stacco
all'altro? 8. c'è il tempo di sentire l'emozione? 9. parole, suoni e immagini non si ripetono né si coprono? 10. chi sta davanti copre chi sta
dietro, e gli oggetti sono interi? 11. c'è qualcosa che lo stile vieta?

Ogni nota ha: scena e secondo, che cosa si vede, gravità (**blocca**, **da correggere**, **rifinitura**), reparto.

## La squadra di cinematografia

In vigore dal 24/12/2026, quando Ray ha portato la camera a 360 gradi nella rigenerazione del primo film. Cinque mestieri intorno a ogni inquadratura:

| Mestiere | Chi lo fa | Che cosa fa in più quando la scena è sul set |
|---|---|---|
| Regia | `cartoni-regia`; per il film intero `cartoni-film` | le posizioni a terra: chi si muove, verso chi, quando. `cartoni-film` decide **in quali scene** la camera gira |
| Camera | `cartoni-inquadrature` | i movimenti, come specifiche: controcampo, carrello, gru, giro, regola dei 180 gradi |
| Scenografia | `cartoni-luoghi` | luoghi in volume, da ogni lato (lo `scenografo` della repo è un altro mestiere: le tavole del libro) |
| Luce | `cartoni-luce`, nuovo | una luce ferma nel mondo: se la camera gira, ombre, controluce e cielo la seguono insieme |
| Recitazione | `cartoni-recitazione` | il corpo e il suo asse, oltre al volto |

Il set e la camera, come codice (`cartoni/cel/set/`), sono del motore; movimenti, regole e quando **non** usarli sono in `docs/CINEPRESA.md`. **La forma del
terreno è una sola**, di `cartoni-peso` (`docs/PESO.md`): il set la legge, nessuno ne fa una seconda.

**Il luogo dipinto resta la regola.** Una scena sale sul set solo se la mappa del film lo dice (`cartoni/film/ritmo.md`, «Dove la camera gira»), i suoi personaggi hanno
passato il banco e il critico l'ha vista. Se manca una di queste cose esce la versione dipinta: il film non aspetta.

## Un altro film

Provato il 24/12/2026 su una copia della repo: un personaggio, un luogo e due episodi inventati, con gli episodi e i brani di questa storia tolti.

### Come si parte

1. **Si copia la repo intera e si tolgono solo** `cartoni/episodi/*`, la prosa in `saga/prosa/`, i brani (in `cartoni/brani/brani.json` resta `{}`) e
   le riprese. **Personaggi, luoghi e oggetti vecchi restano**, come catalogo: nel video entra solo quello che una scena nomina, e dentro ci sono gli attrezzi con cui si
   disegnano i nuovi (`luoghi/soglia/comune/`, `cast/lontra/attacchi.ts`, i corpi di famiglia). Si sfoltisce a film finito.
2. **Si scrive la storia nuova** dove la cercano gli agenti: la prosa in `saga/prosa/epNN.md` (`# epNN — Titolo`, poi `## Pagina 1`), le schede in `saga/bible/`,
   i luoghi in `saga/cartografia/`. Poi le quattro cose che decidono il film: `STILE_CARTONI`, l'arco in `INQUADRATURE`, la mappa in `cartoni/film/ritmo.md`, i
   colori in `cartoni/film/colori.ts`.
3. **Un agente per ogni protagonista**: si copia `cartoni-zara`, si cambiano nome, scheda e cartella. Gli altri quindici restano; dove nominano Rocco e Zara è un esempio.
4. **Le voci**: i ruoli in `cartoni/voce/voce.json`, i profili in `cartoni/cast/voci.ts`. Ray sceglie ascoltando.
5. **Una scena di prova**: un protagonista con la sua riga in `cartoni/cel/schede/`, un luogo, un copione con due scene
   (`npm run cartone:nuovo -- --episodio ep01` fa lo scheletro dalla prosa). Si gira, si monta, si guarda. Da qui vale «Come nasce un film».

### Che cosa resta, che cosa si rifà

| Resta com'è | Si rifà |
|---|---|
| `cartoni/cel/motore/`, `cartoni/motore/`, `cartoni/audio/`, `cartoni/cel/{gira,officina}.ts` | i personaggi, i luoghi e gli oggetti che la storia chiede, `cartoni/episodi/` |
| `cartoni/cel/recitazione/`, `cartoni/cel/inquadrature/index.ts`, `cartoni/cel/vita/index.ts` | `cartoni/cel/inquadrature/teste.ts`, `cartoni/cel/vita/{abitanti,forme,tinte}.ts` |
| il set: camera, mosse, strade, fuoco (`cartoni/cel/set/`) | i luoghi in volume, e chi ci sale |
| questa pagina, `CEL`, `RECITAZIONE`, `PESO`, le emozioni di `INQUADRATURE`, le regole di `REGIA_FILM`, `COLORI_FILM` e `CINEPRESA` (tranne la 7 e la 8) | `STILE_CARTONI`, l'arco in `INQUADRATURE`, la mappa in `cartoni/film/`, chi vive dove in `VITA` |

Il lavoro vero è la colonna di destra: nel primo film personaggi, luoghi e oggetti sono circa 32.000 righe di disegno, tutti i motori circa 12.000. Ogni
episodio ha chiesto tra 7 e 25 pezzi nuovi, anche gli ultimi. Una storia che torna negli stessi posti, con gli stessi animali, costa molto meno di una che cambia mondo ogni volta.

### Dove oggi ci si ferma

Il motore gira, recita, fa pesare le figure e monta un film nuovo così com'è. Questi punti invece hanno dentro la storia, e si cambiano a mano finché non sono staccati:

| Dove | Che cosa succede |
|---|---|
| `cartoni/cel/set/{proietta,cammino,mosse}.ts` | un personaggio nuovo non sale sul set: va aggiunto alle tabelle, col suo corpo. Luoghi nuovi in `mondi.ts` |
| `cartoni/film/unisci.ts`, `cartoni/film/coda.ts` | gli episodi sono dodici, e i titoli di coda sono i nostri |
| `cartoni/render/monta.ts`, `cartoni/motore/serie.ts` | puntate e film si leggono dal grafo della saga: il film si unisce con `unisci.ts` |
| `cartoni/render/nuovo.ts` | riconosce chi parla solo fra tre nomi |
| `cartoni/cel/gira.ts`, `PASSI` | i passi si sentono a tempo con le zampe solo per Rocco |
| `cartoni/audio/temi.ts` | i temi musicali sono di questa storia |
| `test/cartoni.{inquadrature,motore,set,volume}.test.ts` | chiedono episodi, voci e brani del primo film: rossi finché non ci sono i nuovi |

E finora tutti i personaggi sono animali: persone con mani e vestiti vorrebbero un modo nuovo di disegnare le figure.

## Chi tiene in ordine questa pagina

Cambia solo quando cambia il metodo, non a ogni episodio. A film finito si rilegge il `QUADERNO_CARTONI`: una lezione tornata due volte diventa
una regola qui o, meglio, un controllo.
