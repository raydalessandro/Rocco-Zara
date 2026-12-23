# REGIA_FILM.md — come si dirige il film intero

> Doc-compagno di `.claude/agents/cartoni-film.md`. Chiesta da Ray il 23/12/2026: «Sono episodi diversi, ma è sempre
> la stessa storia, quindi diventano episodi di un film […] che sul film dia anche i ritmi delle scene in tutto il film e
> degli episodi.» La mappa, episodio per episodio, è in `cartoni/film/ritmo.md`. La regia delle singole scene è un altro
> mestiere: `docs/REGIA_CARTONI.md`.

## Che cosa decide, e che cosa no

| La regia di film dà | A chi |
|---|---|
| durata obiettivo, parole da dire, numero di scene, dove si tace | adattamento |
| dove sta il punto alto, quanto dura la calma dopo | regia, montaggio |
| come finisce un episodio e comincia il successivo (nero, dissolvenza, suono che anticipa) | montaggio, voci |
| dove si canta, quale tema torna e quando la musica tace | musica |
| stagione e ora di ogni episodio | luoghi, regia |

Non scrive testi, non gira scene, non monta, non tocca la prosa. Un obiettivo **non è un cancello**: se una scena chiede
più tempo lo prende, e la mappa si corregge. Le scelte che cambiano il film (durata, uno o due film, canzoni) sono di Ray.

## Come si stima una durata

Si misura sull'episodio finito, non sulla prosa letta ad alta voce. Ep01, 403 secondi:

- 38 secondi di coda cantata, 365 di storia;
- 778 parole dette sulle 1670 della prosa (47%), quindi **2,1 parole al secondo**, silenzi compresi;
- la voce occupa 239 secondi: circa due terzi della storia. Il resto è aria, ed è voluto.

Per un episodio nuovo: `(durata − canzoni) × 2,05` dà le parole da dire (1,9 se è un episodio quieto o d'azione, dove si tace).
Sopra 2,2 la voce corre dietro alle immagini.

Si parte dalla misura larga, circa il 60% della prosa: Ray preferisce un film più lungo, o due film, a uno compresso. Quello che si
toglie si toglie perché non regge all'orecchio, non per stare nei minuti.

Una scena dura in media 10-14 secondi (ep01: 28 scene).

Quando un episodio è finito si scrive in `ritmo.md` la durata vera e si rifà la somma.

## Le regole del ritmo, per bambini piccoli

1. **Un solo punto alto per episodio.** Il resto lo prepara o lo lascia andare.
2. **Dopo il punto alto si scende**: almeno un minuto di calma prima della fine, con un posto sicuro in quadro.
3. **La paura si chiude dentro l'episodio** in cui nasce. Quello che resta aperto è una domanda, non uno spavento.
4. **Nel pericolo si vede chi protegge**: non passano più di 20 secondi senza Rocco, o un'altra faccia amica.
5. **Mai due episodi di fila allo stesso passo**: se uno corre, il successivo si apre fermo.
6. **Il silenzio è una scelta di regia.** Prima di una frase che conta la musica smette, non cresce.
7. **Un ritornello torna uguale**: stessa inquadratura, stesso suono (la pietra tiepida, la zampa sull'involto, l'ombra). Il
   bambino lo riconosce prima della voce.

## Dall'episodio al film

Lo stesso girato serve a due montaggi. Che il film sia uno o siano due non cambia niente per chi gira:

| | Episodio da solo, o puntata | Film |
|---|---|---|
| Titolo di testa | «Rocco & Zara», «ep01 — …» | uno solo, sulla canzone della partenza (fine di ep01) |
| Titolo dell'episodio | sì | no |
| Nome del regno | no | sì, 4 secondi sul primo paesaggio di ogni volume, senza fermare la storia |
| «continua in…» | sì | no |
| Coda | corta | solo quella di ep01, perché ci sta la canzone |
| Titoli di coda | no | in fondo a ogni film |

Perché funzioni, i titoli stanno solo in testa o in coda, **mai sotto la narratrice o in una scena di storia**. Il motore
oggi monta gli episodi così come sono: la versione film è un debito aperto in `docs/REPARTI_CARTONI.md`.

I passaggi tra episodi: **nero** se passa tempo, **dissolvenza** se la storia continua, **suono che anticipa** quasi sempre (il primo
rumore del posto nuovo si sente già sul nero). Due stagioni diverse si separano col nero.
