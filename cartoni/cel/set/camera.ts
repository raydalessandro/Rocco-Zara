// cartoni/cel/set/camera.ts — una camera che sta in un posto vero e può girare attorno alle figure. Puro.
//
// Il mondo, a terra: x verso destra e z verso di noi quando la camera è a giro 0; y è l'altezza, in su.
// Un'unità è un pixel del quadro quando la figura si vede a grandezza 1, come nel resto di cel.
// L'inquadratura si alza e si abbassa facendo scorrere il quadro, non inclinando la camera: i dritti restano dritti,
// e chi è dipinto su un piano (erba, alberi) non si deforma.

export interface Obiettivo {
  /** da che parte sta, attorno al punto guardato (radianti): 0 di fronte, π/2 alla nostra destra */
  giro: number;
  /** quanto è lontana dal punto guardato, e quanto è alta */
  lontana: number;
  alta: number;
  /** il punto guardato: a terra [x, z], e l'altezza che finisce a metà quadro */
  mira: readonly [number, number];
  guarda: number;
  /** la lente: più è lunga, meno la prospettiva si sente (px) */
  lente: number;
}

export interface Visto {
  /** dove cade nel quadro 1920×1080 */
  x: number;
  y: number;
  /** quanto è grande lì, e quanto è lontano dalla camera */
  k: number;
  d: number;
}

/** La quota dell'orizzonte nel quadro. */
export const orizzonte = (o: Obiettivo): number => 540 - ((o.alta - o.guarda) * o.lente) / o.lontana;

export function vista(o: Obiettivo): (x: number, y: number, z: number) => Visto {
  const c = Math.cos(o.giro);
  const s = Math.sin(o.giro);
  const su = orizzonte(o);
  return (x, y, z) => {
    const dx = x - o.mira[0];
    const dz = z - o.mira[1];
    const d = o.lontana - (dx * s + dz * c);
    const k = o.lente / Math.max(1, d);
    return { x: 960 + (dx * c - dz * s) * k, y: su + (o.alta - y) * k, k, d };
  };
}

/** Dove sta la camera, a terra. */
export const posto = (o: Obiettivo): [number, number] => [o.mira[0] + Math.sin(o.giro) * o.lontana, o.mira[1] + Math.cos(o.giro) * o.lontana];

/** La camera messa in un posto e puntata su un altro: il posto non si muove, quindi girando la testa fa una panoramica. */
export const daPosto = (p: readonly [number, number], mira: readonly [number, number], altro: Pick<Obiettivo, "alta" | "guarda" | "lente">): Obiettivo => ({
  giro: Math.atan2(p[0] - mira[0], p[1] - mira[1]),
  lontana: Math.hypot(p[0] - mira[0], p[1] - mira[1]),
  mira,
  ...altro,
});

/** Un angolo fra −π e π. */
export const angolo = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
/** Verso dove guardare, da un punto a un altro del terreno (lo stesso conto di `yaw`). */
export const verso = (da: readonly [number, number], a: readonly [number, number]): number => Math.atan2(a[0] - da[0], a[1] - da[1]);
