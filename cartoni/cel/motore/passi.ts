// cartoni/cel/motore/passi.ts — quando suonano i passi: quando la zampa tocca terra, non a ritmo fisso.
//
// Puro: legge i fotogrammi di una scena e dà gli istanti dei colpi. Dove chi cammina non è in quadro, o
// c'è ma non lo si vede camminare, resta il ritmo scritto nel copione. L'idea (il suono nasce dal contatto) viene da
// SoundLog di Papermotion, https://github.com/francozanardi/papermotion, commit 1c2e566; il codice è nostro.

import type { Fotogramma, Regia } from "./contratti";
import type { Terreno } from "./peso";

/** Un suono di passi del copione, coi tempi veri: secondi della scena, colpi al secondo. */
export interface Camminata {
  t: number;
  durata: number;
  ritmo: number;
}

/** Da quanto peso in su la zampa è a terra. */
const TOCCA = 0.5;
/** Due zampe che toccano insieme fanno un passo solo (secondi). */
const INSIEME = 0.1;

/** Gli istanti in cui una zampa di `chi` tocca terra, taglio per taglio; e i tagli in cui lo si vede. */
function contatti(ff: readonly Fotogramma[], regia: Pick<Regia, "tagli">, chi: string, piedi: Terreno["piedi"]): Map<number, number[]> {
  const per = new Map<number, number[]>();
  const p = piedi[chi];
  let prima: { n: number; carico: Map<string, number> } | undefined;
  for (const f of ff) {
    const a = p && f.attori.find((x) => x.chi === chi);
    if (!a) {
      prima = undefined;
      continue;
    }
    const n = taglioA(regia, f.t);
    const carico = new Map(
      p
        .appoggi({ x: a.x, y: a.y, s: p.scala * (a.scala ?? 1), t: f.q }, a.posa)
        .filter((q) => q.zampa)
        .map((q) => [q.zampa!, q.carico]),
    );
    const suoi = per.get(n) ?? [];
    per.set(n, suoi);
    if (prima?.n === n && [...carico].some(([z, c]) => c >= TOCCA && (prima!.carico.get(z) ?? 1) < TOCCA)) {
      if (!(f.t - (suoi[suoi.length - 1] ?? -9) < INSIEME)) suoi.push(f.t);
    }
    prima = { n, carico };
  }
  return per;
}

/** Il taglio di un istante: come in ripresa.ts. */
const taglioA = (regia: Pick<Regia, "tagli">, t: number): number => {
  const n = regia.tagli.findIndex((x) => t < x.fino - 1e-6);
  return n < 0 ? regia.tagli.length - 1 : n;
};

/** I colpi di una camminata, in secondi dal suo inizio; niente se `chi` non si vede mai camminare. */
export function colpi(s: Camminata, ff: readonly Fotogramma[], regia: Pick<Regia, "tagli">, chi: string, piedi: Terreno["piedi"]): number[] | undefined {
  const per = contatti(ff, regia, chi, piedi);
  const dentro = (t: number) => t >= s.t - 1e-6 && t < s.t + s.durata;
  const visti = [...per].flatMap(([n, x]) => x.filter(dentro).map((t) => ({ n, t })));
  if (!visti.length) return undefined;
  const cammina = new Set(visti.map((v) => v.n));
  const aRitmo = Array.from({ length: Math.ceil(s.durata * s.ritmo - 1e-9) }, (_, k) => s.t + k / s.ritmo).filter((t) => !cammina.has(taglioA(regia, t)));
  return [...visti.map((v) => v.t), ...aRitmo].sort((a, b) => a - b).map((t) => Math.round((t - s.t) * 1e4) / 1e4);
}
