# ep04 — Il primo nodo · il montaggio

> Le inquadrature e le parole sono in `adattamento.md` (testo approvato). È la prima delle quattro salite del film
> (`cartoni/film/ritmo.md`): la notte sale fino a s17, si ferma in s18, e da s22 si scende.

## I gruppi di regia

Le cose comuni sono in `cel/comune.ts` (parole, notte, massi, pose) e `cel/corte.ts` (chi sta attorno alla pietra).

| Gruppo | Scene | Luogo | Che cosa si deve sentire |
|---|---|---|---|
| La sera | s01-s03 | Coppelle, canneto, Altura | una sera qualunque, col coro; poi un grido |
| La piena | s04-s07 | Rivalba dall'alto, rive basse | tutti sanno che cosa fare, tranne Zara |
| Due denti | s08-s16 | i massi, il varco | chi sa il peso lo insegna, chi è grande si mette in mezzo |
| Il punto più alto | s17-s21 | il lago, i massi | tutto fermo; poi un passo di lato, e si riparte |
| L'alba | s22-s26 | varco, Coppelle | stanchi e interi; e manca il pegno |
| Il nodo | s27-s30 | la pietra da vicino, il lago | un gesto piccolo, e il lago risponde |
| A valle | s31-s33 | i massi, Coppelle | finito bene, con un'ombra di domanda |

## I passaggi

Regola in `docs/REGIA_FILM.md`. Dove cambiano posto o ora si sfuma, piano, come ha chiesto Ray.

| Entra | Come | Perché |
|---|---|---|
| s01 | nero, le rane si sentono già | comincia l'episodio |
| s02 | dissolvenza 2 s | dalla pietra al canneto |
| s03 | stacco netto | il grido interrompe il coro: è l'unico cambio di posto che deve far trasalire |
| s04 | dissolvenza 2 s | dalla sera alla notte |
| s05, s07, s08, s10, s12, s13, s15, s18 | dissolvenza 1,5 s | tra il varco e i massi, nella stessa notte |
| s17 | dissolvenza 2 s | passa mezza notte |
| s22 | nero 2,6 s | passa il resto della notte |
| s24, s31, s32 | dissolvenza 2 s | si sale, si scende, si torna alla pietra |
| s29 | stacco | «nell'attimo esatto»: il quadro si apre col coro |
| le altre | stacco | stesso posto, stessa luce |

Dentro le scene che stanno in due posti (s06, s17, s29) sfuma il taglio (`Taglio.sfuma`).

## I silenzi da tenere

- s10-s11: solo l'acqua; «Reggo io» non ha musica sotto.
- s14: dopo «TIENE!» il grido passa lungo la riva, senza musica.
- s18: né rane né musica né acqua; almeno quattro secondi tra «tacevano» e la frase dopo.
- s25: la custodia vuota.
- s28: il nodo si chiude dopo l'ultima parola; l'ultimo suono è la corda, e subito dopo riprende il coro (s29).
- s29: dopo la frase si resta ad ascoltare, almeno quattro secondi di sole rane.

## Se si rifà una voce

Tagli e gesti seguono le parole (`scena()` in `cel/comune.ts`). I `suoni` del copione invece sono secondi scritti: vanno
rimessi sui momenti che le scene esportano (`FISCHI` s03, `PRESA` s06, `CROLLA` s07, `POSA` s09, `COLPO` s13, `CICLO` s16,
`SU` s25, `MORSO` e `POGGIA` s27, `CHIUDE` s28, `FIATI` s31).

## Per la rigenerazione unica (23/12/2026)

La versione vista da Ray è la prima. Le regie qui hanno già le migliorie e aspettano il giro finale di tutto il film. Stesse voci, stessi tagli, stessi 441,7 secondi. Le regole nuove stanno in un posto solo, `gira(...)` in `cel/comune.ts`:

- **colori** dalla mappa del film, con un 30% di luna in più di notte perché i musi si leggano; s03, s21 e s22 passano da un'ora all'altra;
- **volti** con `recita`, e un gesto per scena agganciato a una parola; in s17, s18, s23 e s30 la vita del volto è abbassata, lì si sta fermi;
- **peso** a terra; sull'argine delle rive basse `appoggia: true`;
- **zampe sul terreno** (`terreno: true`, docs/PESO.md) in tutte le scene di rivalba: la regia dà solo la strada, `y: rivalba.terra(x)`.
  Nelle rive basse è spento finché la quota del luogo non è quella dipinta (s07 è l'altra scena dove servirebbe).

Dalla critica del film: s14 finisce prima che si veda il bordo dell'acqua (L2), in s20 i nasi non si toccano più (I2), l'ombra rimasta in s27
(S2) è sparita con le ombre scritte a mano.

Inquadrature: restano quelle di prima; la grammatica di `docs/INQUADRATURE.md` le conferma dove le ho confrontate (s07, s18, s20, s23).

`--sonde` segnala zampe che scivolano nei giri sul posto (s03, s12) e in s11, dove le zampe entrano nell'acqua: guardate, non si vedono. Quando Rocco è già dentro l'acqua (s13, s14, s17, s23) ha `appoggia: false`, così l'ombra non si accende e si spegne.
