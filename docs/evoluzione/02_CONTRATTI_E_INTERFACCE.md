# 02 — Contratti e interfacce

> La fonte è il codice: `cartoni/cel/motore/contratti.ts` e, per copione e suoni, `cartoni/motore/montaggio.ts`. Qui si dice che cosa rappresentano e che regole hanno.

## Le regole dei contratti

- Un campo esistente non cambia nome né significato. I campi nuovi sono facoltativi: se mancano, l'immagine è identica.
- Regie e disegni sono funzioni pure del tempo: niente `Math.random`, date o orologi. Il caso è seminato (`dado(seme)`).
- Il `Fotogramma` è fatto solo di dati e si può scrivere in JSON.

## Che cosa rappresenta che cosa

| Cosa | Tipo | Com'è fatta |
|---|---|---|
| Scena | `Regia` | luogo, tagli, e funzioni dell'istante per camera, luce, attori, cose, meteo; interruttori `peso`, `terreno`, `inerzia`; `voluti` per gli strappi fatti apposta |
| Taglio | `Taglio` | fine in secondi, fuoco, primo piano, sfumatura verso il successivo, e se serve un altro luogo |
| Istante | `Istante` | `t` in secondi, `q` al passo dei disegni, durata, tempo del mondo, taglio di adesso, bocca di chi parla, battute |
| Personaggio | `Pupazzo` | id, scala, e una funzione che disegna una posa |
| Posa | `PosaBase` | rotazioni di corpo e testa, sguardo, palpebre, bocca, orecchie, respiro, passo, e campi per il peso; ogni personaggio la allarga |
| Personaggio in scena | `Attore` | chi, dove, posa, scala, luce, riflesso, appoggio |
| Appoggi, punti, molle | `Appoggio`, `Punti`, `Molle` | dove tocca ogni zampa, quali punti guardano le sonde, quali catene restano indietro |
| Ambiente | `Luogo` | misura, linea di terra, `tratti` del suolo, tipo di suolo, strati con la loro parallasse |
| Suolo | `Suolo` | duro, erba, sabbia, fango, neve, acqua; e quanto cede |
| Oggetti ed effetti | `Cosa` → `Inserto` | un tipo, un piano, un avanzamento, dati liberi |
| Camera piana | `Camera` | x, y, z (quanto stringe) |
| Camera sul set | `Obiettivo` | giro, distanza, altezza, mira, dove guarda, lente |
| Mondo del set | `Volume` (`cartoni/cel/set/mondo.ts`) | striscia dell'orizzonte, colore del suolo in ogni punto, piante, oggetti, acqua |
| Luce | `Luce`, `NomeLuce` | sette nomi: albaFredda, giorno, tardoPomeriggio, tramonto, notteTempesta, albaLavata, notteLuna |
| Tempo atmosferico | `Meteo` | vento, pioggia e simili, come funzione dell'istante |
| Disegno finale | `Penna`, `Fotogramma` | la tela con la sua misura; i dati di un fotogramma |

## Tempo e movimento

- 24 disegni al secondo per tutta la saga (`DISEGNI`).
- La regia si aggancia alle battute (`i.battute[2].da`), non ai secondi: se la voce cambia, la recitazione la segue.
- Il movimento che dipende dal passato (coda, passi) si ricalcola guardando indietro nei dati, senza tenere uno stato.
- Sul set le mosse hanno limiti controllati: 12 gradi al secondo di giro, 6% al secondo di avvicinamento, 30 gradi di altezza, 30 gradi tra due tagli sulla stessa testa.

## Copione e suono

- `Episodio` è una lista di `Inquadratura`: id, durata, didascalie (chi, testo, da, a), titoli, entrata, suoni, ambiente, brano, `solo: "episodio"`.
- `Suono` ha nome, volume, durata, e per i passi i `colpi` veri calcolati dalle zampe.
- La bocca è una stringa di cifre 0-9, una ogni 40 ms.
- La partitura è una lista di sezioni con accordi, note e brani tagliati (`cartoni/audio/partitura.ts`).

## Come si parlano i pezzi

| Da | A | Che cosa passa |
|---|---|---|
| adattamento | copione | testo alla lettera, controllato dai test |
| voci | copione e regia | durate, bocche, battute |
| regia | ripresa | fotogrammi di dati |
| ripresa | pagina | JSON e un pacchetto di disegni (esbuild) |
| ripresa | suono | istanti dei passi (`--passi`) |
| ripresa | ripresa | impronta sha256 di dati e disegni |
| macchina | macchina | scene finite in una cartella comune (`--deposito`) |
| reparto | reparto | file, foglio di immagini, `critica.md`, `montaggio.md` |

## Che cosa manca nei contratti

- nessuna figura umana: posa e attrezzi sono da animali;
- nessun contatto tra due figure;
- `peso` e camera che gira sono due sistemi d'ombra diversi, non combinabili;
- nessun numero di versione dei contratti: la compatibilità è una regola, controllata dalle impronte e dagli occhi.
