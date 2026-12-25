# 04 — Metodo agentico

> La regola di oggi è in `docs/METODO_CARTONI.md` e `docs/REPARTI_CARTONI.md`: qui non si ricopia. Qui si osserva com'è fatta, come ci si è arrivati e dove non regge.

## Com'è organizzato

- **Ray** scrive la storia, approva i testi, sceglie voci e brani, guarda i video, decide quello che cambia il film.
- **Una sessione coordinatrice** riceve le sue richieste e apre un thread per lavoro. **I thread** lavorano in container separati, ognuno sul suo ramo.
- **Quindici reparti, diciassette agenti** (`.claude/agents/cartoni-*.md`): ognuno ha i suoi file, un documento da leggere, una consegna e un cancello. Un file, un padrone.
- **Il custode dell'evoluzione** osserva. Fino al 25/12/2026 lo stesso thread teneva in ordine il metodo; quel compito gli resta.

I reparti sono file di istruzioni. Quanto un singolo lavoro sia stato fatto caricando davvero l'agente del reparto, e quanto da un thread che ne leggeva il file,
`non rilevato`.

## Coordinamento e contesto

- Ci si divide per file, quindi i rami si uniscono quasi senza conflitti; chi ha bisogno di un file altrui lo chiede.
- Ogni reparto legge il metodo, i documenti della sua riga, e niente altro.
- Le consegne passano da PR, immagini e due righe su che cosa guardare. Le lezioni vanno in `docs/QUADERNO_CARTONI.md`.
- Una sessione perde il contesto quando finisce: quello che serve ancora deve stare nella repo.

## Verifiche

| Che cosa | Chi | Automatico |
|---|---|---|
| tipi, test, build | CI su ogni PR | sì |
| confine motore/storia, testi approvati, schede dei personaggi, mosse sul set | test | sì |
| sonde, zampe, banco, misura al byte | chi consegna | no: si lanciano a mano |
| fogli, fermi e video | chi consegna, poi il critico | no |
| testi, voci, brani, film | Ray | no |

## Dove interviene una persona

Testo di ogni episodio; voce di ogni personaggio; brani; prove prima e dopo di uno strumento nuovo; l'episodio finito; il film. Dal 23/12/2026 le PR del primo film
e del sistema si uniscono a controlli verdi, per conferma di Ray; non vale per testi, voci, brani e scelte che cambiano il film.

## Come è cambiato

| Quando | Che cosa | Perché |
|---|---|---|
| 2026-09-26 | un agente solo, l'animatore | un motore piccolo e quattro episodi |
| 2026-10-26 | l'adattamento come cancello | la prosa letta intera ripeteva le immagini (RZ-027) |
| 2026-12-23 | otto reparti, dieci agenti (`f7b5bac`) | Ray: più agenti, dettagli più curati (RZ-028) |
| 2026-12-23 | inquadrature, peso, recitazione, musica, vita, film come reparti a sé | ogni miglioria chiesta da Ray è diventata un campo con un padrone |
| 2026-12-23 | il quaderno e il test del confine (PR 103); il metodo in una pagina (`205fafe`, PR 149) | il sistema deve servire per altri film |
| 2026-12-23 | schede e firma dei personaggi (PR 178, 183) | difetti di arti visti da Ray e non dai controlli |
| 2026-12-24 | squadra di cinematografia (`92a2f1e`, PR 174) | la camera a 360 gradi |
| 2026-12-24 | «Un altro film» nel metodo (PR 202, 206, 208) | prova con una storia finta |
| 2026-12-25 | custode dell'evoluzione | quattro repository da confrontare in futuro |

## Che cosa ha funzionato

- Contratti piccoli e facoltativi: molti reparti hanno aggiunto strumenti lo stesso giorno senza cambiare le immagini degli altri.
- Prima e dopo sulla stessa scena: Ray ha potuto dire sì o no a uno strumento guardando.
- Un commit solo per tutta la rigenerazione, uguale su tutte le macchine.
- Un difetto segnalato due volte diventa un controllo, che deve fallire sul difetto di prima.

## Che cosa non ha retto

- **Gli strumenti sono arrivati a episodi già girati**, e le scene si sono rifatte. L'Isola ha scelto di mettere prima scenografie e personaggi.
- **Il critico non ha lasciato traccia dappertutto**: `critica.md` c'è solo per ep01, ep03, ep09 ed ep10, benché il metodo dica che il passo non si salta.
- **La prima versione intera del film si è saltata**, e il ritmo su 78 minuti si è visto solo alla fine.
- **I controlli verdi non vedono i difetti visivi**: tartaruga con gli arti staccati, Zara di spalle, barca bucata erano verdi.
- **Regole del metodo tenute in più documenti** (metodo, reparti, animatore, CEL): si allineano a mano.

## Dipendenze del metodo

Modelli Claude capaci di scrivere e rileggere codice grafico e guardare immagini; container con Chromium e ffmpeg; GitHub con CI; una cartella di progetto
condivisa per i video. Con un modello che non guarda le immagini i cancelli visivi non funzionano.
