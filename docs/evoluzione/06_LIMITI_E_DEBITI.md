# 06 — Limiti e debiti

> Fotografia al commit osservato (00). I debiti che un reparto deve chiudere sono in `docs/REPARTI_CARTONI.md`, «Debiti aperti»; i difetti del film, minuto per minuto, in
> `cartoni/film/RIPRENDERE.md`. Qui stanno quelli che contano per capire il motore.

## Limiti del motore

| Limite | Conseguenza | Evidenza |
|---|---|---|
| Le figure sono disegni che cambiano con l'angolo, non volumi | dall'alto diventano sagome piatte; oltre 30 gradi si sformano | F22; `LIMITI` in `cartoni/cel/set/mosse.ts` |
| Solo animali | niente mani né vestiti | nessuna figura umana in `cartoni/cel/cast/` |
| Nessun contatto tra due figure | abbracci e spinte si nascondono con l'inquadratura | nessun campo nei contratti |
| `peso` non funziona con la camera che gira | due sistemi d'ombra da tenere | `docs/PESO.md`, `docs/CINEPRESA.md` |
| Capacità non uguali per tutti i personaggi | `punti` solo Rocco e Zara, `molle` solo Zara, `set.ts` solo in quattro, `appoggi.ts` in venti, `ciglio` in quattro | file in `cartoni/cel/cast/` |
| Ogni episodio chiede molti disegni nuovi | tra 7 e 25 pezzi a episodio, senza una discesa: il riuso non ha ancora abbassato il costo del disegno | `docs/QUADERNO_CARTONI.md` |
| Resta un leggero sfarfallio a 360 gradi | Rocco a 180° e 353°, Zara a 114-124° e 246° | banco, `cartoni/film/RIPRENDERE.md` |

## Compromessi

- **Disegnare in un browser** dà un canvas maturo ovunque, ma senza GPU ogni fotogramma costa decimi di secondo.
- **Riprese vocali in git**: il suono non si può ricalcolare uguale, quindi si conserva. La repo cresce.
- **Impronta sui file impacchettati**: sicura, ma cambia anche quando il compressore dà altri nomi corti alle variabili. 33 scene hanno un'impronta nuova e la stessa immagine.
- **Montaggio svelto** (`veryfast`, crf 16): da 19 a 5,6 secondi su ep02 s05, con file più grandi di un quarto.

## Duplicazioni

- **Due motori.** La prima versione SVG (`cartoni/{cast,luoghi,scene,player}/`, circa 8.700 righe) è ancora nella repo e nei test, ma il film non la usa.
- `ciglia` sta in ep01 e la importano ep02 ed ep03; `quando` è riscritta in tre episodi, oltre a quella di `cartoni/cel/recitazione/`.
- Il metodo è spiegato in più documenti che si allineano a mano.
- **Un fork**: ogni correzione fatta qui o nell'Isola dopo il 25/12/2026 va portata a mano, o non arriva.

## Tentativi falliti o sostituiti

| Tentativo | Perché non ha retto | Che cosa c'è ora |
|---|---|---|
| Pupazzi in SVG | figure piatte, da grafica vettoriale | canvas a inchiostro (RZ-004) |
| 12 disegni al secondo | un fotogramma su due identico, movimento a scatti | 24 (RZ-007) |
| Bordo dipinto attorno alla zampa per farla affondare | sembrava un piattino staccato | la zampa entra nel suolo (PR 126) |
| Spinta della coda senza tetto | oltre la lunghezza dell'osso la coda si ribaltava di circa 100 px | tetto alla piega (PR 132) |
| Adottare Papermotion intero | il suo stato chiede i fotogrammi in ordine; noi giriamo a pezzi e in parallelo | solo l'arco del salto, il resto riscritto senza stato |
| Mescolare voci italiane e inglesi (Kokoro) per i protagonisti | Ray ci ha sentito un accento strano | Sibilia e Qwen (RZ-026). Kokoro resta per le voci provvisorie |
| Tele di servizio piccole (PR 166) | ha rotto la sagoma della barca di ep02 | corretto nella PR 189 |
| «I fotogrammi non dipendono dall'ordine» | con lo sfondo sfocato, sul set, ai bordi restava quello prima | corretto nella PR 211, **dopo** il film |
| Montare il film in una prima versione, poi migliorarlo | gli strumenti nuovi arrivavano troppo in fretta | una rigenerazione sola; il ritmo si è visto tardi |

## Dichiarato, ma da prendere con cautela

- **«Stesse immagini dagli stessi dati»**: verificato sulla stessa macchina. Tra macchine diverse, o con un'altra versione di Chromium, `non rilevato`.
- **«Un film nuovo parte dai motori che ci sono»**: provato con due episodi finti di pochi secondi. Mai con un film vero.
- **«Nessun difetto grave nel film»**: è il giudizio del nostro critico. Ray non ha ancora dato i suoi feedback sul film intero.
- **«Il critico non si salta»**: `critica.md` c'è per quattro episodi su dodici.
- **Importare la voce di Ray come narratrice**: provato solo con file finti.
- **Test verdi**: la CI non dipinge nessun fotogramma, quindi non vede un disegno sbagliato.

## Rischi architetturali

- **Un file comune tocca tutto**: un ritocco a `cartoni/cel/motore/` può far rigirare 318 scene.
- **Dipendenza da Chromium**: un aggiornamento può cambiare i pixel, e nessun test se ne accorgerebbe.
- **Dipendenza dai modelli di voce**: Sibilia non dichiara su quali registrazioni è stata addestrata; la voce `paola-bambina` deriva da una con dati solo per ricerca
  (`cartoni/voce/voce.json`).
- **Video, critica del film e script dell'app** stanno solo nella cartella del progetto, fuori da git.
- **`npm run refs` non è nella CI**, e controlla solo i percorsi citati nei file di codice.

## Incongruenze trovate nella ricognizione

- Il quaderno diceva 317 scene, le PR 203-207 ne contano 318. Contate dai copioni sono 318: mancava una scena di ep11 (21, non 20). Corretto nel quaderno il 25/12/2026.
  Sette sono code segnate `solo: "episodio"`, quindi nel film unito le scene sono 311.
- ep06 dura 5′13″ nel quaderno e 5′20″ in `cartoni/README.md`: non corretto, non si sa quale sia la durata nel film.

## Domande aperte

1. Quanto è durato davvero il giro di rigenerazione, macchina per macchina? I documenti hanno solo una stima (circa 45 minuti a parte).
2. La stessa scena girata su due macchine, o con due versioni di Chromium, dà gli stessi byte?
3. Quanto spesso i thread hanno lavorato caricando l'agente del reparto?
4. Quanti token e quante ore ha chiesto il primo film? `non rilevato`.
5. Da quale commit, e da quale repository, parte NVLL CLICK?
6. Che cosa dirà Ray del film intero: quali difetti sono del motore e quali della regia?
