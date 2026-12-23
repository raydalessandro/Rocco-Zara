// I ciuffi sfocati davanti all'obiettivo.
import { contesto, tela } from "../../../motore/inchiostro";
import { dado, mix } from "../../../motore/numeri";

export function ciuffi(verdi: readonly [string, string, string], seme = 8): () => HTMLCanvasElement {
  return () => {
    const k = tela(900, 520);
    const c = contesto(k);
    const r = dado(seme);
    c.filter = "blur(9px)";
    for (let i = 0; i < 46; i++) {
      const x = 120 + r() * 660;
      const h = 180 + r() * 300;
      const a = (r() - 0.5) * 260;
      c.fillStyle = mix(r() < 0.5 ? verdi[0] : verdi[1], verdi[2], r() * 0.4);
      c.beginPath();
      c.moveTo(x - 12, 520);
      c.quadraticCurveTo(x + a * 0.2, 520 - h * 0.6, x + a, 520 - h);
      c.quadraticCurveTo(x + a * 0.2 + 20, 520 - h * 0.5, x + 14, 520);
      c.fill();
    }
    return k;
  };
}
