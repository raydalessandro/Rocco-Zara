// cartoni/cel/set/mondi.ts — i luoghi in volume, per nome (il nome è la cartella in luoghi/).
import { mondo as campo } from "../luoghi/giro_campo/mondo";
import { mondo as conca } from "../luoghi/giro_conca/mondo";
import { mondo as prato } from "../luoghi/giro_prova/mondo";
import { valico } from "../luoghi/giro_valico/mondo";
import { creaMondo } from "./mondo";

export const MONDI: Record<string, ReturnType<typeof creaMondo>> = {
  giro_prova: creaMondo(prato),
  giro_campo: creaMondo(campo),
  giro_conca: creaMondo(conca),
  giro_valico: creaMondo(valico("albaLavata")),
  giro_valico_sole: creaMondo(valico("tardoPomeriggio")),
};
