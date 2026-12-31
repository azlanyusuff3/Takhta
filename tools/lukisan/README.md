# The painted look

Run again whenever a sheet in `assets/nds` or a drawing in `src/nds/art.js` changes. `npm test` says when the sheets changed.

1. `node tools/lukisan/1-ambil.mjs /tmp/kecil` writes every small picture of the game.
2. `python tools/lukisan/2-lukis.py /tmp/kecil RealESRGAN_x4plus_anime_6B.pth` draws them smoothly (about 8 minutes without a graphics card) into `assets/halus` and `src/nds/fine.js`. A third argument (a pattern) draws only some, for looking; it leaves fine.js alone but overwrites the sheets, so finish with a full run.
3. `npm run build`

Needs Python with torch, spandrel, scipy, pillow, numpy. The model is Real-ESRGAN's (BSD-3-Clause), from its GitHub release v0.2.2.4. It is not shipped with the game.

## Azlan's own pictures (ComfyUI)

`art/nds/comfy` holds the cut-outs he made on his PC with the TakhtaGambar nodes, 31 December 2026. `sel.py` says how large each one stands in its cell; both the small and the fine picture come from it.

- New or better picture: replace the cut-out, then `python tools/lukisan/0-susun.py`, `npm run nds:art`, and steps 1 to 3 above.
- The second hen step, brown hens, the pecking hen and the cat's swinging tail are made in `sel.py` from one picture each. Fence ends come from the middle piece.
- Carrots are set into the fine ground afterwards, from the places `crops()` in art.js reports.
- The guardian: replace `penjaga.png`, then `0-susun.py`, `npm run nds:art`, `python tools/lukisan/3-penjaga.py`, `npm run build`. No model needed. Eyes and arms are placed by hand in `penjaga.py`.
