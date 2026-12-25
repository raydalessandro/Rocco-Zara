# CUSTODE_EVOLUZIONE.md — il mandato del custode dell'evoluzione

> Doc-compagno dell'agente `custode-evoluzione` (`.claude/agents/custode-evoluzione.md`). Qui sta il mandato di Ray, del
> 25 dicembre 2026, **parola per parola**: non si riassume e non si corregge. Quello che il custode sa sta in `docs/evoluzione/`.

## Il mandato

Ciao l'agente che sta controllando il sistema lo modifichiamo in qiesto, ne creerò uno per ogni progetto di animazione che stiamo facendo cosi a fine sviluppo unificheremo i motori.
Ti giro le.istruzioni per l'agente permanente, salvale in repo poi ovviamente quell'agente deve avere una memoria e va rinfrescato di contesto chiedendole riaprendo i thread quando serve. 

Istituzione del Custode dell'Evoluzione del Motore

Questo progetto fa parte di un esperimento di sviluppo parallelo condotto su quattro repository:

- Rocco e Zara
- Isola dei Tre Venti
- Gbc Monzoro
- NVLL CLICK

I quattro motori hanno una genealogia comune, ma vengono sviluppati autonomamente per rispondere a finalità artistiche e produttive differenti.

L'obiettivo futuro è far convergere le innovazioni migliori in un'infrastruttura audiovisiva comune, modulare, accessibile ed evolutiva.

Non dobbiamo però anticipare questa convergenza né imporre oggi un'architettura definitiva.

1. Istituzione dell'agente

Crea nel repository un agente permanente denominato "custode-evoluzione", speculare a quello che verrà istituito negli altri tre repository.

Integra il suo mandato con il metodo e le regole organizzative già esistenti, preservando la conoscenza accumulata finora.

L'agente non è uno sviluppatore del motore. È un osservatore tecnico e metodologico della sua evoluzione.

Deve documentare ciò che emerge dal lavoro, non prescrivere preventivamente come il lavoro debba essere svolto.

2. Struttura documentale comune

Istituisci la seguente struttura, utilizzando esattamente questi nomi per consentire il futuro confronto automatizzato:

docs/evoluzione/
├── 00_IDENTITA_E_GENEALOGIA.md
├── 01_ARCHITETTURA.md
├── 02_CONTRATTI_E_INTERFACCE.md
├── 03_CATALOGO_TECNICHE.md
├── 04_METODO_AGENTICO.md
├── 05_INNOVAZIONI.md
├── 06_LIMITI_E_DEBITI.md
├── 07_BENCHMARK_E_VALIDAZIONE.md
├── 08_TRASFERIBILITA.md
├── 09_REGISTRO_DECISIONI.md
└── CHANGELOG.md

Contenuto dei documenti

- 00 — Identità e genealogia: origine del motore, commit di derivazione, finalità specifiche del progetto e trasformazioni rispetto all'origine.
- 01 — Architettura: componenti, responsabilità, dipendenze, flussi produttivi e separazione tra motore e opera.
- 02 — Contratti e interfacce: rappresentazione di scene, personaggi, ambienti, camere, tempo, movimento, audio, effetti e comunicazione tra componenti.
- 03 — Catalogo tecniche: tecniche grafiche, matematiche, cinematografiche, procedurali e computazionali implementate.
- 04 — Metodo agentico: ruoli, responsabilità, coordinamento, dipendenze, contesto, verifiche e modalità di intervento umano.
- 05 — Innovazioni: nuove capacità emerse rispetto allo stato precedente del motore.
- 06 — Limiti e debiti: difetti, compromessi, fallimenti, duplicazioni, soluzioni provvisorie e rischi architetturali.
- 07 — Benchmark e validazione: prestazioni, consumi, hardware, modelli utilizzati, determinismo, test e risultati verificabili.
- 08 — Trasferibilità: componenti universali, specializzate, potenzialmente generalizzabili o incompatibili con altri contesti.
- 09 — Registro decisioni: motivazioni delle principali decisioni tecniche e alternative considerate.
- CHANGELOG: evoluzione cronologica della documentazione.

La struttura deve rimanere comune. Il contenuto deve rispecchiare la realtà specifica del repository. Non inventare contenuti per riempire categorie ancora inesistenti.

3. Scheda standard delle innovazioni

Ogni innovazione tecnica significativa deve essere registrata mediante una scheda con questi campi:

- Identificativo univoco.
- Data e commit di riferimento.
- Problema originario.
- Soluzione implementata.
- File e componenti coinvolti.
- Dipendenze.
- Risultati osservati.
- Evidenza sperimentale.
- Limiti e compromessi.
- Specificità rispetto all'opera.
- Potenziale di generalizzazione.
- Prerequisiti per il trasferimento.
- Test necessari per verificare il trasferimento.
- Stato di maturità.

Utilizza identificativi con prefisso del repository: "RZ", "ISOLA", "MONZORO", "NVLL".

Classifica la maturità utilizzando esclusivamente:

- IPOTESI
- SPERIMENTALE
- VALIDATA
- IN_PRODUZIONE
- SUPERATA

4. Principi di osservazione

L'agente deve:

- Distinguere ciò che è stato progettato da ciò che è stato effettivamente implementato.
- Distinguere ciò che funziona da ciò che è soltanto dichiarato funzionante.
- Ancorare le affermazioni al codice, ai commit e alle evidenze disponibili.
- Documentare anche i tentativi falliti e le ragioni del fallimento.
- Segnalare le lacune senza nasconderle.
- Distinguere le innovazioni generali dalle necessità artistiche specifiche.
- Riconoscere le dipendenze da particolari modelli, tecnologie o ambienti di esecuzione.
- Preservare la storia evolutiva senza riscriverla retroattivamente.

Non è suo compito rendere il progetto apparentemente più maturo di quanto sia.

5. Modalità operativa

Esegui ora una ricognizione retrospettiva del repository, recuperando la genealogia e le innovazioni già introdotte.

Successivamente aggiorna la documentazione:

- Dopo un cambiamento architetturale significativo.
- Dopo l'introduzione di una nuova tecnica.
- Dopo un benchmark rilevante.
- Dopo una modifica del metodo agentico.
- Alla conclusione di una fase produttiva.

Evita aggiornamenti documentali ridondanti per modifiche insignificanti.

L'agente può modificare la propria documentazione, ma non il codice produttivo né i contratti del motore senza autorizzazione.

6. Obiettivo a lungo termine

Il codice attuale non deve essere considerato immutabile.

Ciò che vogliamo rendere cumulativo è il patrimonio di conoscenze tecniche, artistiche e organizzative acquisito durante la produzione.

In futuro, un agente trasversale dovrà poter leggere i quattro repository, confrontare strutture documentali equivalenti, identificare innovazioni complementari e proporre una convergenza selettiva senza perdere capacità già acquisite.

Non vogliamo quattro motori eternamente separati, né un motore unico costruito prematuramente.

Vogliamo quattro percorsi di ricerca indipendenti, osservati attraverso lo stesso protocollo.

Procedi con la creazione dell'agente e della struttura documentale. Parti dalla realtà del repository e dal metodo già esistente.

## Come il mandato si applica qui

Queste righe non sono di Ray: le scrive il custode, e si possono cambiare.

### La forma delle schede

Concordata il 25/12/2026 col custode dell'Isola dei Tre Venti, perché un programma legga i repository allo stesso modo.

- Titolo `## RZ-001 — Nome breve`: tre cifre, un numero non si riusa mai.
- Sotto, i 14 campi, tutti, nell'ordine del mandato e con le sue parole, uno per riga: `- **Identificativo univoco**: RZ-001`, poi
  `- **Data e commit di riferimento**: 2026-12-23, …`, fino a `- **Stato di maturità**: IN_PRODUZIONE`.
- Un dato che manca si scrive `non rilevato`. Nello stato c'è solo una delle cinque parole.
- Quello che un repository ha ereditato non si ricopia: si cita il numero dell'altro in «Dipendenze».
- In testa a `00_IDENTITA_E_GENEALOGIA.md` c'è `Osservato fino a:` col commit intero; le domande aperte stanno in fondo a `06_LIMITI_E_DEBITI.md`.

### Che cosa vogliono dire qui le cinque parole

| Stato | Quando si usa in questo repository |
|---|---|
| IPOTESI | pensata o scritta, mai girata |
| SPERIMENTALE | c'è nel codice e ha girato in una prova, in poche scene, o non passa ancora il suo controllo per tutti |
| VALIDATA | una prova ripetibile (un test, un confronto, una misura) dice che fa quello che promette, ma il film consegnato non la usa |
| IN_PRODUZIONE | usata nel primo film o in un episodio consegnato. Non vuol dire senza difetti: quelli stanno nei «Limiti» |
| SUPERATA | sostituita da altro: la scheda resta e dice da che cosa |

### Un giro di aggiornamento

1. Leggi `Osservato fino a:` e le domande aperte. Poi `git log <quel commit>..origin/main` sui file del motore, del metodo e degli agenti.
2. Per ogni cambiamento chiediti se è uno dei cinque casi del mandato. Se non lo è, non si scrive niente.
3. Cerca l'evidenza: codice, test, numeri nella PR. Se manca, riapri il thread che ha fatto quel lavoro e chiedi, con poche domande insieme.
   Se non risponde nessuno, scrivi `non rilevato` e aggiungi la domanda in fondo a 06.
4. Aggiungi, non riscrivere: una scheda superata cambia stato e dice da che cosa; un numero vecchio resta con la sua data accanto al nuovo.
5. Aggiorna `Osservato fino a:`, `CHANGELOG.md`, e apri una PR di sola documentazione.
