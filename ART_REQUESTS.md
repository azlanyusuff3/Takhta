# TAKHTA | Art requests, Batch 02

For ChatGPT. Read [art/PROMPTS.md](art/PROMPTS.md) for style, then this file for exact measurements. Batch 01 is finished: leave everything in `art/source/01` unchanged ([its measurements](docs/ART_BATCH_01.md)).

Status: **all 12 images are approved and in the game.** Two new ones are requested below.

## Next: the female traveller

| File | Size | What | Guide |
|---|---|---|---|
| `traveller_f_walk_02.png` | 1024 × 1024 | Standing, 4 facings | [guide](art/templates/02/traveller_f_walk_02.png) |
| `traveller_f_walk.png` | 1024 × 1024 | Walk, 4 facings × 4 frames | [guide](art/templates/02/traveller_f_walk.png) |

A complete painted woman, made exactly like the approved [traveller_walk_02.png](art/source/01/traveller_walk_02.png) and [traveller_walk.png](art/source/01/traveller_walk.png): same layout, scale, foot positions, steps, outline and **the same clothes in the same colours**, cut for her. Adult, five heads tall, slightly narrower shoulders. Short dark hair that stays above the scarf. Save in `art/source/02/`. Paint the standing sheet first and use her for every walking frame.

The game recolours these paintings by colour, so keep each material clearly apart: warm light **skin**, slate **blue tunic**, brown **vest**, charcoal **trousers**, cream **cuffs and wraps**, brown **boots**, and a bright rust-red **scarf** all the way around the neck, with no hair over it. The painted head is replaced in the game; the scarf hides the join.

In all passing frames the lifted foot stays low, about ankle height.

## How people are drawn

A person is one **finished painted figure**, never assembled from limbs: that was tried, and the joints showed. The game recolours skin, tunic, trousers and boots, sets the chosen head into the scarf, and adds cloak, pack and weapon. From now on **a new outfit is a new pair of complete sheets** (standing and walking) like the two above. The limb and clothing parts in `ancestry.png` and `wardrobe.png` are kept only as a reserve.

The sections below record the finished images.

## Rules for every image

1. Save as `art/source/02/<file>.png` on `main`. Exact name, exact size. Change no other file.
2. Paint over the guide in `art/templates/02/`. No guide line, cross, label or cell border in the final image.
3. Transparent background, or one flat `#FF00FF` if that is not possible. No cast shadows.
4. **Everything stays inside its own cell**, 6 px clear of the border.
5. **The red crosses are joints.** A limb hangs straight down: its upper joint on the upper cross, its lower joint on the lower cross.
6. **Round off and overlap at the joints.** Let every limb run about 10 px past both crosses with a soft round end, so no gap opens when an elbow or knee bends. Do not draw a hard outline across the open end.
7. The grey shapes show size and position, not style. Paint natural forms in about that space.
8. Cells marked **grey, tinted** are painted in light neutral greys, nearly white where lit, mid grey in shade, dark umber outline. The game adds skin, hair or cloth colour. Any colour of your own would spoil the tint.
9. Clothing cells contain only the garment: no skin, no body.
10. Matte gouache, thin umber contour, light from the upper left. No gloss.

## Order of work

**Round A · done.**

| # | File | Size | Cells | Guide |
|---|---|---|---|---|
| 1 | `ancestry.png` | 1536 × 1024 | 6 × 4 of 256 | [guide](art/templates/02/ancestry.png) |
| 2 | `face.png` | 1536 × 512 | 6 × 2 of 256 | [guide](art/templates/02/face.png) |
| 3 | `hair.png` | 1536 × 1024 | 6 × 4 of 256 | [guide](art/templates/02/hair.png) |
| 4 | `wardrobe.png` | 1536 × 1024 | 6 × 4 of 256 | [guide](art/templates/02/wardrobe.png) |

**Round B · done.** Match the outline, texture and matte finish of `wardrobe.png`.

Learned from Round A, for every garment from now on: **do not show the inside of a sleeve, cuff, armhole or boot at the end where another part continues.** Paint the end closed and plain; the next part covers it. Dark openings at the joints make a figure look taken apart. The boot foot (`tboot_foot`) has no collar of its own: its top runs straight into the shaft. Seen from behind (`b/`), a foot shows the **heel**, with the toes pointing up and to the left.

| # | File | Size | Cells | Guide |
|---|---|---|---|---|
| 5 | `starter_gear_04.png` | 1536 × 1024 | 3 × 2 of 512 | [guide](art/templates/02/starter_gear_04.png) |
| 6 | `wardrobe_02.png` | 1536 × 1024 | 3 × 2 of 512 | [guide](art/templates/02/wardrobe_02.png) |
| 7 | `wardrobe_03.png` | 1536 × 512 | 6 × 2 of 256 | [guide](art/templates/02/wardrobe_03.png) |
| 8 | `ancestry_02.png` | 1536 × 512 | 6 × 2 of 256 | [guide](art/templates/02/ancestry_02.png) |
| 9 | `starter_gear.png` | 1536 × 1024 | 3 × 2 of 512 | [guide](art/templates/02/starter_gear.png) |
| 10 | `starter_gear_02.png` | 1536 × 1024 | 3 × 2 of 512 | [guide](art/templates/02/starter_gear_02.png) |
| 11 | `starter_gear_03.png` | 1536 × 1024 | 3 × 2 of 512 | [guide](art/templates/02/starter_gear_03.png) |
| 12 | `creator_ui.png` | 1024 × 1536 | one picture | [guide](art/templates/02/creator_ui.png) |

Cells are numbered left to right, then down. Positions below are measured inside each cell.

## 1. `ancestry.png`, the body

Paint a plain, neutral figure like a tailor's dummy: smooth, no underwear, no anatomical detail. It is always covered by at least linen clothes in the game. The head is bald, with no face and no ears. Ears come as pairs already in position around the head; paint only the ears.

| Cell | Part | Upper joint | Lower joint | Colour | What |
|---|---|---|---|---|---|
| 1 | `f/head` | 128, 180 |  | grey, tinted | bald head and neck, no face, no ears |
| 2 | `f/torso_a` | 128, 30 | 128, 186 | grey, tinted | male chest and belly |
| 3 | `f/torso_b` | 128, 30 | 128, 186 | grey, tinted | female torso, plain, neutral |
| 4 | `f/arm` | 128, 80 | 128, 150 | grey, tinted | upper arm |
| 5 | `f/fore` | 128, 60 | 128, 128 | grey, tinted | forearm with relaxed fist |
| 6 | `f/thigh` | 128, 50 | 128, 175 | grey, tinted | thigh |
| 7 | `f/shin` | 128, 60 | 128, 166 | grey, tinted | lower leg |
| 8 | `f/foot` | 128, 100 |  | grey, tinted | bare foot, toes to the lower left |
| 9 | `f/ear_human` | 128, 180 |  | grey, tinted | round ears |
| 10 | `f/ear_half` | 128, 180 |  | grey, tinted | short pointed ears |
| 11 | `f/ear_elf` | 128, 180 |  | grey, tinted | long pointed ears |
| 12 | `f/beard` | 128, 180 |  | grey, tinted | full braided beard |
| 13 | `b/head` | 128, 180 |  | grey, tinted | bald head and neck, no face, no ears |
| 14 | `b/torso_a` | 128, 30 | 128, 186 | grey, tinted | male chest and belly |
| 15 | `b/torso_b` | 128, 30 | 128, 186 | grey, tinted | female torso, plain, neutral |
| 16 | `b/arm` | 128, 80 | 128, 150 | grey, tinted | upper arm |
| 17 | `b/fore` | 128, 60 | 128, 128 | grey, tinted | forearm with relaxed fist |
| 18 | `b/thigh` | 128, 50 | 128, 175 | grey, tinted | thigh |
| 19 | `b/shin` | 128, 60 | 128, 166 | grey, tinted | lower leg |
| 20 | `b/foot` | 128, 100 |  | grey, tinted | bare foot, toes to the lower left |
| 21 | `b/ear_human` | 128, 180 |  | grey, tinted | round ears |
| 22 | `b/ear_half` | 128, 180 |  | grey, tinted | short pointed ears |
| 23 | `b/ear_elf` | 128, 180 |  | grey, tinted | long pointed ears |
| 24 | `b/beard` | 128, 180 |  | grey, tinted | full braided beard |

## 2. `face.png`

Only the features: brows, eyes with white, nose, mouth. No head outline. The head looks to the lower left, as in the approved figure, so the features sit left of the centre. Irises are separate and pure white to light grey; leave the iris area in the face cell in light grey. Faces are drawn very small on the map: keep them simple, with clear dark lashes.

| Cell | Part | Upper joint | Lower joint | Colour | What |
|---|---|---|---|---|---|
| 1 | `face_0` | 128, 180 |  | full colour | calm: brows, eyes, nose, mouth |
| 2 | `face_1` | 128, 180 |  | full colour | bright: brows, eyes, nose, mouth |
| 3 | `face_2` | 128, 180 |  | full colour | stern: brows, eyes, nose, mouth |
| 4 | `face_3` | 128, 180 |  | full colour | gentle: brows, eyes, nose, mouth |
| 5 | `face_4` | 128, 180 |  | full colour | sly: brows, eyes, nose, mouth |
| 6 | `face_5` | 128, 180 |  | full colour | weary: brows, eyes, nose, mouth |
| 7 | `iris_0` | 128, 180 |  | white, tinted | calm: the two irises only |
| 8 | `iris_1` | 128, 180 |  | white, tinted | bright: the two irises only |
| 9 | `iris_2` | 128, 180 |  | white, tinted | stern: the two irises only |
| 10 | `iris_3` | 128, 180 |  | white, tinted | gentle: the two irises only |
| 11 | `iris_4` | 128, 180 |  | white, tinted | sly: the two irises only |
| 12 | `iris_5` | 128, 180 |  | white, tinted | weary: the two irises only |

## 3. `hair.png`

Three pictures for each style: over the face, the part behind the neck, and from behind. The head is faint in the guide; do not paint it. The joint sits at the neck, higher in the cell than for the other head parts.

| Cell | Part | Upper joint | Lower joint | Colour | What |
|---|---|---|---|---|---|
| 1 | `hair_0/f` | 128, 140 |  | grey, tinted | tousled: front |
| 2 | `hair_0/behind` | 128, 140 |  | grey, tinted | tousled: part behind the neck (empty if nothing shows) |
| 3 | `hair_0/b` | 128, 140 |  | grey, tinted | tousled: from behind |
| 4 | `hair_1/f` | 128, 140 |  | grey, tinted | cropped: front |
| 5 | `hair_1/behind` | 128, 140 |  | grey, tinted | cropped: part behind the neck (empty if nothing shows) |
| 6 | `hair_1/b` | 128, 140 |  | grey, tinted | cropped: from behind |
| 7 | `hair_2/f` | 128, 140 |  | grey, tinted | swept: front |
| 8 | `hair_2/behind` | 128, 140 |  | grey, tinted | swept: part behind the neck (empty if nothing shows) |
| 9 | `hair_2/b` | 128, 140 |  | grey, tinted | swept: from behind |
| 10 | `hair_3/f` | 128, 140 |  | grey, tinted | ponytail: front |
| 11 | `hair_3/behind` | 128, 140 |  | grey, tinted | ponytail: part behind the neck (empty if nothing shows) |
| 12 | `hair_3/b` | 128, 140 |  | grey, tinted | ponytail: from behind |
| 13 | `hair_4/f` | 128, 140 |  | grey, tinted | long: front |
| 14 | `hair_4/behind` | 128, 140 |  | grey, tinted | long: part behind the neck (empty if nothing shows) |
| 15 | `hair_4/b` | 128, 140 |  | grey, tinted | long: from behind |
| 16 | `hair_5/f` | 128, 140 |  | grey, tinted | braid: front |
| 17 | `hair_5/behind` | 128, 140 |  | grey, tinted | braid: part behind the neck (empty if nothing shows) |
| 18 | `hair_5/b` | 128, 140 |  | grey, tinted | braid: from behind |
| 19 | `hair_6/f` | 128, 140 |  | grey, tinted | bob: front |
| 20 | `hair_6/behind` | 128, 140 |  | grey, tinted | bob: part behind the neck (empty if nothing shows) |
| 21 | `hair_6/b` | 128, 140 |  | grey, tinted | bob: from behind |
| 22 | `hair_7/f` | 128, 140 |  | grey, tinted | curly: front |
| 23 | `hair_7/behind` | 128, 140 |  | grey, tinted | curly: part behind the neck (empty if nothing shows) |
| 24 | `hair_7/b` | 128, 140 |  | grey, tinted | curly: from behind |

## 4. `wardrobe.png`, the traveller's clothes

The outfit he already wears, taken apart. The tunic skirt shows below the vest.

| Cell | Part | Upper joint | Lower joint | Colour | What |
|---|---|---|---|---|---|
| 1 | `f/tunic_a` | 128, 30 | 128, 186 | grey, tinted | tunic body with skirt, male |
| 2 | `f/tunic_b` | 128, 30 | 128, 186 | grey, tinted | tunic body with skirt, female |
| 3 | `f/vest_a` | 128, 30 | 128, 186 | full colour | patched hide vest, belt, pouch, male |
| 4 | `f/vest_b` | 128, 30 | 128, 186 | full colour | same vest, female |
| 5 | `f/sleeve` | 128, 80 | 128, 150 | grey, tinted | short tunic sleeve |
| 6 | `f/cuff` | 128, 60 | 128, 128 | full colour | rolled linen cuff |
| 7 | `f/hips` | 128, 90 |  | grey, tinted | trouser seat |
| 8 | `f/leg_thigh` | 128, 50 | 128, 175 | grey, tinted | baggy trouser thigh |
| 9 | `f/leg_shin` | 128, 60 | 128, 166 | full colour | linen shin wraps |
| 10 | `f/boot_cuff` | 128, 60 | 128, 166 | full colour | worn boot, shaft |
| 11 | `f/boot_foot` | 128, 100 |  | full colour | worn boot, foot |
| 12 | `f/scarf` | 128, 30 | 128, 186 | full colour | rust scarf around the neck |
| 13 | `b/tunic_a` | 128, 30 | 128, 186 | grey, tinted | tunic body with skirt, male |
| 14 | `b/tunic_b` | 128, 30 | 128, 186 | grey, tinted | tunic body with skirt, female |
| 15 | `b/vest_a` | 128, 30 | 128, 186 | full colour | patched hide vest, belt, pouch, male |
| 16 | `b/vest_b` | 128, 30 | 128, 186 | full colour | same vest, female |
| 17 | `b/sleeve` | 128, 80 | 128, 150 | grey, tinted | short tunic sleeve |
| 18 | `b/cuff` | 128, 60 | 128, 128 | full colour | rolled linen cuff |
| 19 | `b/hips` | 128, 90 |  | grey, tinted | trouser seat |
| 20 | `b/leg_thigh` | 128, 50 | 128, 175 | grey, tinted | baggy trouser thigh |
| 21 | `b/leg_shin` | 128, 60 | 128, 166 | full colour | linen shin wraps |
| 22 | `b/boot_cuff` | 128, 60 | 128, 166 | full colour | worn boot, shaft |
| 23 | `b/boot_foot` | 128, 100 |  | full colour | worn boot, foot |
| 24 | `b/scarf` | 128, 30 | 128, 186 | full colour | rust scarf around the neck |

## 5. `starter_gear_04.png`, things in the hand

Upright, the hand on the red cross. No hand painted.

| Cell | Part | Upper joint | Lower joint | Colour | What |
|---|---|---|---|---|---|
| 1 | `held/sword` | 256, 400 |  | full colour | rusty sword, point up |
| 2 | `held/dagger` | 256, 380 |  | full colour | dagger, point up |
| 3 | `held/staff` | 256, 290 |  | full colour | ash staff |
| 4 | `held/bow` | 256, 256 |  | full colour | short bow, string to the right |
| 5 | `held/buckler` | 256, 256 |  | full colour | buckler, face |
| 6 | `held/buckler_back` | 256, 256 |  | full colour | buckler, inside with grip |

## 6. `wardrobe_02.png`, two cloaks

The moss cloak is leaf green wool with a leaf-shaped hem and brass clasp. The teal cloak has gold vine stitching along the hem and a brass moon clasp, like the mage in the concept. Neck on the cross.

| Cell | Part | Upper joint | Lower joint | Colour | What |
|---|---|---|---|---|---|
| 1 | `cloak_moss/behind` | 256, 90 |  | full colour | whole cloak seen from the front, hanging behind the body |
| 2 | `cloak_moss/front` | 256, 90 |  | full colour | collar and clasp only |
| 3 | `cloak_moss/back` | 256, 90 |  | full colour | whole cloak seen from behind |
| 4 | `cloak_teal/behind` | 256, 90 |  | full colour | whole cloak seen from the front, hanging behind the body |
| 5 | `cloak_teal/front` | 256, 90 |  | full colour | collar and clasp only |
| 6 | `cloak_teal/back` | 256, 90 |  | full colour | whole cloak seen from behind |

## 7. `wardrobe_03.png`

| Cell | Part | Upper joint | Lower joint | Colour | What |
|---|---|---|---|---|---|
| 1 | `f/hood` | 128, 180 |  | full colour | leaf hood, open for ears and horns |
| 2 | `f/glove` | 128, 60 | 128, 128 | full colour | hide glove |
| 3 | `f/tboot_cuff` | 128, 60 | 128, 166 | full colour | tall dark travel boot, shaft |
| 4 | `f/tboot_foot` | 128, 100 |  | full colour | travel boot, foot |
| 5 | `f/pack` | 128, 70 |  | full colour | canvas pack with bedroll |
| 6 | `f/straps` | 128, 30 | 128, 186 | full colour | pack straps over the chest |
| 7 | `b/hood` | 128, 180 |  | full colour | leaf hood, open for ears and horns |
| 8 | `b/glove` | 128, 60 | 128, 128 | full colour | hide glove |
| 9 | `b/tboot_cuff` | 128, 60 | 128, 166 | full colour | tall dark travel boot, shaft |
| 10 | `b/tboot_foot` | 128, 100 |  | full colour | travel boot, foot |
| 11 | `b/pack` | 128, 70 |  | full colour | canvas pack with bedroll |
| 12 | `b/straps` | 128, 30 | 128, 186 | full colour | pack straps over the chest (empty if nothing shows) |

## 8. `ancestry_02.png`

Tails start at the cross and hang to the right.

| Cell | Part | Upper joint | Lower joint | Colour | What |
|---|---|---|---|---|---|
| 1 | `f/ear_beast` | 128, 180 |  | grey, tinted | upright furry ears |
| 2 | `f/horn_demon` | 128, 180 |  | full colour | curved dark horns |
| 3 | `f/horn_dragon` | 128, 180 |  | full colour | swept bone horns |
| 4 | `f/tail_beast` | 70, 60 |  | grey, tinted | bushy tail |
| 5 | `f/tail_demon` | 70, 60 |  | full colour | thin tail, arrow tip |
| 6 | `f/tail_dragon` | 70, 60 |  | full colour | thick scaled tail |
| 7 | `b/ear_beast` | 128, 180 |  | grey, tinted | upright furry ears |
| 8 | `b/horn_demon` | 128, 180 |  | full colour | curved dark horns |
| 9 | `b/horn_dragon` | 128, 180 |  | full colour | swept bone horns |
| 10 | `b/tail_beast` | 70, 60 |  | grey, tinted | bushy tail |
| 11 | `b/tail_demon` | 70, 60 |  | full colour | thin tail, arrow tip |
| 12 | `b/tail_dragon` | 70, 60 |  | full colour | thick scaled tail |

## 9 to 11. Inventory icons

One object per 512 cell, three-quarter view, standing on or above (256, 432), 60 px clear of the cell border, full colour. They also lie on the ground in the game at about 40 px, so silhouettes must be simple.

| Cell | 9. `starter_gear` | 10. `starter_gear_02` | 11. `starter_gear_03` |
|---|---|---|---|
| 1 | rusty sword | worn tunic with patched vest | leaf hood |
| 2 | buckler | patched trousers | hide gloves, a pair |
| 3 | canvas pack with bedroll | old boots, a pair | brass ring |
| 4 | red potion | tall dark travel boots, a pair | loaf of bread |
| 5 | ash staff | moss cloak, folded | small heap of coins |
| 6 | short bow | teal cloak, folded | dagger |

## 12. `creator_ui.png`

Portrait backdrop for the character creator: a quiet corner of the guild hall in the morning, warm timber, a tall window on the left, a blue-green banner with a compass star, plank floor. No people, no words. Keep the middle calm and lighter than the figure. Phones show only the middle band marked in the guide.

## Differences from art/PROMPTS.md

| Brief | Used here | Why |
|---|---|---|
| Wearables on the 4 × 4 walk sheet | Parts on a skeleton | One set of parts replaces 20 aligned drawings for every garment, and also covers later actions |
| `traveller_walk` as the base | Stays in use until Round A is complete | It cannot change hair, skin or clothes |
| Separate world drops | Icons are used on the ground | They are nearly the same size there |
| Mount tack slot | Batch 07 | Nothing to ride yet |

## After upload (Claude)

`npm run art`, then a look at every direction, ancestry and garment in motion. A missing sheet keeps its rough shapes.
