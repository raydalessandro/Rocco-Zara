# CLAUDE.md — regole per sviluppare e manutenere Scrivia

Questo file è per chi (IA o umano) lavora sulla repo. Leggilo prima di toccare
qualcosa. Scopo: muoversi veloci senza rompere i principi del sistema.

## Cos'è Scrivia (in una riga)
La UI/prodotto attorno al **seme** (`seme/`): produce una storia illustrata in
4 fasi, dove l'umano pianta e organizza e le IA lavorano. *"La verità è nel grafo."*

## Router — chi lavora su cosa (orchestrazione)
La repo è organizzata ad **agenti specializzati** in `.claude/agents/`. La sessione
principale fa da **orchestratrice**: legge questo router e **delega al subagente
giusto** (via il tool Agent) prima di toccare quell'area. Ogni agente parte dai
suoi documenti e sa come comportarsi. L'orchestratrice ha la sua disciplina —
instradamento, delega cache-native, ratifica — in `.claude/agents/orchestratrice.md`
+ `docs/ORCHESTRAZIONE.md` (è la sessione principale, il *delegante*: non si spawna).

| Tocchi… | Agente | Regole / doc |
|---|---|---|
| `app/` · `components/` · `app/globals.css` · `public/fonts/` (estetica, UI, layout) | **frontend** | `.claude/agents/frontend.md` + `docs/FRONTEND.md` |
| `test/` · `vitest.config` · CI | **testing** | `.claude/agents/testing.md` + `docs/TEST_SPEC.md` |
| `lib/` harness deterministico (motore, comandi, tipi, brief/book/audit-verdetto/reference/pagePrompts) **tranne** `store.ts`/`supabase/*` e `ai/*`/`images/*` | **backend** | `.claude/agents/backend.md` + `docs/BACKEND.md` (parità Python `seme/` + invarianti) |
| `lib/ai/*` · `lib/images/*` (chiamate ai modelli + generazione foto/video/audio; costi/limiti; MCP lato chiamata) | **ai** | `.claude/agents/ai.md` + `docs/AI_LAYER.md` (frontiera: facciata stabile + registry fresco) |
| `lib/store.ts` · `lib/supabase/*` · migrazioni · bucket · auth (persistenza/storage, M3) | **supabase** | `.claude/agents/supabase.md` + `docs/SUPABASE_SPEC.md` |
| `saga/serializzatore/` (src + cli) · `test/serializzatore.*` · `test/ep.cli.*` — il ponte deterministico saga→Seed + PCG + CLI `npm run ep` | **backend** | stessa qualità/invarianti di `lib/` (determinismo, golden); resta in `saga/` per coesione con SPEC/fixtures (deciso con l'umano) |
| `web/` — il sito statico: app dei bambini (`index.html`+`mondo/`) e sala di regia (`regia/`+`data/`); deploy Vercel | **frontend** | `web/README.md` (dati da `saga/` via raw; indice cast rigenerato con `node web/tools/build_cast.mjs`, sync blindata dal test) |
| comporre i **prompt-immagine** e generare le **scene** (una tavola/pagina) via Manus — saga | **scenografo** *(autoriale)* | `.claude/agents/scenografo.md` + `docs/SCENOGRAFO.md` |
| **consegnare** in repo le immagini HD (scena/intro/catalogo) + aggiornare il registro reference — saga | **illustratore** *(autoriale)* | `.claude/agents/illustratore.md` + `docs/ILLUSTRATORE.md` |
| far **nascere le reference di catalogo** (ritratti canonici riusabili, contesto 1c) via Manus — proposta→validazione→HD→consegna; lavora PRIMA di scenografo/illustratore — saga | **ritrattista** *(autoriale)* | `.claude/agents/ritrattista.md` + `saga/reference/CATALOGO_VISIVO.md` (+ `docs/ILLUSTRATORE.md`/`SCENOGRAFO.md`) |
| scrivere la **prosa** delle puntate (brief → testo, UNA pagina alla volta, in sessione con Ray; scrive solo in `saga/prosa/`) — saga | **prosatore** *(autoriale)* | `.claude/agents/prosatore.md` + `docs/PROSATORE.md` |
| la **carta**: `saga/cartografia/` (pipeline py, geo pack, zones, regni, INDICE_LUOGHI fonte unica; gemelli digest+geo verdi) | **cartografo** | `.claude/agents/cartografo.md` + `docs/CARTOGRAFO.md` |
| i **giri di riordino**: doc al posto giusto, referenze vere, pannelli di stato onesti (mai comportamento, mai canone) | **manutentore** | `.claude/agents/manutentore.md` + `docs/MANUTENTORE.md` |
| i **cartoni animati** nuovi (`cartoni/cel/`, `cartoni/film/`, le scene in `cartoni/episodi/<ep>/cel/`, voci, musica, montaggio, inquadrature, recitazione, peso, luce, vita dei luoghi, regia del film intero): quindici reparti, ognuno coi suoi file — saga | **cartoni-motore** · **cartoni-rocco** · **cartoni-zara** · **cartoni-cast** · **cartoni-luoghi** · **cartoni-vita** · **cartoni-voci** · **cartoni-musica** · **cartoni-adattamento** · **cartoni-inquadrature** · **cartoni-peso** · **cartoni-luce** · **cartoni-regia** · **cartoni-recitazione** · **cartoni-critico** · **cartoni-montaggio** · **cartoni-film** *(autoriali)* | `docs/METODO_CARTONI.md` (come si lavora: chi legge che cosa, consegne, cancelli) + `docs/REPARTI_CARTONI.md` (chi scrive dove) |
| l'**evoluzione del motore dei cartoni e del metodo**: `docs/evoluzione/` (genealogia, schede RZ, limiti, misure, decisioni), e in ordine `docs/{METODO,REPARTI,QUADERNO}_CARTONI.md`; osserva, non tocca codice né contratti | **custode-evoluzione** | `.claude/agents/custode-evoluzione.md` + `docs/CUSTODE_EVOLUZIONE.md` |
| la **prima versione** dei cartoni: `cartoni/{cast,luoghi,scene}/` e gli episodi già girati (ep01-ep04) — saga | **animatore** *(autoriale)* | `.claude/agents/animatore.md` + `docs/ANIMATORE.md` (serie, copione, adattamento e voci valgono anche per i reparti) |

**Confine front/back (regola d'oro).** `lib/` è la *single source of truth*: non si
tocca per l'estetica. Il front **legge** dal back e gli **passa** azioni via gli stessi
contratti (export di `lib/`, comandi, tipi). Così cambiare il look non perde funzioni
e cambiare il back non rompe la UI. Dettaglio in `docs/FRONTEND.md`.

**Lessico e cancelli (regola del canone).** La mappa reale→nostro vive SOLO in
`saga/lessico/mappa.json` (`nomi` + `frasi` + `substrato` = i path dove i nomi reali
sono *voluti*): la leggono sia `applica_lessico.py` sia il linter `test/canon.lint.test.ts`
(3 passate: file interi, blocchi-macchina ```yaml anche nel substrato, battute in-world).
Non aggiungere mai una seconda lista altrove; per cambiare un nome si edita la mappa e
si rilancia lo script. `web/data/cast.json` si rigenera con `node web/tools/build_cast.mjs`
(la sync è nel gate).
Mappa completa degli agenti, **la convenzione (dove vivono agente e doc-compagno)** e
come aggiungerne: `.claude/agents/README.md`.

## Principi da non violare (vengono dal seme)
1. **Autorità umana.** L'umano dà il seme e sceglie (immagini, merge, pubblicazione).
   Niente azioni autonome irreversibili.
2. **Verità nel grafo.** Lo stato vive in artefatti ricostruibili; i passi
   deterministici danno lo stesso output dallo stesso input (stesso `nonce` =
   stessa storia).
3. **Complessità senza costo.** La ricchezza nasce dalla combinatoria di enum
   discreti, non dall'inferenza. L'LLM fa poche cose costose (seeding, prosa).
4. **Scheletro invisibile.** L'ontologia EAR (distinguere/connettere/cambiare)
   dà l'arco ma **non si nomina mai** nell'output.
5. **Due cancelli voluti.** Prosa (creativa) e immagini (Manus) restano passi
   umani/esterni: non automatizzarli "di nascosto".

## Mappa della repo
```
app/            route Next (home, story/[id], impostazioni, api/ai)
components/      UI. Fasi in components/phases/, picker IA in components/ai/
lib/types.ts    dominio (Story, Seed, StoryNode, comandi, ledger…)
lib/engine.ts   motore deterministico (port TS di seme/scripts) — NONCE→storia
lib/commands.ts registry dei comandi (unica fonte di verità) + toMcpTools()
lib/cache.ts    cache dei comandi puri
lib/stages.ts   le 7 tappe dello stelo + le 4 fasi
lib/store.ts    persistenza client (localStorage) — interfaccia sottile → Supabase
lib/ai/         layer AI universale (types, registry, config, providers, client) — agente **ai**
lib/images/     generazione immagini (facciata + provider openai/manual) — agente **ai**
lib/enums.ts    canone EAR/grammatica (etichette UI), specchio di seme_config.yaml
seme/           IL MOTORE DI RIFERIMENTO (Python) + canone + esempio + pytest
```

## Workflow Git — REGOLA MADRE: branch + PR (mai merge diretto)
**Ogni cambiamento passa da una feature branch e poi da una Pull Request. MAI un
merge/push diretto su `main`** — vale per **qualsiasi agente**, sempre, anche per
modifiche piccole (doc, config). È così che si tiene il vantaggio di git con gli
agenti: ogni modifica è rivedibile, la CI gira sulla PR, `main` resta protetto.

- **Sviluppa su una feature branch**; un cambiamento = un commit chiaro (in italiano).
- **Apri una PR** verso `main` (MCP GitHub / `gh`). La **CI gira sulla PR** (push +
  pull_request): si mergia **solo a verde**.
- **`main` si aggiorna SOLO via PR mergiata** — quando l'utente dà l'ok. Niente
  `git push origin HEAD:main`, niente fast-forward a mano sul `main`.
- `main` deploya il **sito `web/`** (app dei bambini + sala di regia) su Vercel ad ogni aggiornamento → ragione
  in più per passare sempre dalla PR.
- **Prima di aprire la PR**: `npm run check` verde in locale (= il job JS della CI; il
  secondo job CI è `pytest seme/tests`, la parità Python).
- **Bundle esterni**: basarli sempre sull'**ultimo `main`** e tenerli piccoli e
  di corsia; un bundle cross-corsia si accetta solo come integrazione una-tantum.
- Resta **nella tua corsia** (vedi router): non sconfinare nell'area di un altro agente.
  Al confine, i confini **dialogano**: fai la tua parte intera e **segnala**; una bozza oltre
  confine è l'eccezione (reversibile, in quarantena) e conta come **debito** finché chi possiede
  l'area non la riprende in carico e l'umano non mergia. Dettaglio: `.claude/agents/README.md`
  → "Regole comuni".

## Prima di committare (obbligatorio)
```bash
npm run check      # vitest (incl. linter canone + cast sync) + typecheck + build
```
Non committare se il check è rosso. Se hai toccato `saga/` o il motore, prova anche la
pipeline dal vivo: `npm run ep -- build ep_demo --graph saga/serializzatore/fixtures/saga_graph.demo.json`.
Verifica i flussi che hai toccato (gate verde è il minimo, non il massimo).

## Convenzioni di codice
- **Scrivi come il codice intorno**: stessa densità di commenti, naming, idiomi.
  Il dominio è in **italiano** (premise/problem/soglia, beat, semi…). Mantienilo.
- **Tutte le mutazioni di stato passano dai comandi** (`lib/commands.ts`). La UI
  e l'IA non scrivono lo `Story` a mano: chiamano `executeCommand`. Così restano
  log + cache + (domani) MCP coerenti.
- **Tutte le chiamate LLM passano dal layer** (`lib/ai`, corsia dell'agente **ai**). Mai
  chiamare un provider direttamente da un componente o da una fase.
- **Nessun segreto nel repo.** Chiavi solo nelle env (vedi `.env.example`).
- Mantieni la palette/estetica "carta" (vars in `app/globals.css`).
- Mobile-first; rispetta safe-area e tap target.

## Come si aggiunge…
- **Un comando** → una voce in `COMMANDS` (`lib/commands.ts`): `name`, `title`,
  `description`, `category`, `params`, `run`. Se è puro/read, marcalo `pure: true`
  (entra in cache). Diventa automaticamente un tool MCP via `toMcpTools()`.
- **Un provider/modello AI o una modalità (immagine/video/audio)** → corsia dell'agente
  **ai**: un adapter in `lib/ai/providers/` (o `lib/<modalità>/providers/`) che implementa
  l'interfaccia adapter, più una voce nel `registry.ts` (modelli + reasoning + caps). La
  facciata e le fasi non cambiano. Dettaglio in `docs/AI_LAYER.md`.
- **Una fase** → un componente in `components/phases/` con la stessa firma
  (`PhaseProps`), e l'aggancio in `Workspace.tsx` + `lib/stages.ts`.
- **Un pacchetto-genere** → segue il modello `seme/packs/` (hook a punti d'iniezione).

## Motore & parità
`lib/engine.ts` è un **port** di `seme/scripts/*.py`. Quando lo estendi, tieni la
**parità** con il riferimento Python e i suoi `seme/tests/`. La riproducibilità
(stesso `nonce` → stesso nodo) è un invariante: non romperla.

## Deploy
- `main` → Vercel pubblica il **sito `web/`**: app dei bambini in prima pagina, sala di regia in `/regia/` (statico: `vercel.json` con
  `framework: null` + `outputDirectory: web`; i dati `saga/…` arrivano da GitHub raw).
- L'app Next **scrivia** (`app/` + `components/`) NON è più deployata: resta come
  **harness di sviluppo** (host di `/api/ai` e `/api/images`, futura workspace R&Z) —
  deciso con l'umano, si rivaluta dopo che Ep01 gira end-to-end.
- Branch → preview automatico. Se 403, è la Deployment Protection del team.
- Non promuovere a `main` per "vedere il deploy": usa il preview del branch.

## In dubbio
Se una scelta cambia struttura/architettura, o tocca un principio qui sopra,
**chiedi all'utente** invece di decidere da solo. Un passo alla volta.
