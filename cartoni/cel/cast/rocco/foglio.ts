// Il foglio personaggio di Rocco, su carta: viste, espressioni, pose, colori della scheda.
//   npx tsx cartoni/cel/cast/rocco/foglio.ts [uscita.png]
// Disegna col pupazzo vero, quindi è sempre aggiornato. Vuole Playwright come gira.ts.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { build } from "esbuild";
import { apriChromium } from "../../../render/gira.mjs";

const uscita = resolve(process.argv[2] ?? "cartoni/out/cel/prove/foglio_rocco.png");

async function main(): Promise<void> {
  const js = (await build({ entryPoints: [resolve(__dirname, "foglio.pagina.ts")], bundle: true, format: "iife", platform: "browser", write: false, logLevel: "silent" })).outputFiles[0].text;
  const browser = await apriChromium();
  try {
    const pagina = await browser.newPage();
    await pagina.goto("about:blank");
    await pagina.addScriptTag({ content: js });
    const url: string = await pagina.evaluate(() => (globalThis as unknown as { foglio(): string }).foglio());
    mkdirSync(dirname(uscita), { recursive: true });
    writeFileSync(uscita, Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
    console.log(uscita);
  } finally {
    await browser.close();
  }
}
main().catch((e: unknown) => {
  console.error(e);
  process.exitCode = 1;
});
