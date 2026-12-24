// Le stesse schede in movimento: ognuno gira su se stesso (riga sopra) e si muove (riga sotto), quattro per volta.
// Quello che salta o si stacca tra un disegno e l'altro nei fogli fermi non si vede.
//   npm run cartone:cel -- --prova cartoni/cel/schede/moto.ts
import { moto } from "../prove/schede";
import { SCHEDE } from "./index";

export const prova = moto(SCHEDE);
