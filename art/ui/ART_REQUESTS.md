# TAKHTA · UI art requests

**On hold (Azlan, 29 December 2026): do not make these yet.** The interface is complete without them.

For ChatGPT. Style reference: `art/ui/boards/system.webp` and the files in `art/ui/kit/`. Save to `art/ui/kit/`. Nothing waits for these: the game uses plain CSS edges, or a label without an icon, until they arrive.

**Every file:** PNG or WebP, exact size, no letters, no mockup background, no cast shadow outside the shape. "Transparent" means alpha 0, checked on a coloured background. After uploading, open the file from GitHub once to see that it is whole.

## Phase 1 · system panels (requested 29 December 2026)

| # | File | Size | Background | What, and where |
|---|---|---|---|---|
| 1 | `panel.webp` | 768 x 768 | Transparent outside and **inside** | Frame only, for nine-slice scaling. Brass double edge with a thin dark teal line, notched corners as in the board. Each corner ornament stays inside its own 96 x 96 px corner. The four edges between them are straight, plain and even, so they can stretch. The centre (from 96 to 672 px both ways) is empty |
| 2 | `panel_head.webp` | 1126 x 144 | Transparent outside | Teal head band that sits on the frame, top corners rounded to match `panel.webp`. Left 96 px and right 96 px hold the corners; the middle is plain teal gouache that can stretch. No title plate, no text |
| 3 | `laurel.webp` | 256 x 96 | Transparent | One small gold wheat sprig pointing right, 16 px margin. The game mirrors it for the other side of the title |
| 4 | `parchment.webp` | 512 x 512 | Opaque | Seamless ivory parchment, base #FBF0D5, very low contrast, tiles in both directions. No edges, stains or vignette |
| 5 | `close.webp` | 192 x 192 | Transparent | Round teal button with brass rim and cream cross, 8 px margin |
| 6 | `icons_system.webp` | 1024 x 512 | Transparent | Eight gold icons in 256 x 256 cells, each centred in its cell with 32 px margin, same finish as `continue.webp` and `settings.webp`. They must read at 28 px on teal and on ivory |

Cells of `icons_system.webp`, left to right, top row then bottom row:

| x, y | Icon | Used for |
|---|---|---|
| 0, 0 | Floppy disk | Simpan / Save |
| 256, 0 | House | Ke skrin utama / To title |
| 512, 0 | Arrow leaving a tray, upwards (partner of `import.webp`) | Eksport fail / Export |
| 768, 0 | Two circling arrows | Semak versi baharu / Check for a new version |
| 0, 256 | Globe | Bahasa / Language |
| 256, 256 | Battery with a leaf | Jimat bateri / Battery saver |
| 512, 256 | Small calendar page | Day of a save |
| 768, 256 | Arrow pointing left | Kembali / Back |

Not requested: pictures of worlds for the save cards. The game does not store any, and one picture for all would say nothing.

Game art that is still missing (ore, fields, goods, wolves, dungeon entrance, settlements) is listed separately in [ART_REQUESTS.md](../../ART_REQUESTS.md).
