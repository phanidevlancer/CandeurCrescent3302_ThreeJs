// Master-bedroom styling shared by every layout option (owner reference 2026-11-10:
// references/master-bedroom/2026-11-10_wave-slat-headboard-wall.png). Layout options decide WHERE things go;
// this file decides WHAT they look like, so every option shows the same complete, premium design.
export const BED = { mattressW: 1.829, mattressL: 2.134, hbH: 1.3 };       // owner: 6 × 7 ft bed only
export const WAVE = [[0, 0.9], [0.08, 0.96], [0.17, 1.12], [0.26, 1.2], [0.35, 1.36], [0.45, 1.66], [0.55, 1.93], [0.65, 2.03], [0.76, 1.95], [0.87, 2.03], [1, 2.1]];
// bed upholstery: warm mushroom taupe (owner: the dusty-mauve 'pink' bed didn't look good); lavender + sage stay as accents
export const PALETTE = { wall: 0xcbb596, bed: 0x8f8378 };
export const V1_BEDSIDE = /^(master-brass|compact-floating|compact-bedside|bedside-brass|master-handloom|handloom-rug|woven-geometric)/;

// owner 2026-11-11: the master bed is switchable in every option (slot 'bed'); default = the owner's Dreamburst model, recoloured
// mushroom taupe (owner rule: no pink bed); 'dreamburst-coral' = as supplied; 'upholstered' = the built tufted bed
export const BED_SLOT = { id: 'bed', label: 'Bed', default: 'dreamburst-taupe', anchor: [1.25, 1.55, 3.0], variants: [
  { id: 'dreamburst-taupe', name: 'Dreamburst tufted wingback · mushroom taupe', summary: 'Owner model "Dreamburst - bed" by Brian Trepanier (Sketchfab, CC BY 4.0 — credit the author): tufted wingback headboard bed with its own bedding, fitted to the 6 × 7 ft mattress; the coral / pink upholstery recoloured to the room’s mushroom taupe (owner rule: no pink bed).', search: ['tufted wingback bed taupe'] },
  { id: 'dreamburst-coral', name: 'Dreamburst tufted wingback · coral (as supplied)', summary: 'The same owner model in its original coral-red upholstery (pinkish in places — shown for comparison).', search: ['coral tufted bed'] },
  { id: 'upholstered', name: 'Upholstered bed · mushroom taupe (built)', summary: 'The earlier built bed: taupe upholstery, square-tufted headboard, draped bedding.', search: ['upholstered king bed taupe'] },
  // owner 2026-11-12 "multiple bed options … without changing the bed size": five more real models (lib.modelBed), every mattress 1829 × 2134
  { id: 'channel-oat', ref: 'references/master-bedroom/2026-11-12_side-wall-terracotta-panels-2.png', name: 'Channel-tufted headboard · oat linen', summary: 'Model "Upholstered Bed" by CyberFox 3D Studio (Sketchfab, CC BY 4.0 — credit the author): tall 1.5 m headboard in four vertical channels like the owner’s terracotta-panel reference, upholstered in oat linen, on short legs; its own white sheets + charcoal throw. 6 × 7 ft mattress (top 0.58 m), frame ≈ 2.03 × 2.40 m.', search: ['channel tufted headboard bed beige', 'vertical channel headboard bedroom', 'oat linen upholstered bed'] },
  { id: 'japandi-walnut', name: 'Japandi low platform · walnut', summary: 'Model "Dark Modern Bed" by Ren Viro Store (Sketchfab, CC BY 4.0 — credit the author): low wrap-around platform with a 0.98 m headboard and short returns, re-skinned in walnut veneer; layered grey bedding as modelled. 6 × 7 ft mattress, low (top 0.48 m — the Japandi look), frame ≈ 1.99 × 2.27 m.', search: ['japandi platform bed walnut', 'low wooden platform bed minimal', 'wrap headboard platform bed'] },
  { id: 'oak-panel', name: 'Solid oak bed · panelled headboard', summary: 'Model "BED" by DALGO (Sketchfab, CC BY 4.0 — credit the author): solid oak frame on tapered legs, a panelled oak headboard between turned posts, linen duvet + rust throw (was blue). 6 × 7 ft mattress (top 0.51 m), frame ≈ 1.89 × 2.28 m.', search: ['solid oak bed panel headboard', 'scandinavian oak bed tapered legs', 'wooden bed frame linen bedding'] },
  { id: 'cane-oak', name: 'Cane headboard · walnut frame', summary: 'Same model "BED" by DALGO (Sketchfab, CC BY 4.0 — credit the author) with its headboard panel woven in natural cane and the frame in walnut veneer — Indian-contemporary rattan look; olive throw. 6 × 7 ft mattress (top 0.51 m), frame ≈ 1.89 × 2.28 m. (No free cane bed model with a usable licence exists on Sketchfab, so the cane is applied to a real frame.)', search: ['cane headboard bed walnut', 'rattan bed indian contemporary', 'cane bed frame bedroom'] },
  { id: 'curved-boucle', name: 'Curved bouclé headboard · cream', summary: 'Model "Modern Bed" by Ren Viro Store (Sketchfab, CC BY 4.0 — credit the author): soft padded headboard bent into a gentle wrap curve, padded base, both in cream bouclé; grey duvet + linen pillows. Base lowered so the mattress top is 0.55 m; frame ≈ 1.97 × 2.34 m. No headboard halo (it cannot follow the curve).', search: ['curved boucle headboard bed', 'cream boucle bed', 'rounded upholstered bed'] },
] };
// the bed for the chosen slot; opts = upholsteredBed options (used for the built bed and as the fallback)
export function masterBed(ctx, opts) {
  const v = ctx.slot('bed') || BED_SLOT.default;
  if (ctx.lib.modelBed && !/^(dreamburst|upholstered)/.test(v)) { const b = ctx.lib.modelBed({ style: v }); if (b) return b; }
  if (v !== 'upholstered') { const b = ctx.lib.dreamburstBed({ finish: v === 'dreamburst-coral' ? 'coral' : 'taupe', mattressW: BED.mattressW, mattressL: BED.mattressL }); if (b) return b; }
  const b = ctx.lib.upholsteredBed(opts); b.label = 'Upholstered bed 6×7 ft (mushroom taupe, tufted headboard)'; return b;
}
// bed at (x, z) = centre of the headboard back, ry as the layout needs; returns { id, size, sides }
export function styledBed(ctx, v1bed, x, z, ry) {
  if (v1bed) ctx.hide(v1bed);
  const b = masterBed(ctx, { mattressW: BED.mattressW, mattressL: BED.mattressL, hbH: BED.hbH, fabricColour: PALETTE.bed });
  ctx.add('bed', b, x, z, ry, { name: b.label, seat: true });
  return b.size;
}
// projector screen + ceiling-lift projector, registered so the room panel shows a Projector button
// screenOpts = projectorScreen options (e.g. { ceiling } to recess the cassette in a false-ceiling band, ceiling.js)
export function projectorSet(ctx, sx, sz, sry, px, pz, pry, width = 2.21, projOpts = {}, screenOpts = {}) {
  const sc = ctx.lib.projectorScreen({ width, ...screenOpts });
  ctx.add('projector-screen', sc, sx, sz, sry, { name: `Projector screen ${Math.round(width / 0.0221)}″`, loose: true }); ctx.mood(sc.moods);
  const pj = ctx.lib.projector(projOpts);
  ctx.add('projector', pj, px, pz, pry, { name: 'Ceiling projector on a lift', loose: true }); ctx.mood(pj.moods);
}
// split AC (owner 2026-11-10: always plan the AC): x, z = centre of the back on the wall, ry = wall facing; top ≤ ceiling − 0.15
export function airCon(ctx, x, z, ry, top = 2.72) {
  ctx.add('ac', ctx.lib.splitAC({ top }), x, z, ry, { name: 'Split AC 1.5 T ("AC" by SasiDatla, CC BY 4.0; pipes, drain & power concealed to the balcony)' });
}
export function rug(ctx, x, z, ry, w = 2.7, l = 2.0) {
  const r = ctx.lib.chevronRug({ w, l }); r.obj.position.y = 0.062;   // floor finish top ≈ 60 mm above 0
  ctx.add('rug', r, x, z, ry, { name: `Chevron flat-weave rug (${l} × ${w} m)`, loose: true, follow: 'bed' });
}
export function vase(ctx, x, z, ry, top) {
  const v = ctx.lib.vasePlant({ h: 0.42 }); v.obj.position.y = top;
  ctx.add('vase', v, x, z, ry, { name: 'Terracotta vase with greenery', loose: true, follow: 'bed' });
}
