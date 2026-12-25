# 09 — Registro delle decisioni

> Decisioni tecniche e di metodo che hanno dato forma al motore. Le alternative sono quelle che risultano da documenti, commit e PR; dove non risultano è scritto
> `non rilevate`. Una decisione cambiata resta, e dice da che cosa.

| N. | Quando | Decisione | Perché | Alternative considerate | Stato |
|---|---|---|---|---|---|
| D-01 | 2026-09-26 | Il cartone è codice, non immagini generate | stessi dati, stesse immagini; correzioni puntuali; coerenza dei personaggi | generatori di immagini e video (`docs/STILE_CARTONI.md`) | valida |
| D-02 | 2026-09-26 | Disegnare in un browser, codificare con ffmpeg | canvas maturo, stesso risultato dove c'è Chromium | non rilevate | valida |
| D-03 | 2026-09-26 | Pupazzi in SVG | semplici da montare a pezzi | non rilevate | sostituita da D-05 |
| D-04 | 2026-10-26 | La prosa si adatta prima di diventare copione, e lo approva Ray | la prosa intera ripete le immagini | leggere la prosa alla lettera, come nella prima versione | valida |
| D-05 | 2026-12-23 | Rifare l'immagine su canvas, a inchiostro | si voleva un disegno animato, non una grafica | continuare a migliorare l'SVG (PR 64, 65) | valida |
| D-06 | 2026-12-23 | La regia produce solo dati | si può controllare, confrontare, girare a pezzi | la regia che disegna (prima versione) | valida |
| D-07 | 2026-12-23 | Girare per scena | idea di Ray: più leggero, e si gestisce meglio il ritmo | per episodio | valida |
| D-08 | 2026-12-23 | Nessun registro: i pezzi si trovano per nome di cartella | più agenti aggiungono file senza toccarne uno comune | un elenco centrale | valida |
| D-09 | 2026-12-23 | Un agente per mestiere, un file un padrone | dettaglio più curato, meno conflitti | un agente solo che fa tutto | valida |
| D-10 | 2026-12-23 | 24 disegni al secondo | a 12 il movimento scattava | restare a 12 | valida |
| D-11 | 2026-12-23 | Ogni strumento nuovo è spento di base e si prova prima e dopo | non rompere il già girato | accenderlo per tutti | valida; ha lasciato strumenti accesi solo in parte |
| D-12 | 2026-12-23 | Prendere da Papermotion solo l'arco del salto | il suo stato vuole i fotogrammi in ordine | adottarlo intero; ignorarlo | valida |
| D-13 | 2026-12-23 | I luoghi restano dipinti a strati; il set solo dove la storia lo chiede | costa di più e non tutti i personaggi reggono | tutto sul set | valida: 9 scene su 318 |
| D-14 | 2026-12-25 | Per l'Isola si copia il motore, invece di usare `--storia` | decisione di Ray: non mescolare nulla, e i due possono allontanarsi | un motore condiviso con `--storia` | valida; convergenza rimandata |
| D-15 | 2026-12-23 | Voci con Sibilia e Qwen, riprese scelte da un riconoscitore | le prime voci avevano un accento straniero; questi modelli sbagliano a caso | Kokoro, Supertonic, Piper | valida; la narratrice sarà la voce di Ray |
| D-16 | 2026-12-23 | Niente sottotitoli | c'è l'audio | sottotitoli sempre | valida |
| D-17 | 2026-12-23 | Due film, divisi dopo ep12 | il primo ha un finale che regge da solo | un film di oltre due ore e mezza | valida; il secondo è rimandato |
| D-18 | 2026-12-23 | Rigenerare il film una volta sola, su un commit solo | gli strumenti nuovi arrivavano a episodi già girati | montare subito una prima versione | valida; il metodo per i film nuovi rimette la prima versione |
| D-19 | 2026-12-23 | Occhi grandi solo nei cartoni | si legge l'emozione | occhi come nelle schede del libro | valida, scelta artistica |
| D-20 | 2026-12-24 | Staccare i motori dalla storia con un file che dice che film è | usarli per un altro film senza rifare il metodo | copiare la repo e svuotarla | valida; provata solo con un film finto |
| D-21 | 2026-12-25 | Istituire un custode per ogni repository, con lo stesso schema | confrontare in futuro quattro motori senza unirli troppo presto | quattro motori separati per sempre; un motore unico subito (dal mandato) | valida |

Le decisioni sul disegno in volume appartengono all'Isola dei Tre Venti.
