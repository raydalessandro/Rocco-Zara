# 08 — Trasferibilità

> Un giudizio del custode al commit osservato, non un progetto di convergenza. L'unico trasferimento avvenuto è il fork dell'Isola dei Tre Venti (00):
> 122 file identici su 139 sono partiti senza modifiche. Che siano anche **serviti** è una domanda per il custode dell'Isola.

## Universali

Valgono per qualunque film, anche con un altro modo di disegnare.

| Componente | Schede | Che cosa chiede |
|---|---|---|
| Tempi e bocca dalle voci | RZ-002 | riprese registrate |
| Regia come funzione del tempo, fotogramma di dati | RZ-003 | nessun caso non seminato |
| Impronta, ripresa per scena, deposito tra macchine | RZ-006, RZ-022 | dati serializzabili, ffmpeg |
| Misura e confronto al byte | RZ-023 | RZ-003 |
| Scoperta per nome, confine controllato, `--storia` | RZ-005, RZ-025 | una convenzione di cartelle |
| Scelta delle riprese vocali | RZ-026 | 15 GB di memoria, i modelli |
| Adattamento come cancello, reparti con un padrone | RZ-027, RZ-028 | una persona che approva |
| Suono: rumori, missaggio, partitura | — | — |

## Generalizzabili, con lavoro

| Componente | Schede | Che cosa manca |
|---|---|---|
| Grammatica delle emozioni | RZ-009 | una testa misurata per ogni figura; l'arco di Rocco e Zara è da togliere |
| Recitazione sopra la regia | RZ-010 | una posa con gli stessi comandi del volto |
| Peso, terreno, passi sonori | RZ-011, RZ-012, RZ-014 | oggi pensati per quadrupedi visti di lato |
| Molla senza stato, salto | RZ-015, RZ-016 | catene di punti della figura |
| Sonde | RZ-013 | punti del corpo per ogni personaggio |
| Schede e firma | RZ-019 | una tela finta, o un altro modo di confrontare i disegni |
| Vita sullo sfondo | RZ-020 | separare gli abitanti dal meccanismo |
| Mappa di luce e colori | RZ-008 | valori nuovi |
| Mosse di camera e i loro limiti | RZ-021 | una camera con giro, distanza e altezza |

## Specializzati

| Componente | Schede | Perché |
|---|---|---|
| Disegno a inchiostro su canvas | RZ-004 | è uno stile; la gamma di forme è da animali |
| Dettagli che affiorano, banco | RZ-018 | serve solo a chi gira attorno a disegni piatti |
| Set 2,5D | RZ-021 | con volumi veri si fa in un altro modo |
| Arti che nascono dal corpo | RZ-017 | quadrupedi fatti di cerchi |

## Incompatibilità note

- `peso` con la camera che gira.
- Una simulazione che tiene uno stato fotogramma per fotogramma, con la ripresa a pezzi e in parallelo.
- Figure in volume con recitazione, inquadrature e vita di oggi: sono scritte per attori a strati. Per l'uso che ne fa l'Isola vedi le sue schede.
- Persone, con gli attrezzi del corpo che ci sono.

## Dell'opera, da non portare

Personaggi, luoghi, oggetti, episodi, voci, brani, `cartoni/audio/temi.ts`, abitanti dei luoghi, valori dei colori, l'arco delle inquadrature.

## Dipendenze dall'ambiente

Chromium con canvas 2D, Playwright, ffmpeg, esbuild, Node 22; Python con i modelli di voce. Nessun servizio a pagamento per girare; Suno per i brani. La GPU non serve e non si usa.
