// cartoni/cel/inquadrature/teste.ts — dove sta la testa dei protagonisti, da dove poggiano. Misurate sui fogli di ep01
// (scala 1). Chi si abbassa, si sdraia o corre ha la sua: si corregge con `dx` e `dy`.

import type { Testa } from "./index";

const ALTA = {
  /** in piedi, il muso verso sinistra */
  rocco: { dx: -215, dy: -615, h: 430 },
  /** seduta */
  zara: { dx: 5, dy: -426, h: 230 },
} as const;

export function testaDi(chi: keyof typeof ALTA, x: number, y: number, { dx = 0, dy = 0 } = {}): Testa {
  const a = ALTA[chi];
  return { x: x + a.dx + dx, y: y + a.dy + dy, h: a.h };
}
