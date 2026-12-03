// v1 exported decor → real models (owner 2026-11-12: "the creepers look fake and ugly", "replace existing hand-drawn items with
// nice 3D models … in ALL the options"). app.js upgradeV1Decor() runs once after the models load, BEFORE the layout options:
// for every v1 group whose short id matches `re` it takes the group's own meshes (only those whose material matches `mat`, when
// given) + the meshes of `absorb` partner groups touching it (vase neck, branch), removes them and bakes the decor model into the
// SAME group (same id → options that hide / move / suppress the group by id keep working, saved layouts stay valid).
// The model is fitted INSIDE the old bounding box (uniform scale = smallest ratio; `squash` lets plants flatten instead),
// base on the old base (`hang`: top on the old top), front turned to the room (`face`) or long side along the old box (`align`).
// key null → the meshes are only removed (a bare branch whose vase became a model).
export const V1_DECOR = [
  // trailing creepers on shelves (formal hall / living north walls, walk-in display shelf)
  // trail: leaves only (`mat`); one hanging strand per pot found in the group's `pot` meshes (pots stay), from the pot rim down to
  // the next pot below / the group's bottom, 6 cm in front of the pot centre (away from the wall), ≤ 0.22 wide, ≤ 0.13 deep
  { re: /^approved-trailing-plant#/, key: 'pothos_trail', trail: true, mat: /leaf|vine|stem|green/i, pot: /ceramic|pot|terracotta/i },
  { re: /^closet-delicate#/, key: 'pothos_trail_b', squash: true, hang: true, face: true },
  { re: /^small-trailing#/, key: null },
  // terracotta vases (+ neck + dried branch) → white ceramic vase tinted terracotta
  { re: /^handmade-ceramic#/, key: 'vase_bottle', tint: 0xd08a66, absorb: /^(vase-neck|dried-branch)#/ },
  { re: /^vase-neck#/, key: null },
  { re: /^dried-branch#/, key: null },
  // master niche vase (ivory) + its neck
  { re: /^ivory-handmade#/, key: 'vase_bottle', absorb: /^ivory-niche#/ },
  { re: /^ivory-niche#/, key: null },
  // books, cups, bowls
  { re: /^approved-styled-book#/, key: 'books_upright', face: true },
  { re: /^(art-book|one-understated)#/, key: 'books_flat', align: true },
  { re: /^approved-h1-console#1$/, key: 'books_stack', face: true },
  { re: /^approved-h1-table#0$/, key: 'books_flat', align: true, mat: /Muted olive green textile|Ivory cotton/ },
  { re: /^(approved-h1-shelf#0|vestibule-brass#0)$/, key: 'candle_jar' },
  // the Poly Haven succulent (potted_plant_04) on shelves → real pothos / snake plant (owner: "potted succulents look fake");
  // the big floor plants (potted_plant_01 / 02 scans) stay
  { re: /^plant#\d+$/, key: 'pothos_pot', alt: 'snake_plant', squash: true, face: true, maxH: 0.6 },
  { re: /^chai-cup#/, key: 'mug' },
  // kitchen counter pantry jars (glass cylinder + teak lid, moved by kitchen option1 with ctx.rigid) → real glass jar with contents
  { re: /^indian-pantry#/, key: 'jar_tall', jar: true, absorb: /^pantry-jar#/ },
  { re: /^pantry-jar#/, key: null },
  { re: /^approved-b1-ceramic#/, key: 'bowl_white' },
];
