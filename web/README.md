# web/ — il sito di Rocco & Zara

Due stanze, un solo sito statico:

- **l'app dei bambini** (`index.html` + `mondo/`), in prima pagina: la mappa dipinta delle Terre Annodate,
  dodici posti (uno per episodio del primo film), chi ci vive, un pezzo di film e una pagina del libro;
- **la sala di regia** (`regia/`), dietro «Per i grandi»: la bibbia del mondo e il generatore di semi.

## L'app (`index.html` + `mondo/`)
| file | cos'è |
|---|---|
| `index.html` | mappa, posti e fogli: tutto il comportamento, senza librerie |
| `mondo/dati.js` | posti, personaggi, battute, prima pagina di ogni episodio (**generato**) |
| `mondo/mondo.webp` | la mappa dipinta |
| `mondo/<luogo>_<n>.webp` | gli strati di ogni posto, dal fondo al davanti |
| `mondo/c_*.webp` · `v_*.mp3` · `f_*.mp4/jpg` | personaggi, voci, pezzi di film |
| `manifest.webmanifest` · `sw.js` | si installa come app e funziona senza rete (installata, mette da parte tutto: circa 25 MB) |
| `icone/` | il logo (`logo.webp`), le icone e le schermate per l'installazione |
| `fonts/` | gli stessi caratteri di `public/fonts/` |

Se si cambia un file `mondo/` tenendo lo stesso nome, chi ha già l'app lo riceve alla seconda apertura;
per farlo arrivare subito a tutti si alza il numero di `COPIA` in `sw.js`.

Paesaggi e personaggi sono esportati dal motore del cartone (`cartoni/cel/`), testi da `saga/prosa/`, voci da
`cartoni/episodi/`. Gli script di esportazione (mappa, posti, personaggi, montaggio dei dati) stanno per ora nella
cartella del progetto, in `app-mondo/sorgenti/`: vanno portati in `web/tools/` quando si aggiunge il secondo giro di posti.
La posizione dei posti sulla mappa è adattata ai bambini: le coordinate vere restano in `INDICE_LUOGHI.json`.

# La sala di regia (`regia/`)

Interfaccia statica (una pagina) per consultare la bibbia del mondo e generare semi di puntata.
**Non ha dati hardcoded:** legge tutto a runtime dai file della repo. Modifichi un file → ricarichi la pagina → la UI è aggiornata.

## Pezzi
| file | cos'è |
|---|---|
| `regia/index.html` | guscio + CSS (tema "Atlante del Vespro") + schermata di caricamento |
| `regia/app.js` | il motore: scarica i dati, li adatta e disegna le sezioni |
| `data/*.json` | livello **narrativo** (prosa che non vive altrove nella repo) |
| `tools/build_cast.mjs` | rigenera `data/cast.json` dalle schede comprimari |
| `img/` | illustrazioni (vedi `img/README.md`) |

## Sezioni
Plancia (+ **Cosmologia**) · Personaggi · **Cast** · I Regni · Atlante · **Archi & Trama** · La Storia · Ritornelli & semi · Banco.

- **Archi & Trama** (nuova, *«la verità è nel grafo»*) sostituisce la vecchia *Il Viaggio*:
  legge il grafo canonico degli episodi e disegna i **7 archi** in ordine di viaggio, con un
  cappello di prosa per arco e le **24 puntate** in accordion (regno·zona·bioma, POV, nodo/Luogo
  Antico, problema→soglia→risoluzione, tema/pugno, creatura, faccia della Serpe, semi piantati/fioriti).
  In coda i **fili della stagione** (semi pianta→fiorisce, debiti apre→chiude, richiami, traccia di Toraki).
  Si aggiorna da sola quando cambia il grafo.
- **Personaggi** e **Atlante** hanno gli **slot immagine** legati al registro entità: quando la
  reference esiste la mostrano, altrimenti un placeholder con lo **stato** (`confermata`/`da generare`)
  e il `descriptor` come direzione artistica — la sala di regia è anche il cruscotto del ritrattista.

## Da dove legge i dati

**In diretta dai file canonici della repo** (editi lì → la UI cambia):
- regni → `saga/cartografia/regni/<id>/regno.json` + `societa.json`
- atlante (griglia 5×5, terre, quote, acque, città-rovina) → `saga/cartografia/regno/atlante.json`
- **geo pack** (cella + coordinate dei luoghi, cruscotto Atlante) → `saga/cartografia/geo/INDICE_LUOGHI.json`
- la Serpe → `saga/cartografia/regni/pianura_alta/la_serpe.json`
- **trama** (archi, 24 episodi, semi/debiti/richiami) → `saga/trama/saga_graph.json` *(la verità della trama)*
- **registro entità** (descrittore + reference/imageUrl + stato di generazione) → `saga/serializzatore/state/entities.json`
- **Cast**: l'indice da `web/data/cast.json`; ogni **scheda** è caricata al volo da `saga/bible/comprimari/<slug>.md` quando la apri
- **Cosmologia** → `saga/bible/COSMOLOGIA.md`

**In `web/data/`** (prosa sintetizzata, anch'essa nella repo e modificabile):
`personaggi.json` (Rocco/Zara + Toraki) · `archi.json` (cappello di prosa per arco + etichette dei fili) · `ritornelli.json` · `narrativa.json` (pitch, motore nascosto, 7 zone, Luoghi Antichi, atlante editoriale) · `origine.json` (i 5 capitoli) · `cast.json` (indice del cast, **generato**) · `viaggio.json` (residuo: A/B-story, spirale, scalata della Serpe — riusato nell'header di *Archi & Trama*).

> **Confine:** `web/` **legge** dal canone (`saga/…`) e non lo scrive mai; la prosa editoriale che non
> vive altrove sta in `web/data/*.json`. La trama vera è nel grafo — *«la verità è nel grafo»*.

### Rigenerare l'indice del cast
Quando aggiungi/rinomini schede in `saga/bible/comprimari/`, dalla root della repo:
```bash
node web/tools/build_cast.mjs
```
(L'arco di ogni scheda è dedotto da `MAPPA_CAST.md`; gli override editoriali sono in cima allo script.)

### Immagini
Vedi `img/README.md`. In breve: metti il `.webp` al posto giusto e appare da solo —
`web/img/regni/<id>.webp` (regni), `web/img/cast/<slug>.webp` (comprimari) e `web/img/cast/char_*.webp`
(protagonisti), `web/img/luoghi/<entityId>.webp` (i 16 luoghi). Finché non c'è: per i regni resta la
direzione artistica (palette + prompt da `estetica` in `regno.json`); per personaggi e luoghi resta un
placeholder con lo **stato** e il `descriptor` dal registro entità (cruscotto reference del ritrattista).

### Come avviene il caricamento
`app.js` prova prima il **percorso relativo** (`../../saga/…`, `../data/…`) — funziona servito dalla repo / da Pages / da un Vercel project con root su `web/` — e se fallisce ripiega su **GitHub raw** (`raw.githubusercontent.com/raydalessandro/Rocco-Zara/main/…`, fallback `master`). Tutte le richieste usano `cache:'no-store'`.

## Aprirla in locale
Doppio-clic (`file://`) → il browser blocca il fetch locale. Servila via http:
```bash
cd web && python3 -m http.server 8000   # http://localhost:8000 (app) · /regia/ (sala di regia)
```
Da `file://` ripiega comunque su GitHub raw (mostra l'ultimo commit).

## Deploy

### Vercel (consigliato per questa repo)
La repo ha già l'app Next "scrivia" (`vercel.json` → framework nextjs). Per pubblicare **la sala di regia statica** come progetto a parte:
1. Vercel → New Project → stessa repo.
2. **Root Directory = `web`**, Framework Preset = **Other**, niente build command, Output = `web`.
3. I `saga/…` stanno fuori da quella root: l'app li prende da **GitHub raw** (fallback automatico). `web/data/…` e `web/img/…` sono serviti dal deploy.

### GitHub Pages (alternativa)
Pages serve l'intera repo, quindi anche i `../../saga/…` relativi funzionano: Settings → Pages → branch `main`, root → `https://raydalessandro.github.io/Rocco-Zara/web/`.

## Nota sullo stack (immagini in arrivo)
Questa è la **sala di regia / bibbia** (strumento interno): statica va benissimo ed è già pronta per le immagini (slot + direzione artistica). Per il **libro illustrato pubblico** conviene invece una route nell'app Next esistente (`app/`), che ha già `app/api/images/route.ts` e `next/image`: lì le illustrazioni vanno ottimizzate e impaginate. I due usi possono convivere su due progetti Vercel dalla stessa repo.

## Se il branch di default non è `main`
In cima a `regia/app.js`: `const BRANCHES = ['main','master'];` — ordine dei fallback per GitHub raw.
