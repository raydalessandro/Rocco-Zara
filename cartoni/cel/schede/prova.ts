// Le schede di tutti: un foglio per fotogramma, due pose da otto lati, nell'ordine di index.ts.
//   npm run cartone:cel -- --prova cartoni/cel/schede/prova.ts            un video: un foglio ogni fotogramma
//   npm run cartone:cel -- --prova cartoni/cel/schede/prova.ts --fermo S  un foglio solo, S = numero / 24
import { foglio } from "../prove/schede";
import { SCHEDE } from "./index";

export const prova = foglio(SCHEDE);
