// cartoni/film/unisci.ts — il film intero: gli episodi, coi passaggi della mappa, e una coda sola.
//
//   npx tsx cartoni/film/unisci.ts --da /mnt/project-files --uscita film.mp4 [--larghezza 1280] [--coda coda.mp4] [--parziale] [--tieni cartella]
//
// Prende da ogni episodio la versione film (`gira.ts --episodio epNN --monta --film`: niente titoli né coda), cercata in
// <da>/epNN-intero/epNN_film.mp4 oppure in cartoni/out/cel/epNN/. A differenza di render/monta.ts --film, che accosta i
// file senza ricodificare, qui i passaggi sono quelli di ritmo.md:
//
//   nero          l'episodio finisce sul suo nero, mezzo secondo di silenzio, poi il posto nuovo si sente prima di vedersi
//   dissolvenza   tre secondi: si tolgono i neri dei due capi e l'ultima immagine resta ferma sotto
//
// Gli episodi si aprono con quasi sei secondi senza voce (nell'episodio da solo c'è il titolo), quindi nessun passaggio copre una parola.
// Con --tieni i pezzi già fatti restano nella cartella: si uniscono gli episodi man mano che arrivano, e si rifà solo quello che cambia.
// Il volume di ogni episodio si misura e si porta alla stessa misura. Serve ffmpeg.

import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { titoloDallaProsa } from "../motore/serie";

const RADICE = resolve(__dirname, "../..");
const FPS = 24;
const VOLUME = -18;
/** I neri che `gira.ts` mette ai due capi di un episodio, in fotogrammi. */
const CAPO = 14;
const FINE = 29;
const sec = (f: number) => (f / FPS).toFixed(6);

const EPISODI = Array.from({ length: 12 }, (_, i) => `ep${String(i + 1).padStart(2, "0")}`);
/** Come si entra in un episodio. Dove non c'è scritto, dal nero. */
const DISSOLVENZE = new Set(["ep03", "ep10"]);
const SILENZIO = 14;
const BUIO = 28;
const APRE = 32;
const SFUMA = 72;
const FERMA = 48;

const arg = (n: string) => {
  const i = process.argv.indexOf(`--${n}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const ffmpeg = (...a: string[]) => execFileSync("ffmpeg", ["-y", "-v", "error", ...a], { stdio: ["ignore", "inherit", "inherit"] });
const sonda = (f: string, campi: string) => execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", campi, "-of", "csv=p=0", f], { encoding: "utf8" }).trim();
const fotogrammi = (f: string) => Number(sonda(f, "stream=nb_frames"));
/** Il volume medio di un file, in LUFS. */
function volume(f: string): number {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", f, "-vn", "-af", "ebur128", "-f", "null", "-"], { encoding: "utf8" });
  const m = [...r.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  if (!m) throw new Error(`${f}: non si riesce a misurare il volume`);
  return Number(m[1]);
}

/** Quanto è chiaro un fotogramma (16 è il nero). */
function chiaro(f: string, n: number): number {
  const r = execFileSync("ffmpeg", ["-v", "error", "-ss", sec(n), "-i", f, "-frames:v", "1", "-vf", "signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-", "-f", "null", "-"], { encoding: "utf8" });
  const m = r.match(/YAVG=([\d.]+)/);
  if (!m) throw new Error(`${f}: non si riesce a leggere il fotogramma ${n}`);
  return Number(m[1]) - 16;
}
/** Vero se l'episodio finisce già sfumando: può arrivare anche senza i neri di `gira.ts`. L'ultimo fotogramma tiene ancora un trentesimo di luce. */
const sfumaGia = (f: string, n: number) => chiaro(f, n - 1) < 0.1 * chiaro(f, n - FINE - 2);

interface Pezzo {
  id: string;
  file: string;
  n: number;
  db: number;
  /** Se i neri ai due capi ci sono già. */
  capo: boolean;
  fine: boolean;
}

/** Un gruppo di episodi legati da dissolvenze (di solito uno solo): video muto, audio a parte, durata esatta. */
function gruppo(pezzi: Pezzo[], primo: boolean, larga: number, base: string): { video: string; audio: string; n: number; inizi: number[] } {
  const f: string[] = [];
  const inizi: number[] = [];
  let durata = 0;
  pezzi.forEach((p, i) => {
    const entra = i > 0;
    const esce = i < pezzi.length - 1;
    const da = entra && p.capo ? CAPO : 0;
    const a = p.n - (esce && p.fine ? FINE : 0);
    const corpo = a - da;
    const dalNero = !entra && !primo;
    const testa = dalNero ? SILENZIO : 0;
    const coda = esce ? FERMA : 0;
    // prima il passo fisso, poi i tagli: con `fps` in fondo a volte cade l'ultimo fotogramma
    const v = [`fps=${FPS}`, `settb=1/${FPS}`, `trim=start_frame=${da}:end_frame=${a}`, "setpts=PTS-STARTPTS", `scale=${larga}:-2:flags=lanczos`, "setsar=1", "format=yuv420p"];
    if (dalNero) v.push(`fade=t=in:start_frame=${BUIO}:nb_frames=${APRE}`, `tpad=start=${testa}:start_mode=add:color=black`);
    if (!esce && !p.fine) v.push(`fade=t=out:start_frame=${testa + corpo - FINE}:nb_frames=${FINE}`);
    if (coda) v.push(`tpad=stop=${coda}:stop_mode=clone`);
    f.push(`[${i}:v]${v.join(",")}[v${i}]`);
    const lunga = corpo + testa + coda;
    const au = [`atrim=start=${sec(da)}:end=${sec(a)}`, "asetpts=PTS-STARTPTS", "aresample=48000", "aformat=sample_fmts=fltp:channel_layouts=stereo", `volume=${p.db.toFixed(2)}dB`];
    if (testa) au.push(`afade=t=in:d=0.6`, `adelay=${Math.round((testa / FPS) * 1000)}:all=1`);
    au.push(`apad=whole_dur=${sec(lunga)}`, `atrim=end=${sec(lunga)}`);
    f.push(`[${i}:a]${au.join(",")}[a${i}]`);
    if (!entra) {
      inizi.push(testa);
      durata = lunga;
    } else {
      const v0 = i === 1 ? "v0" : `vm${i - 1}`;
      const a0 = i === 1 ? "a0" : `am${i - 1}`;
      f.push(`[${v0}][v${i}]xfade=transition=fade:duration=${sec(SFUMA)}:offset=${sec(durata - SFUMA)},settb=1/${FPS}[vm${i}]`, `[${a0}][a${i}]acrossfade=d=${sec(SFUMA)}:c1=tri:c2=tri[am${i}]`);
      inizi.push(durata - SFUMA);
      durata += lunga - SFUMA;
    }
  });
  const u = pezzi.length - 1;
  // il nome dice da che cosa viene: se file e passaggi non cambiano, il pezzo già fatto si riusa
  const impronta = createHash("sha1").update(JSON.stringify([f, pezzi.map((p) => [p.file, statSync(p.file).size, statSync(p.file).mtimeMs])])).digest("hex").slice(0, 12);
  const video = `${base}_${impronta}.mp4`;
  const audio = `${base}_${impronta}.wav`;
  if (existsSync(video) && existsSync(audio) && fotogrammi(video) === durata) return { video, audio, n: durata, inizi };
  const mezzo = `${base}_a-meta.mp4`; // solo a lavoro finito prende il suo nome
  ffmpeg(
    ...pezzi.flatMap((p) => ["-i", p.file]),
    "-filter_complex", f.join(";"),
    "-map", u ? `[vm${u}]` : "[v0]", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", `${FPS}`, "-video_track_timescale", "12288", mezzo,
    "-map", u ? `[am${u}]` : "[a0]", "-c:a", "pcm_s16le", "-ar", "48000", audio,
  );
  const n = fotogrammi(mezzo);
  if (n !== durata) throw new Error(`${pezzi.map((p) => p.id).join("+")}: usciti ${n} fotogrammi invece di ${durata}`);
  renameSync(mezzo, video);
  return { video, audio, n, inizi };
}

function main(): void {
  const cartella = resolve(arg("da") ?? join(RADICE, "cartoni/out/cel"));
  const uscita = resolve(arg("uscita") ?? join(RADICE, "cartoni/out/primo_film.mp4"));
  const larga = Number(arg("larghezza") ?? 1920);
  const dove = (id: string) => [join(cartella, `${id}-intero`, `${id}_film.mp4`), join(cartella, id, `${id}_film.mp4`)].find(existsSync);
  const ci = EPISODI.filter(dove);
  const mancano = EPISODI.filter((id) => !dove(id));
  if (!ci.length || (mancano.length && !process.argv.includes("--parziale"))) throw new Error(`mancano ${mancano.join(", ")} (con --parziale si uniscono gli altri)`);
  mkdirSync(dirname(uscita), { recursive: true });
  const tieni = arg("tieni");
  if (tieni) mkdirSync(tieni, { recursive: true });
  const tmp = tieni ? resolve(tieni) : mkdtempSync(join(dirname(uscita), ".film-"));
  try {
    const pezzi: Pezzo[] = ci.map((id) => {
      const file = dove(id)!;
      const lufs = volume(file);
      // più di 3 dB non è una differenza di missaggio: è un file sbagliato
      if (Math.abs(VOLUME - lufs) > 3) throw new Error(`${id}: il volume è ${lufs} LUFS, troppo lontano da ${VOLUME}`);
      console.log(`${id}: ${(fotogrammi(file) / FPS).toFixed(1)}s, ${lufs} LUFS`);
      const n = fotogrammi(file);
      const pezzo = { id, file, n, db: VOLUME - lufs, capo: chiaro(file, 0) < 2, fine: sfumaGia(file, n) };
      if (!pezzo.fine) console.log(`${id}: finisce senza nero, lo metto io`);
      return pezzo;
    });
    const gruppi: Pezzo[][] = [];
    for (const p of pezzi) {
      const prima = gruppi.at(-1)?.at(-1);
      if (prima && DISSOLVENZE.has(p.id) && EPISODI.indexOf(prima.id) === EPISODI.indexOf(p.id) - 1) gruppi.at(-1)!.push(p);
      else gruppi.push([p]);
    }
    const coda = arg("coda");
    if (coda) gruppi.push([{ id: "coda", file: resolve(coda), n: fotogrammi(coda), db: 0, capo: true, fine: true }]);
    let t = 0;
    const capitoli: string[] = [];
    const fatti = gruppi.map((g, i) => {
      const r = gruppo(g, i === 0, larga, join(tmp, g.map((p) => p.id).join("-")));
      g.forEach((p, k) => capitoli.push(`${Math.round(((t + r.inizi[k]) / FPS) * 1000)}|${p.id === "coda" ? "Titoli di coda" : titolo(p.id)}`));
      console.log(`${g.map((p) => p.id).join(" + ")} → ${(r.n / FPS).toFixed(1)}s`);
      t += r.n;
      return r;
    });
    const lista = (nome: string, ff: string[]) => {
      const f = join(tmp, nome);
      writeFileSync(f, ff.map((x) => `file '${x}'`).join("\n"));
      return f;
    };
    const fine = Math.round((t / FPS) * 1000);
    const inizi = capitoli.map((c) => Number(c.split("|")[0]));
    const meta = join(tmp, "capitoli.txt");
    writeFileSync(meta, `;FFMETADATA1\ntitle=Rocco & Zara\n${capitoli.map((c, i) => `[CHAPTER]\nTIMEBASE=1/1000\nSTART=${i ? inizi[i] : 0}\nEND=${inizi[i + 1] ?? fine}\ntitle=${c.split("|")[1]}\n`).join("")}`);
    ffmpeg(
      "-f", "concat", "-safe", "0", "-i", lista("v.txt", fatti.map((r) => r.video)),
      "-f", "concat", "-safe", "0", "-i", lista("a.txt", fatti.map((r) => r.audio)),
      "-i", meta, "-map", "0:v", "-map", "1:a", "-map_metadata", "2", "-map_chapters", "2",
      "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", uscita,
    );
    console.log(`${ci.length} episodi, ${Math.floor(t / FPS / 60)}′${String(Math.round((t / FPS) % 60)).padStart(2, "0")}″ → ${uscita}`);
  } finally {
    if (!tieni) rmSync(tmp, { recursive: true, force: true });
  }
}
const titolo = (id: string) => titoloDallaProsa(readFileSync(join(RADICE, "saga/prosa", `${id}.md`), "utf8")) ?? id;

try {
  main();
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
}
