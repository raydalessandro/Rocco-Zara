#!/usr/bin/env python3
"""Cerca gli scatti nel video del banco: un pezzetto di quadro che cambia molto più di quanto cambiava prima e di quanto cambia dopo.

    python3 cartoni/cel/prove/giro/scatti.py [video] [--quanti 20] [--soglia 25]

Esce con 1 se lo scatto più forte supera la soglia.
"""
import argparse
import subprocess
import sys

import numpy as np

a = argparse.ArgumentParser()
a.add_argument("video", nargs="?", default="cartoni/out/cel/prove/prove_giro_banco.mp4")
a.add_argument("--quanti", type=int, default=20)
a.add_argument("--soglia", type=float, default=25)
o = a.parse_args()
W, H, B = 960, 540, 20
crudo = subprocess.run(["ffmpeg", "-v", "error", "-i", o.video, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout
f = np.frombuffer(crudo, np.uint8).reshape(-1, H, W)
d = np.stack([np.abs(f[i + 1].astype(np.int16) - f[i]).reshape(H // B, B, W // B, B).mean((1, 3)) for i in range(len(f) - 1)])
# quanto si muove di solito lì attorno: il massimo dei due fotogrammi prima e dei due dopo
vicini = np.stack([np.roll(d, k, 0) for k in (-3, -2, 2, 3)]).max(0)
s = d - 1.15 * vicini
s[:3] = s[-3:] = 0
s = s.reshape(len(s), -1)
top = s.max(1)
print(f"{len(f)} fotogrammi · somma degli scatti {np.clip(s - 2, 0, None).sum():.0f} · il più forte {top.max():.0f}, il massimo è {o.soglia:.0f}")
for i in np.argsort(-top)[: o.quanti]:
    if top[i] < 2:
        break
    r, c = divmod(int(s[i].argmax()), W // B)
    print(f"{(i + 1) / 2:6.1f}°  f{i + 1:<4} scatto {top[i]:5.1f}  a ({c * B * 2}, {r * B * 2})  pezzetti {(s[i] > 2).sum()}")
sys.exit(int(top.max() > o.soglia))
