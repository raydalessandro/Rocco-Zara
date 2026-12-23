#!/usr/bin/env python3
"""Mette sotto la prova del giro le voci di ep01 (ai tempi scritti accanto) e la musica che le lascia passare.

    python3 cartoni/cel/prove/giro/suono.py <video muto> <musica> <uscita.mp4> [--musica-da 0]
"""
import argparse
import json
import subprocess
from pathlib import Path

QUI = Path(__file__).resolve().parent
VOCE = QUI.parents[2] / "episodi/ep01/voce"

a = argparse.ArgumentParser()
a.add_argument("video")
a.add_argument("musica")
a.add_argument("uscita")
a.add_argument("--musica-da", type=float, default=0)
a.add_argument("--tempi", default="tempi.json", help="i tempi della prova: tempi.json o set.json")
o = a.parse_args()

tempi = json.loads((QUI / o.tempi).read_text())
clip = json.loads((VOCE / "battute.json").read_text())["clip"]
durata = tempi["durata"]
ingressi = ["-i", o.video, "-ss", str(o.musica_da), "-i", o.musica]
filtri, nomi = [], ""
for n, v in enumerate(tempi["voci"]):
    ingressi += ["-i", str(VOCE / clip[v["clip"]]["file"])]
    ms = round(v["da"] * 1000)
    filtri.append(f"[{n + 2}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}:all=1[v{n}]")
    nomi += f"[v{n}]"
filtri += [
    f"{nomi}amix=inputs={len(tempi['voci'])}:normalize=0,apad,atrim=0:{durata},asplit[voci][chiave]",
    f"[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{durata},volume=0.3,"
    f"afade=t=in:d=1.2,afade=t=out:st={durata - 2.2}:d=2.2[sotto]",
    "[sotto][chiave]sidechaincompress=threshold=0.02:ratio=5:attack=80:release=700[letto]",
    "[voci][letto]amix=inputs=2:normalize=0,loudnorm=I=-18:TP=-1.5:LRA=11,aresample=48000[a]",
]
subprocess.run(
    ["ffmpeg", "-v", "error", "-y", *ingressi, "-filter_complex", ";".join(filtri), "-map", "0:v", "-map", "[a]",
     "-c:v", "libx264", "-crf", "24", "-preset", "medium", "-pix_fmt", "yuv420p",
     "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "-t", str(durata), o.uscita],
    check=True,
)
