// cartoni/film/coda.ts — i titoli di coda del primo film: il fiume di notte, le righe, la ninna-nanna.
//
//   npm run cartone:cel -- --prova cartoni/film/fiume.ts
//   fonttools varLib.instancer public/fonts/fraunces-latin.woff2 wght=500 -o fraunces-500.ttf
//   npx tsx cartoni/film/coda.ts --carattere fraunces-500.ttf --uscita coda.mp4
//
// Le righe sono qui sotto e basta cambiarle lì. Serve ffmpeg con drawtext.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { titoloDallaProsa } from "../motore/serie";

const RADICE = resolve(__dirname, "../..");
const FPS = 24;
const DURATA = 68;
const arg = (n: string) => {
  const i = process.argv.indexOf(`--${n}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
/** ffmpeg prende un carattere variabile col suo peso di partenza, che è pesante: per il peso 500 della serie se ne passa uno fermo. */
const CARATTERE = resolve(arg("carattere") ?? join(RADICE, "public/fonts/fraunces-latin.woff2"));

interface Riga {
  testo: string;
  corpo: number;
  y: number;
}
const titoli = Array.from({ length: 12 }, (_, i) => titoloDallaProsa(readFileSync(join(RADICE, "saga/prosa", `ep${String(i + 1).padStart(2, "0")}.md`), "utf8")) ?? "");
/** Ogni cartello: quando compare, quando se ne va, che cosa dice. */
const CARTELLI: { da: number; a: number; righe: Riga[] }[] = [
  { da: 3, a: 14, righe: [{ testo: "Rocco & Zara", corpo: 120, y: 330 }, { testo: "le Terre Annodate", corpo: 42, y: 480 }, { testo: "fine del primo film", corpo: 36, y: 580 }] },
  { da: 16, a: 36, righe: titoli.map((testo, i) => ({ testo, corpo: 36, y: 150 + i * 56 })) },
  {
    da: 38,
    a: 52,
    righe: [
      { testo: "disegnato e animato in codice", corpo: 40, y: 280 },
      { testo: "le musiche", corpo: 30, y: 400 },
      ...["Due mondi", "L'acqua e la notte", "La tempesta e il riparo", "Rocco e Zara", "La Prima Tigre"].map((testo, i) => ({ testo, corpo: 38, y: 455 + i * 56 })),
    ],
  },
  { da: 54, a: 64, righe: [{ testo: "Il viaggio continua nel secondo film", corpo: 46, y: 430 }] },
];

const uscita = resolve(arg("uscita") ?? join(RADICE, "cartoni/out/coda.mp4"));
const tmp = mkdtempSync(join(tmpdir(), "coda-"));
try {
  let n = 0;
  const scritte = CARTELLI.flatMap(({ da, a, righe }) =>
    righe.map((r) => {
      const f = join(tmp, `${n++}.txt`);
      writeFileSync(f, r.testo.replace(/'/g, "’"));
      const forza = `min(clip((t-${da})/1.5\\,0\\,1)\\,clip((${a}-t)/1.5\\,0\\,1))`;
      return `drawtext=fontfile=${CARATTERE}:textfile=${f}:expansion=none:fontsize=${r.corpo}:fontcolor=0xfbf3e0:shadowcolor=0x10162c@0.6:shadowx=0:shadowy=3:x=(w-text_w)/2:y=${r.y}:alpha=${forza}`;
    }),
  );
  execFileSync(
    "ffmpeg",
    [
      "-y", "-v", "error", "-i", join(RADICE, "cartoni/out/cel/prove/.._film_fiume.mp4"), "-i", join(RADICE, "cartoni/brani/ninna_nanna_prima_tigre.mp3"),
      "-vf", [...scritte, `fade=t=out:start_frame=${(DURATA - 3) * FPS}:nb_frames=${3 * FPS}`, "format=yuv420p"].join(","),
      "-af", `loudnorm=I=-20:TP=-2:LRA=11,aresample=48000,apad=whole_dur=${DURATA},afade=t=out:st=${DURATA - 3}:d=3`,
      "-t", `${DURATA}`, "-r", `${FPS}`, "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", uscita,
    ],
    { stdio: ["ignore", "inherit", "inherit"] },
  );
  console.log(`coda, ${DURATA}s → ${uscita}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
