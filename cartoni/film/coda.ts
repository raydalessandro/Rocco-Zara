// cartoni/film/coda.ts — i titoli di coda del film: un video dietro, le righe, un brano.
//
//   npm run cartone:cel -- --prova cartoni/film/fiume.ts
//   fonttools varLib.instancer public/fonts/fraunces-latin.woff2 wght=500 -o fraunces-500.ttf
//   npx tsx cartoni/film/coda.ts --carattere fraunces-500.ttf --uscita coda.mp4
//
// Le righe, il video dietro e il brano li dice film/film.ts. Serve ffmpeg con drawtext.

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { RADICE, STORIA, USCITA, ilFilm, parte, titoloDi } from "../render/storia";

const FPS = 24;
const arg = (n: string) => {
  const i = process.argv.indexOf(`--${n}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
/** ffmpeg prende un carattere variabile col suo peso di partenza, che è pesante: per il peso 500 della serie se ne passa uno fermo. */
const CARATTERE = resolve(arg("carattere") ?? join(RADICE, "public/fonts/fraunces-latin.woff2"));

async function main(): Promise<void> {
  const film = await ilFilm();
  if (!film.coda) throw new Error("film/film.ts non dice com'è la coda");
  const { sfondo, brano, durata, cartelli } = film.coda;
  const uscita = resolve(arg("uscita") ?? join(USCITA, "coda.mp4"));
  const tmp = mkdtempSync(join(tmpdir(), "coda-"));
  try {
    let n = 0;
    const scritte = cartelli(parte(film).map((id) => titoloDi(film, id))).flatMap(({ da, a, righe }) =>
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
        "-y", "-v", "error", "-i", join(USCITA, "cel", sfondo), "-i", join(STORIA, "brani", brano),
        "-vf", [...scritte, `fade=t=out:start_frame=${(durata - 3) * FPS}:nb_frames=${3 * FPS}`, "format=yuv420p"].join(","),
        "-af", `loudnorm=I=-20:TP=-2:LRA=11,aresample=48000,apad=whole_dur=${durata},afade=t=out:st=${durata - 3}:d=3`,
        "-t", `${durata}`, "-r", `${FPS}`, "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", uscita,
      ],
      { stdio: ["ignore", "inherit", "inherit"] },
    );
    console.log(`coda, ${durata}s → ${uscita}`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
