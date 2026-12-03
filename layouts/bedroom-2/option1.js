// Bedroom 2 · Option 1 — dark study wall (owner 2026-11-10: "in bedroom 2 for the computer wall, without changing the table and
// chair, give this wall as one of the options"; "make sure the wall is designed end to end without blocking the movement of the door").
// The owners' desk (1600 × 700), chair, monitor arm, lamp and desk gear stay exactly as they are; only the wall behind them changes.
// 2026-11-11 (owner): the bed = their "Bed" model by Doaa Sheha (Sketchfab, CC BY 4.0) in its own colours; the room's wall and the
// east wardrobe stay (the v1 bed shares merged meshes with them → bed-only materials suppressed + bed-frame triangles cut).
// The desk = their "Computer Desk" model (draakon_4d, CC BY 4.0) at exactly the owners' desk size and place (1600 × 700, top 0.74).
// v1 bed (world): mattress x 1.81–3.33, z −8.25…−6.27; frame + runner x 1.79–3.37 (+ teak / jute bits to x 4.06), y ≤ 0.85.
// The east wardrobe starts at x 4.07 and the room's north wall is z −8.313.
import { ROOM_ACS, addRoomAC } from '../aircon.js';
import { buildCharcoalShelfWall, DESKWALL_REF, buildSlatFeatureWall, SLAT_REFS, buildGamingDeskWall, GAMING_REF } from './deskwall.js';
import { buildDeskWestWall, WEST_ORIGIN } from './westwall.js';
import { buildRetroDeskWall, buildRetroWestWall, RETRO_REF } from './retrowall.js';
import { buildMoonDeskWall, buildMoonWestWall, MOON_REF } from './moonwall.js';

// ⇄ Desk wall (owner 2026-11-12: "give this as another computer wall option, don't change my existing computer setup, only the wall")
const DESK_WALLS = [
  { id: 'dark-slats', ref: 'references/bedroom-2/2026-11-10_dark-study-slat-wall.png', name: 'Dark study wall · walnut slats + blueprints (as built)', summary: 'Deep charcoal-green wall, a tall walnut slat panel at the west end with a long walnut shelf, hanging planter, framed sci-fi blueprints, a slat panel with a small shelf and retro radio, Edison pipe lamp, cove wash.', search: ['dark green study wall wood slats', 'walnut slat wall desk'] },
  { id: 'charcoal-shelves', ref: DESKWALL_REF, name: 'Charcoal wall · floating walnut shelves, city maps, plants',
    summary: 'Owner reference, wall only (desk, monitor, keyboard, mouse, PC, laptop stand and chair unchanged): matt charcoal wall end to end; three floating walnut shelves at staggered heights with warm LED under each: two small speakers and a plant over the laptop, headphones on a stand and a slim speaker over the PC, a snake plant, succulents and a bonsai over the monitor; four black-and-white city-map prints in pale frames; a black planter with a wire cage on a high wall bracket; a trailing pothos in a jute basket hanging beside the desk; warm LED glow on the wall right behind the desk top. The door-leaf zone by the door stays flat paint.',
    search: ['dark wall desk setup floating wood shelves', 'charcoal office wall walnut shelves plants', 'city map prints home office', 'minimal desk setup black wall LED', 'hanging plant bracket wall office'] },
  // owner 2026-11-12: "design these 2 options as well" (two walnut-slat feature wall references)
  { id: 'slat-frame-shelf', ref: SLAT_REFS.shelf, name: 'Walnut slat frame + lit shelf, calligraphy print',
    summary: 'Owner reference, wall only (computer setup unchanged): warm charcoal-brown centre panel behind the desk between two vertical walnut slat panels (20 mm slats, 15 mm gaps) with warm LED glowing from behind the slats onto the centre; a slim off-white bulkhead across the top with an LED cove under it; a floating walnut shelf at 1.72 m with LED under it carrying a framed black-and-white calligraphy print, a figurine, small plants, a white box and a trailing pothos falling over the slats; glow behind the desk top. The door side of the wall stays plain warm off-white.',
    search: ['walnut slat wall desk setup LED', 'gaming setup wall wooden slats backlit', 'floating shelf above monitor LED', 'dark accent wall slats both sides desk', 'cove light bulkhead desk wall'] },
  { id: 'slat-frame-triptych', ref: SLAT_REFS.triptych, name: 'Walnut slat frame + sports-car triptych',
    summary: 'Owner reference, wall only (computer setup unchanged): dark charcoal centre panel between two vertical walnut slat panels with warm LED glowing from behind the slats, an off-white bulkhead with an LED cove under it, glow behind the desk, and a three-panel sports-car artwork (original art in red, black and blue, no brand names or logos) centred above the monitor.',
    search: ['triptych car art gaming wall', 'walnut slat panels desk wall LED', 'sports car canvas set of 3 office', 'charcoal wall gaming setup slats'] },
  // owner 2026-11-12: one sheet with five desk-wall designs — "design all these as individual options" (deskwall.js buildGamingDeskWall).
  // Common to all five: wall only (computer setup unchanged), feature strip at the WEST end, two floating black shelves with real LED
  // light under them (FOCUS BUILD WIN REPEAT print, figurines, landscape photo, small plants, trailing pothos), warm LED line along the
  // top wall to wall, floor glow, switch plate; the west wall to the toilet door continues each design (westwall.js).
  { id: 'dark-concrete', ref: GAMING_REF, name: 'Dark gaming vibe · dark flutes + concrete',
    summary: 'Owner sheet design 1, wall only (desk, monitor, keyboard, mouse, PC, laptop stand and chair unchanged): dark concrete-texture wallpaper from the door to the west end (mottled, with pores), a 0.38 m strip of real charcoal fluted panels (28 mm rounded flutes) at the west end that turns the corner onto the west wall, a warm LED line in that corner grazing the flutes, two floating matt-black shelves above the monitor with LED under each (upper: trailing pothos, small plant, figurine, framed black FOCUS BUILD WIN REPEAT print, black speaker; lower: framed landscape photo, plant, figurine, two tiny plants), a warm LED line along the top of the wall from wall to wall, floor glow along the skirting, a white switch plate by the PC, black skirting. West wall: same wallpaper and flutes, a tall framed game-pad print and the top LED line. All light is real (LED lines + area lights), no glow planes.',
    search: ['dark gaming room wall fluted panels concrete wallpaper', 'gaming desk setup floating shelves LED', 'charcoal fluted wall panel LED strip', 'concrete wallpaper gaming room', 'focus build win repeat poster'] },
  { id: 'warm-beige', ref: GAMING_REF, name: 'Modern warmth · wood slats + beige texture',
    summary: 'Owner sheet design 2, wall only (computer setup unchanged): beige fine-relief textured wallpaper from the door to the west end, a 0.38 m panel of walnut slats on a dark backing at the west end that turns the corner onto the west wall, two floating black shelves with warm LED under each (trailing pothos, plants, figurines, FOCUS BUILD WIN REPEAT print, framed landscape photo, black speaker), a warm LED line along the top from wall to wall, floor glow along the skirting, a switch plate, black skirting. West wall: the same wallpaper and slats with a tall framed warm dune photograph and the top LED line.',
    search: ['wood slat wall beige wallpaper desk setup', 'warm minimal gaming setup wood slats', 'textured beige wallpaper study wall', 'floating black shelves LED desk'] },
  { id: 'tech-hex', ref: GAMING_REF, name: 'Tech gaming look · black hex + red edge',
    summary: 'Owner sheet design 3, wall only (computer setup unchanged): black geometric hexagon wallpaper with slightly raised outlines from the door to the west end, a 0.38 m strip of black fluted panels at the west end that turns the corner, a red LED accent line in the west corner washing the flutes red (it stays red in every mood; only its brightness follows), two floating black shelves with warm LED under each (pothos, plants, figurines, FOCUS BUILD WIN REPEAT print, landscape photo, speaker), a warm LED line along the top from wall to wall, floor glow, a switch plate. West wall: hex wallpaper, the black flutes, a tall red-and-grey circuit-line print and the top LED line.',
    search: ['black hexagon wallpaper gaming room', 'gaming setup red LED accent fluted panel', 'black geometric wallpaper desk wall', 'tech gaming room wall ideas'] },
  { id: 'light-marble', ref: GAMING_REF, name: 'Light & clean · pale flutes + white marble',
    summary: 'Owner sheet design 4, wall only (computer setup unchanged): subtle white-marble wallpaper (soft grey veins) from the door to the west end, a 0.38 m strip of real pale-oak fluted panels at the west end that turns the corner, two floating black shelves with warm LED under each (pothos, plants, figurines, FOCUS BUILD WIN REPEAT print, landscape photo, speaker), a warm LED line along the top from wall to wall, floor glow, a switch plate, white skirting. West wall: marble wallpaper, the pale flutes, a tall misty-mountain photograph in a white mount and the top LED line.',
    search: ['white marble wallpaper desk setup', 'light oak fluted panel wall study', 'clean minimal desk wall marble', 'pale wood fluted wall LED'] },
  { id: 'industrial-concrete', ref: GAMING_REF, name: 'Industrial edge · concrete panels + walnut slats',
    summary: 'Owner sheet design 5, wall only (computer setup unchanged): grey concrete panels (0.6 × 1.2 m with fine joints and form-tie dots) wall to wall, a 1.6 m field of vertical walnut slats on a dark backing as the centre accent behind the desk with warm LED lines at both edges grazing the slats, two floating black shelves across the slats with warm LED under each (pothos, plants, figurines, FOCUS BUILD WIN REPEAT print, landscape photo, speaker), a warm LED line along the top from wall to wall, floor glow behind the desk, a switch plate. West wall: concrete panels, a slim walnut slat column with an LED edge beside the toilet door, a tall misty-mountain photograph and the top LED line.',
    search: ['concrete panel wall walnut slats desk', 'industrial gaming setup concrete wall', 'microcement wall wood slat accent LED', 'concrete effect wall panels study'] },
  // owner reference 2026-11-12: "add this as one of the computer wall options" (retrowall.js) — wall only, computer setup unchanged
  { id: 'retro-pegboard', ref: RETRO_REF, name: 'Retro posters + pegboard side wall',
    summary: 'Owner reference, wall only (desk, monitor, keyboard, mouse, PC, laptop stand and chair unchanged): warm light-grey matt walls on the desk wall and the west wall to the toilet door, warm-white skirting, a warm LED line under the ceiling cove turning the corner with real light washing down both walls; two large black-framed retro posters above the monitor (original art: a stylised rocket lift-off print with a 2019–2026 dates band, and a layered orange-red sunset-circle print); on the west wall a white two-panel pegboard (real 25 mm hole grid, 1.06–1.98 m) with two mechanical keyboards leaning on white ledges, two game controllers in hook cradles, headphones and a coiled cable on hooks, a small black shelf with a trailing pothos and a small wooden speaker, a pen cup, and a black felt PLAYER ONE pennant with an orange chevron above it; two flat retro prints (PRESS START, GOOD VIBES) on the door side where the door folds. Not built (not wall): the drawer-pedestal desk, chair, carpet, shoe boxes and desk-top props; the reference\'s team pennant and brand / mission names are replaced by original generic art.',
    search: ['pegboard gaming setup keyboards wall', 'retro poster gaming desk setup', 'white pegboard headphones controllers', 'sunset circle poster orange', 'rocket launch retro poster', 'felt pennant gaming room', 'warm grey wall cove light desk'] },
  // owner reference 2026-11-12 (second): "add this as one of the computer wall options" (moonwall.js) — wall only, computer setup unchanged
  { id: 'charcoal-moon-pipe', ref: MOON_REF, name: 'Charcoal wall · moon-phase slat art + pipe shelves',
    summary: 'Owner reference, wall only (desk, monitor, keyboard, mouse, PC, laptop stand and chair unchanged): matt charcoal-grey paint on the desk wall and the west wall to the toilet door, white skirting, a warm LED line under the ceiling cove with real light washing down; a 1.2 × 0.5 m black slatted wall-art panel centred over the monitor (horizontal slats in the centre band, chevron diagonal slats in both end fields) with five natural-oak moon phases (crescent, quarter, full, quarter, crescent); butcher-block oak shelves on black iron pipe brackets (flanges, nipples, elbows): two stacked 0.46 m shelves at the west end over the laptop stand (full-size keyboard; graphite 65% keyboard) and two small 0.32 m shelves on the door side (pastel 65% keyboard; small cat figure + pothos) with an iron-pipe Edison sconce under them (real bulb with a glowing filament); a black wire grid on the west wall with headphones on an S-hook, a small wire shelf (candle jar, plant) and two clipped photos; a white switch plate and a flat mountain-lake print where the door folds. Composition mirrored vs the photo (stacked shelves above the laptop at the west end). Not built (not wall): the butcher-block desk, studio monitors, microphone arm, desk riser and gadgets, fiddle-leaf fig, chest of drawers, desk lamp (its warm glow is the wall sconce).',
    search: ['moon phase wall art wood slats', 'pipe shelves gaming setup keyboards', 'charcoal wall desk setup butcher block', 'wire grid wall headphones desk', 'industrial pipe shelf brackets oak', 'edison bulb pipe wall sconce'] },
];
const BED_CUT = [[1.70, -0.05, -8.40], [4.065, 0.86, -5.90]];
// owner 2026-11-11: "use the same bed dimensions as before, only replace with the 3d model" → the model is scaled non-uniformly to
// EXACTLY the v1 bed (bed-only parts measured in the viewer: frame + headboard + bedding x 1.787–3.374, z −8.302…−6.250, i.e.
// 1.587 × 2.052 m; duvet top 0.742 at the centre) and stands exactly where it stood (head on the north wall, same orientation).
// Model at scale 1: 1.988 × 2.335 m over the bedding, duvet top 0.594 above its base → sy = (0.742 − 0.056) / 0.594.
const V1BED = { x0: 1.787, x1: 3.374, z0: -8.302, z1: -6.250 }, MODEL_TOP = 0.594, V1_TOP = 0.742, FLOOR = 0.056;
// Wardrobe slot (owner 2026-11-11 "give this as another sliding wardrobe option for bedroom 2"). The v1 east wardrobe (measured in the
// viewer): teak carcass x 4.155–4.758, z −8.193…−5.767, top 2.977; three ivory-plaster bypass sliders on a brass track at x 4.067–4.139,
// fronts 0.135–2.925; carcass + track + fronts are merged into bedroom-2#1 (with the bed), rails = bedroom-2#4/#5. Ceiling 3.05 over the
// front part, a bulkhead (fascia) down to 2.91 at x ≥ 4.54 → the new carcass stops at 2.905 and a closed oak header runs up to the
// ceiling over the front 0.52 m. Same footprint: x 4.067 → 4.758 (0.691 deep), z −8.193 → −5.767 (2.426 wide).
const WARD = { x0: 4.067, x1: 4.758, z0: -8.193, z1: -5.767, top: 2.905, ceil: 3.048, fascia: 4.54 }, WFLOOR = 0.056;
const WARDROBE = [
  { id: 'current', name: 'Ivory plaster sliders (as built)', summary: 'The existing 2.4 m east wardrobe: three ivory lime-plaster sliding fronts with a teak band and recessed bronze pulls on a brass track.', search: ['ivory sliding wardrobe teak band', 'lime plaster wardrobe doors'] },
  { id: 'sage-gloss-slider', ref: 'references/bedroom-2/2026-11-11_sliding-wardrobe-sage-gloss.png', name: 'Sage gloss sliders + pale oak frame',
    summary: 'Owner reference: the same 2.43 m wardrobe rebuilt floor to ceiling in pale oak (sides, top, header to the ceiling, slim pale-gold top track) on a recessed sage plinth, with two 1.2 m bypass sliders in high-gloss sage lacquer, each divided into four panels by thin oak-brass inlay lines at the same heights on both doors, and long oak-brass bar pulls on the outer edges. Inside (pale oak): left bay = two shelves of folded clothes, a shirt rail, a 5-drawer stack with blue knitwear on top and a shoe tier below; right bay = shelves with folded linen and jute baskets, a long-hang rail (dresses, coats) and a two-tier shoe shelf; warm LED under the first shelf of each bay. Not added: the reference\u2019s floor plants and stump vase (the 0.70 m path between the bed and the wardrobe must stay clear).',
    search: ['sage green sliding wardrobe', 'sage green gloss wardrobe oak frame', 'sliding wardrobe brass inlay lines', 'two door sliding wardrobe green lacquer', 'oak wardrobe interior drawers shelves rail'] },
];
export default {
  id: 'option1',
  ref: 'references/bedroom-2/2026-11-10_dark-study-slat-wall.png',
  name: 'Option 1 · Dark study wall (walnut slats + blueprints)',
  summary: 'The south (desk) wall finished end to end in the owner reference\'s look: deep charcoal-green wall, a tall walnut slat panel at the west end with a long walnut shelf (plant, books, brass orb) and a hanging planter, two framed sci-fi blueprints above the monitor, a short slat panel under a small shelf (retro radio, succulent) with a column of three small prints between the desk and the door, a black industrial pipe lamp with an Edison bulb, slats continuing over the door. The desk is the owners\' black sit/stand desk model at exactly their 1600 × 700 size and place; chair and desk gear untouched; the owners\' 32-inch LG monitor on its stand. Bed: the owners\' white storage bed model. Where the open bedroom door rests (east 0.96 m, up to 2.32 m) everything is flat (3 mm slat-look veneer), real slats only above the door, so the door opens and closes fully.',
  search: ['dark green study wall wood slats', 'gaming desk setup wall shelves slats', 'blueprint posters office wall', 'industrial pipe lamp edison bulb', 'walnut slat wall desk'],
  slots: [
    { id: 'deskwall', label: 'Desk wall', default: 'dark-slats', anchor: [2.58, 2.55, -4.62], variants: DESK_WALLS },
    { id: 'wardrobe', label: 'Wardrobe', default: 'current', anchor: [3.98, 2.45, (WARD.z0 + WARD.z1) / 2], variants: WARDROBE },
  ],
  facts: [
    ['Kept', 'owners\' desk size + place 1600 × 700 (top 0.74), task lamp — unchanged'],
    ['PC', 'open-frame water-cooled showcase PC shown at 0.6 × ≈ 355 × 390 × 209 mm (Daniel Cardona, CC BY 4.0) sideways on the desk\'s east end, glass towards the chair; replaces the table lamp'],
    ['Laptop', 'MacBook Pro 14 (closed, real size 312 × 221 mm) on a wooden riser stand ("Wood laptop stand" by nurlumustafa, CC BY-NC 4.0, 270 × 254 × 172 mm) at the right (west) end of the desk; replaces the v1 laptop + vertical dock'],
    ['Monitor', '32-inch LG on its stand ("32 inch LG monitor" by gazchad1, Sketchfab, CC BY 4.0), real size 0.72 × 0.49 m, replaces the v1 27-inch + arm'],
    ['Keyboard + mouse', 'Logitech full-size keyboard (blue backlit) + wireless mouse (by Vertex_Bro, Sketchfab, CC BY 4.0) on the felt mat'],
    ['Desk', 'black sit/stand desk model "Computer Desk" by draakon_4d (Sketchfab, CC BY 4.0), fitted to exactly 1600 × 700 × 740'],
    ['Bed', '"Bed" by Doaa Sheha (Sketchfab, CC BY 4.0), own colours; scaled to exactly the v1 bed: 1.59 × 2.05 m, duvet top 0.74 m, same place and orientation'],
    ['Removed', 'the v1 high cupboard over the desk and its plant (the wall is now open shelving + slats)'],
    ['Door', 'the bedroom door is hinged in the south-east corner and folds onto this wall: x 3.82 → 4.78 m stays flat below 2.32 m (slat-look veneer), real slats above'],
    ['Lighting', 'cove wash, LED under the shelves (washing the slats), Edison pipe lamp'],
    ['AC', ROOM_ACS['Bedroom 2'].fact],
  ],
  apply(ctx) {
    // owner 2026-11-12: split AC (owners' model) — same spot in every design of this room, see layouts/aircon.js
    addRoomAC(ctx);
    ['bedroom-2#0', 'plant#16'].forEach(id => { const g = ctx.one(id); if (g) ctx.hide(g); });
    const DW = ctx.slot('deskwall');
    if (DW === 'charcoal-moon-pipe') {
      // owner reference 2026-11-12 (moonwall.js): wall only, the computer setup below is untouched; the wire grid is on the west wall
      const mw = buildMoonDeskWall(ctx, { length: 4.78 - 1.68, ceiling: 2.98, leafTo: 4.78 - 3.80 });
      ctx.add('study-wall', mw.wall, 4.78, -4.503, Math.PI, { name: 'Charcoal desk wall, moon-phase slat panel, pipe shelves, Edison sconce' }); ctx.mood(mw.wall.moods);
      ctx.add('desk-wall-decor', mw.decor, 4.78, -4.503, Math.PI, { name: 'Shelf decor: keyboards, cat figure, pothos, Edison bulb, flat lake print' });
    } else if (DW === 'retro-pegboard') {
      // owner reference 2026-11-12 (retrowall.js): wall only, the computer setup below is untouched; the pegboard is on the west wall
      const rw = buildRetroDeskWall(ctx, { length: 4.78 - 1.68, ceiling: 2.98, leafTo: 4.78 - 3.80 });
      ctx.add('study-wall', rw.wall, 4.78, -4.503, Math.PI, { name: 'Warm grey desk wall, cove LED, retro posters' }); ctx.mood(rw.wall.moods);
      ctx.add('desk-wall-decor', rw.decor, 4.78, -4.503, Math.PI, { name: 'Retro posters (rocket lift-off, sunset circles) + flat door-side prints' });
    } else if (['dark-concrete', 'warm-beige', 'tech-hex', 'light-marble', 'industrial-concrete'].includes(DW)) {
      // owner sheet 2026-11-12 (deskwall.js buildGamingDeskWall): wall only, the computer setup below is untouched
      const gw = buildGamingDeskWall(ctx, { style: DW, length: 4.78 - 1.68, ceiling: 2.98, leafTo: 4.78 - 3.80, leafTop: 2.32 });
      ctx.add('study-wall', gw.wall, 4.78, -4.503, Math.PI, { name: DESK_WALLS.find(v => v.id === DW).name }); ctx.mood(gw.wall.moods);
      ctx.add('desk-wall-decor', gw.decor, 4.78, -4.503, Math.PI, { name: 'Shelf decor: FOCUS print, figurines, landscape photo, plants, trailing pothos' });
    } else if (DW === 'slat-frame-shelf' || DW === 'slat-frame-triptych') {
      // owner references 2026-11-12 (deskwall.js buildSlatFeatureWall): wall only, the computer setup below is untouched
      const sf = buildSlatFeatureWall(ctx, { art: ctx.slot('deskwall') === 'slat-frame-shelf' ? 'shelf' : 'triptych', length: 4.78 - 1.68, ceiling: 2.98 });
      ctx.add('study-wall', sf.wall, 4.78, -4.503, Math.PI, { name: 'Walnut slat feature wall, LED cove + side glow' }); ctx.mood(sf.wall.moods);
      ctx.add('desk-wall-decor', sf.decor, 4.78, -4.503, Math.PI, { name: ctx.slot('deskwall') === 'slat-frame-shelf' ? 'Shelf decor: calligraphy print, figurine, plants, pothos' : 'Sports-car triptych (3 framed panels)' });
    } else if (ctx.slot('deskwall') === 'charcoal-shelves') {
      // owner reference 2026-11-12 (deskwall.js): wall only, same frame as studyWallDark; the computer setup below is untouched
      const cw = buildCharcoalShelfWall(ctx, { length: 4.78 - 1.68, ceiling: 2.98, leafTo: 4.78 - 3.80, leafTop: 2.32 });
      ctx.add('study-wall', cw.wall, 4.78, -4.503, Math.PI, { name: 'Charcoal desk wall + LED glow behind the desk' }); ctx.mood(cw.wall.moods);
      ctx.add('desk-shelves', cw.shelves, 4.78, -4.503, Math.PI, { name: 'Floating walnut shelves (3) with LED' });
      ctx.add('door-ledge', cw.ledge, 4.78, -4.503, Math.PI, { name: 'High walnut ledge over the door (books, plant)' });
      ctx.add('desk-wall-decor', cw.decor, 4.78, -4.503, Math.PI, { name: 'City-map prints, speakers, headphones, plants, caged planter, hanging pothos' });
    } else {
      const w = ctx.lib.studyWallDark({ length: 4.78 - 1.68, leafTo: 4.78 - 3.80, leafTop: 2.32, ceiling: 2.98, desk: [4.78 - 3.38, 4.78 - 1.78] });
      ctx.add('study-wall', w, 4.78, -4.503, Math.PI, { name: 'Dark study wall (walnut slats, shelves, blueprints)' }); ctx.mood(w.moods);
    }

    // owner 2026-11-12 ("make sure the west wall till the bathroom entrance is designed properly"): the west wall from the desk corner
    // to the toilet-door jamb continues the chosen desk wall (westwall.js; corner origin (1.68, −4.503), ry +π/2)
    { const ww = DW === 'retro-pegboard' ? buildRetroWestWall(ctx) : DW === 'charcoal-moon-pipe' ? buildMoonWestWall(ctx) : buildDeskWestWall(ctx, { style: DW });
      ctx.add('west-wall', ww, WEST_ORIGIN[0], WEST_ORIGIN[1], WEST_ORIGIN[2], { name: 'West wall to the toilet door (continues the desk wall)' }); ctx.mood(ww.moods); }

    // ---- desk: owner model at exactly the v1 desk's size and place (v1 owned-desk#0: x 1.78–3.38, z −5.24…−4.54, top 0.74)
    const dm = ctx.lib.model('computer_desk_draakon');
    if (dm) {
      ctx.find(/^(owned-desk|desk-adjustable)#/).forEach(ctx.hide);   // the old top/frame + its leg glides (the model has its own feet)
      // owner 2026-11-11 ("did you leave any old table components?"): every part of the OLD desk goes — its height controller,
      // LED display + memory button (the new desk has its own keypad), cable tray, cable sleeve, hidden power strip, felt mat
      ctx.find(/^(desk-four-memory|desk-led|desk-memory|desk-cable-management|desk-concealed|desk-hidden|desk-warm)#/).forEach(ctx.hide);
      ctx.add('desk', dm, 2.58, -4.54, Math.PI, { name: 'Sit/stand desk 1600 × 700 ("Computer Desk" by draakon_4d, CC BY 4.0)' });
    }
    // ---- monitor (owner 2026-11-11 "use this monitor"): 32-inch LG on its own stand, real size 0.72 × 0.49 × 0.18, on the desk top
    // (0.74), centred where the v1 screen was (x 2.33–2.91 → 2.62), back of the stand 6 cm off the wall, screen facing the chair
    const mm = ctx.lib.model('lg_monitor_32');
    if (mm) {
      ctx.find(/^(desk-monitor|desk-27inch)#/).forEach(ctx.hide);   // v1 screen, bezel and monitor arm (the arm would float behind it)
      const T = ctx.THREE, cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
      const c2 = cv.getContext('2d'), gr = c2.createLinearGradient(0, 0, 512, 512);
      gr.addColorStop(0, '#0d1b2a'); gr.addColorStop(0.55, '#1b3a4b'); gr.addColorStop(1, '#3a2c4f'); c2.fillStyle = gr; c2.fillRect(0, 0, 512, 512);
      for (const [x, y, r, col] of [[150, 330, 170, 'rgba(64,145,108,0.35)'], [360, 180, 150, 'rgba(255,183,77,0.22)'], [300, 400, 120, 'rgba(120,160,220,0.25)']]) {
        const rg = c2.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); c2.fillStyle = rg; c2.fillRect(0, 0, 512, 512);
      }
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
      const screen = new T.MeshPhysicalMaterial({ name: 'monitor screen', color: 0x050608, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.55 });
      mm.obj.traverse(o => { if (o.isMesh && /screen/i.test(o.material.name)) o.material = screen; });
      mm.obj.position.y = 0.74;
      ctx.add('monitor', mm, 2.62, -4.60, Math.PI, { name: '32-inch LG monitor ("32 inch LG monitor" by gazchad1, CC BY 4.0)', loose: true });
    }
    // ---- keyboard + mouse (owner 2026-11-11 "use this mouse and keyboard", Logitech by Vertex_Bro, CC BY 4.0) on the desk top
    // (0.74), square to the desk's front edge (z −5.24) facing the chair: keyboard centred on the monitor (x 2.62), its front edge
    // 17 cm in from the desk edge; mouse 8 cm to the seated user's right (the user faces +z, so right = −x), palm end towards the user
    const kb = ctx.lib.model('logitech_keyboard'), ms = ctx.lib.model('logitech_mouse');
    if (kb && ms) {
      ctx.find(/^(desk-wireless|desk-keycap)#/).forEach(ctx.hide);
      const kFront = -5.24 + 0.17, kBack = kFront + kb.size.z, kMid = (kFront + kBack) / 2;
      kb.obj.position.y = 0.74; ms.obj.position.y = 0.74;   // straight on the desk top (the old felt mat is gone)
      ctx.add('keyboard', kb, 2.62, kBack, Math.PI, { name: 'Logitech keyboard (by Vertex_Bro, CC BY 4.0)', loose: true });
      ctx.add('mouse', ms, 2.62 - kb.size.x / 2 - 0.08 - ms.size.x / 2, kMid + ms.size.z / 2, Math.PI, { name: 'Logitech mouse (by Vertex_Bro, CC BY 4.0)', loose: true });
    }

    // ---- laptop (owner 2026-11-11: "place this macbook CLOSED on the wooden laptop stand towards the right side, replace the
    // existing laptop and the laptop stand"): wooden riser stand (nurlumustafa, CC BY-NC 4.0) at the desk's west end (the seated
    // user faces +z, so right = −x), lip towards the user; the MacBook Pro 14 (Apple User, Sketchfab Standard licence), lid shut
    // in the file, lies on the stand's two 22° bracket edges with its front edge just short of the lip.
    const st = ctx.lib.model('laptop_stand_wood'), mb = ctx.lib.model('macbook_pro_14');
    if (st && mb) {
      ctx.find(/^(desk-docked|desk-vertical)#/).forEach(ctx.hide);   // v1 laptop + vertical dock
      const T = ctx.THREE, wood = new T.MeshStandardMaterial({ name: 'laptop stand walnut', color: 0x8a5a3a, roughness: 0.55, metalness: 0 });
      st.obj.traverse(o => { if (o.isMesh) o.material = wood; });
      // stand frame (file measured): straight top edge at 22.0°; laptop's bottom-front corner rests on it at depth 0.228, h 0.088
      // (the lip's inner face is at depth 0.2332; the laptop's front face leans 22° towards it → corner kept 5 mm back)
      const TILT = Math.atan(0.4041), ZF = 0.228, YF = 0.088, D = mb.size.z;
      const tilt = new T.Group(); tilt.add(mb.obj); tilt.rotation.x = TILT;
      tilt.position.set(0, 0.74 + YF + D * Math.sin(TILT), ZF - D * Math.cos(TILT));
      // stand + laptop = one desk item (moves as one; the laptop rests on the two thin bracket edges, which the floating audit's
      // centre/±35 % down-rays would miss if it were its own group)
      const set = new T.Group(); set.add(st.obj, tilt);
      st.obj.position.y = 0.74;
      // back of the stand 6 cm off the wall (z −4.60); centre x 1.99 → stand 1.855–2.125, laptop 1.834–2.146 (5.4 cm in from the
      // desk's west end, 11 cm clear of the monitor stand, 10 cm clear of the mouse)
      ctx.add('laptop-stand', { obj: set, size: st.size }, 1.99, -4.60, Math.PI, { name: 'MacBook Pro 14 closed on a wooden laptop stand (MacBook: Apple User, Sketchfab Standard; stand: nurlumustafa, CC BY-NC 4.0)', loose: true });
    }
    // ---- PC (owner 2026-11-11 "replace table lamp with this cpu"): open-frame water-cooled showcase PC ("Dream computer setup"
    // by Daniel Cardona, CC BY 4.0), file size 0.591 W × 0.65 H × 0.349 D. Owner 2026-11-11 "reduce the cpu size by 0.4": shown at
    // 0.6 × (uniform) = 0.355 W × 0.39 H × 0.209 D. It stands SIDEWAYS on the desk's east end: glass face west towards the chair,
    // back 2 cm in from the desk end (x 3.151–3.36, 17 cm clear of the monitor at x 2.98), towards the back of the desk
    // (z −4.978…−4.623) so the desk front stays free
    const pc = ctx.lib.model('pc_tower');
    if (pc) {
      ctx.find(/^desk-task#/).forEach(ctx.hide);   // v1 table lamp
      // scale the holder about its origin (floor, back-face centre) → bottom stays on the desk top
      pc.obj.scale.setScalar(0.6);
      pc.size.multiplyScalar(0.6);
      pc.obj.position.y = 0.74;
      ctx.add('pc', pc, 3.36, -4.80, -Math.PI / 2, { name: 'Open-frame water-cooled PC ("Dream computer setup" by Daniel Cardona, CC BY 4.0)', loose: true });
    }
    // ---- office chair (owner 2026-11-11): IKEA MARKUS (Graham Rust, Sketchfab Standard licence) replaces the v1 task chair in its
    // exact place (v1 bedroom-2#3: x 2.32–2.90, z −5.55…−4.97), backrest to the room, seat facing the desk (south, +z), real size
    const ch = ctx.lib.model('ikea_markus_chair');
    if (ch) { const v1c = ctx.one('bedroom-2#3'); if (v1c) ctx.hide(v1c); ch.obj.position.y = 0.01;
      ctx.add('chair', ch, 2.61, -5.6, 0, { name: 'IKEA MARKUS office chair (model by Graham Rust)', seat: true }); }

    // ---- wardrobe slot (east wall): same footprint as the v1 wardrobe, carcass to the bulkhead, header up to the ceiling
    if (ctx.slot('wardrobe') === 'sage-gloss-slider') {
      const v1w = ctx.one('bedroom-2#1');
      if (v1w) {
        // the v1 wardrobe lives in the bed's merged group: fronts / track / pulls / LED profile by material, the teak carcass by triangle box,
        // and the three slider movers' teak bands (movers keep their own meshes)
        ctx.suppress(v1w, /Warm ivory lime plaster|Aged brushed brass|Warm 2850K LED/);
        ctx.suppress({ meshes: v1w.meshes.filter(m => /^33-bedroom-2-east-wardrobe/.test(m.userData.mov || '')) }, /./);
        ctx.cutGroup(v1w, [4.05, -0.1, -8.30], [4.80, 3.1, -5.70], /Oiled teak/);
      }
      ['bedroom-2#4', 'bedroom-2#5'].forEach(id => { const g = ctx.one(id); if (g) ctx.hide(g); });   // v1 hanging rails
      // rug motifs that sit fully under the carcass (the v1 rug already ran under the wardrobe) go; the v1 downlight at x 4.28 that the
      // ceiling-high header would bury moves 0.45 m west, in front of the sliders (wardrobe wash light)
      ['woven-geometric#28', 'woven-geometric#30'].forEach(id => { const g = ctx.one(id); if (g) ctx.hide(g); });
      ctx.rigid(['recessed-downlight#3', 'warm-downlight#3'].map(ctx.one).filter(Boolean), { x: 0, z: 0 }, { x: -0.45, z: 0 }, 0);
      const W = WARD.z1 - WARD.z0, D = WARD.x1 - WARD.x0;
      const wr = ctx.lib.slidingWardrobe({ style: 'sage-gloss', W, D, top: WARD.top - WFLOOR, ceil: WARD.ceil - WFLOOR, fasZ: WARD.x1 - WARD.fascia + 0.02 });
      wr.obj.position.y = WFLOOR;
      // east wall: ry −π/2 → local +x runs south, local +z faces west into the room; origin = centre of the back face
      ctx.add('wardrobe', wr, WARD.x1, (WARD.z0 + WARD.z1) / 2, -Math.PI / 2, { name: 'Sage gloss sliding wardrobe, pale oak frame (owner reference)' }); ctx.mood(wr.moods);
    }

    // ---- bed
    const v1 = ctx.one('bedroom-2#1'); let bedAdded = false;
    const bm = v1 ? ctx.lib.model('bed2_doaa') : null;
    if (bm) {
      // the scan ships an unlit material (KHR_materials_unlit) → re-light it with the same textures
      const lit = new Map();
      bm.obj.traverse(o => {
        if (!o.isMesh) return; const m = o.material;
        if (!lit.has(m)) lit.set(m, new ctx.THREE.MeshStandardMaterial({ name: 'bed2 ' + m.name, map: m.map, color: m.color, roughness: 0.9, metalness: 0, side: m.side }));
        o.material = lit.get(m);
      });
      bm.obj.position.y = FLOOR;
      bm.obj.scale.set((V1BED.x1 - V1BED.x0) / bm.size.x, (V1_TOP - FLOOR) / MODEL_TOP, (V1BED.z1 - V1BED.z0) / bm.size.z);
      // v1 bed out: its own materials, then only the bed-frame triangles of the teak mesh it shares with the wardrobe
      ctx.suppress(v1, /Muted rose|Ivory cotton|Natural linen|Graphite metal/);
      ctx.cutGroup(v1, BED_CUT[0], BED_CUT[1], /Oiled teak/);
      // (the jute mesh also holds the rug field on the floor: only its runner over the bed, y > 0.15, goes)
      ctx.cutGroup(v1, [BED_CUT[0][0], 0.15, BED_CUT[0][2]], BED_CUT[1], /Handwoven jute/);
      ctx.add('bed', bm, (V1BED.x0 + V1BED.x1) / 2, V1BED.z0, 0, { name: 'White storage bed ("Bed" by Doaa Sheha, CC BY 4.0)', seat: true });
      bedAdded = true;
    }
    return bedAdded ? { bed: 'bed' } : {};
  },
};
