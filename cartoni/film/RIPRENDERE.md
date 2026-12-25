# Il primo film: punto fermo del 25/12/2026

> Chiesto da Ray il 25/12/2026, prima di passare a un'altra storia. Qui c'è a che punto è il film, che cosa resta aperto e come si riprende.
> Tenuto da `cartoni-film`. Quello che si è imparato sta in `docs/QUADERNO_CARTONI.md`.

## Che cosa c'è

- **Il film**: ep01-ep12, 78′34″, girato tutto sul commit `0280a49326f5cf4c1a29649298a176c3665979eb`. Nessun difetto grave conosciuto.
- **I video** non stanno nella repo ma nella cartella del progetto, in `film-intero/`: `film-720p.mp4` intero, tre parti in HD (`film-hd-1…3`), gli episodi alla
  qualità piena in `deposito/epNN-intero/`, le scene in `deposito/scene/`. `unisci.ts` li ricuce in circa mezz'ora.
- **Dopo il film** i motori sono stati staccati da questa storia (PR 203-208): il disegno è lo stesso, ma 33 scene hanno un'impronta nuova.
- **L'app** (`web/`, PR 209) è in linea. Gli script che esportano mappa, luoghi, personaggi e logo stanno solo nella cartella del progetto, `app-mondo/sorgenti/`.

## Che cosa si aspetta da Ray

1. **I suoi feedback sul film intero.** Nessuna scena si rigira prima.
2. **La prova dell'app** a casa.
3. **La narratrice con la sua voce**, quando vorrà: le 64 frasi di ep01 da leggere sono in `voci-ep01/voce-di-ray/`, nella cartella del progetto.

## Che cosa resta aperto

Si corregge tutto in un giro solo, insieme ai feedback di Ray. I fermi immagine di F1-F25 sono in `film-intero/critica/difetti-critico.md`, nella cartella del progetto.

| # | Minuto del film | Che cosa | Reparto |
|---|---|---|---|
| F1 | 2:55 | Zara scurisce da sola nell'ombra di Rocco, il prato attorno resta al sole | regia ep01, luce |
| F3 | 13:56 | il quasi sorriso di Zara dura un secondo: ne servono due e mezzo | film, regia ep02 |
| F5 | 26:23 | una pietra dietro la lontra sembra un paio d'ali | regia ep04 |
| F6 | 30:16, 33:28, 40:39 | la zampa alzata di Rocco non ha gomito | rocco |
| F8 | 38:34 | il ghiro cade dal cielo | regia ep06 |
| F9 | 39:00 | la testa della Leonessa è tagliata mentre parla | regia ep06, inquadrature |
| F10 | 39:39 | la Scoiattola compare dal nulla, ultima immagine dell'episodio | regia ep06 |
| F11 | 42:07 | la lastra compare e scompare da sola | regia ep07 |
| F14 | 44:31 | la brina sulle ciglia di Rocco pare una fila di denti | recitazione, rocco |
| F16 | 50:48 e altri otto punti | dissolvenza fra due quadri uguali: due o tre Rocco affiancati | regia ep08, montaggio |
| F18 | 51:15, 51:48 | la cintura e il nodo compaiono da soli | regia ep08 |
| F20 | 58:50 | Zara e la cammella si confondono | regia ep09 |
| F22 | 63:44 | visti dall'alto gli animali sono sagome piatte | cast, regia ep10 |
| F23 | 63:58 | l'occhio mezzo chiuso di Rocco pare rabbia | recitazione, regia ep10 |
| F25 | 74:26 | il bianco dell'urto dura 5,6 secondi, tre in silenzio | film, regia ep12 |
| F2, F4, F7, F12, F13, F15, F17, F19, F21, F24 | 9:11, 14:31, 35:29, 43:07, 43:35, 46:23, 50:49, 56:32, 60:50, 72:46 | dieci rifiniture | vedi l'elenco coi fermi |
| P3 | 10:58 | in barca Rocco di tre quarti ha un occhio solo (in ep01 è a posto) | rocco |
| P5 | 28:49 | Rocco quasi di spalle: l'occhio è una fessura sul bordo del muso (in ep03 è a posto) | rocco |
| P6 | 8:42 | Zara che dorme: macchia sfumata sul fianco, dove due strisce si toccano | zara |
| s14 | ep01 s14, da 16,0 a 17,7 s | le sonde contano le quattro zampe di Zara che scivolano, fino a 125 px; da guardare | regia ep01, peso |
| 360 | scene sul set | leggero sfarfallio a pochi angoli: Rocco a 180° e 353°, Zara a 114-124° e 246° | rocco, zara |

P3, P5 e P6 venivano da un elenco precedente ed erano rimasti senza stato: riguardati nel film il 25/12/2026. Dello stesso elenco S4, O11, P13 e i silenzi di ep02 (A1) non si vedono e non si misurano più (un fotogramma al secondo, una soglia di -60 dB).

**Le voci.** Ray ha scelto narratrice, Rocco, Zara, la Cècca e il fratello di Zara. Le altre 24 di `cartoni/voce/voce.json`, da Brénta in ep02 in poi, sono
provvisorie. Ray, 23/12/2026: «possono anche andare per ora così».

**I debiti del sistema** sono in `docs/REPARTI_CARTONI.md`, «Debiti aperti». **Il secondo film** è rimandato: le bozze di ep13-ep16 sono nei loro
`adattamento.md`, stato `proposta`; gli appunti in `cartoni/film/secondo-film.md`.

## Come si riprende

1. I feedback di Ray si aggiungono alla tabella, coi minuti del film.
2. Si corregge per reparto, prima i disegni (`rocco`, `zara`, `cast`) e poi le scene: una zampa corretta cambia tutte le scene in cui c'è.
3. Un commit solo, e si rigira (`docs/METODO_CARTONI.md`, «La rigenerazione, come si fa»). Con `--confronta` le scene la cui immagine non è cambiata si tengono.
4. Il critico riguarda il film partendo da questa tabella.
