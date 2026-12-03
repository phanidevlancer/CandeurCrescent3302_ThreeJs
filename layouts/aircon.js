// Split ACs in rooms whose version-1 design had none (owner 2026-11-12: "replace all the air conditioners with this model" +
// "add an AC to Bedroom 1 and Bedroom 2"). Used by the room's layout options AND by its 'original' state (app.js ORIGINAL),
// so every design of the room shows the same unit. Model = lib.splitAC() → the owners' "AC" by SasiDatla (CC BY 4.0).
// x, z = centre of the unit's back on the wall face (measured with rays: B1 west face x 6.57, B2 west face x 1.68, master
// west face x 0); ry = wall facing (west wall → +π/2, blows east); top 2.72 = 0.19 m under the 2.91 perimeter bulkhead.
export const ROOM_ACS = {
  // west wall over the toilet-door lintel (toilet door z −7.25…−6.45 opens INTO the toilet, head 2.09), between the room
  // door (z −5.5…−4.5) and the wardrobe's west loft door (open leaf reaches z −7.1 → 0.10 m clear). Blows east across the
  // FOOT of the bed (bed z −6.78…−4.62, head on the south wall), never onto the pillows; east wall = window + curtains,
  // north = full-height wardrobe, south = bed wall. Pipes: through the west wall into the toilet false ceiling → north
  // outside wall (≈ 1.5 m).
  'Bedroom 1': { x: 6.57, z: -6.5, ry: Math.PI / 2, w: 1.0, top: 2.72,
    fact: '1.5 T split high on the west wall over the toilet-door lintel (top 2.72 m), blowing east across the foot of the bed — not onto the pillows; clear of the window curtains, the wardrobe loft doors (0.10 m) and the room door; pipes + drain through the toilet false ceiling to the north outside wall (≈ 1.5 m)' },
  // west wall over the toilet-door lintel (toilet door z −6.2…−5.4 opens INTO the toilet), just south of the bed foot
  // (bed head on the north window wall, foot z −6.25): blows east across the foot of the bed towards the wardrobe, clear of
  // the north curtains, the east wardrobe sliders / doors, the room door (east wall) and the desk + PC (south wall).
  // Pipes: through the west wall into the toilet false ceiling → west outside wall x 0 (≈ 1.7 m).
  'Bedroom 2': { x: 1.68, z: -6.2, ry: Math.PI / 2, w: 1.0, top: 2.72,
    fact: '1.5 T split high on the west wall over the toilet-door lintel (top 2.72 m), blowing east across the foot of the bed towards the wardrobe — not onto the pillows; clear of the window curtains, the wardrobe, the room door and the desk / PC; pipes + drain through the toilet false ceiling to the west outside wall (≈ 1.7 m)' },
};
// rooms whose layout options plan their own AC, but whose 'original' (v1) state had none / a broken one:
// master v1 AC was exported at floor level (lost its parent transform) → removed in site.js; original gets the option-2
// spot: west wall above the north end, clear of the TV-wall display column and the brass insets, blowing east past the bed foot
export const ORIGINAL_ACS = {
  'Master bedroom': { x: 0, z: 1.3, ry: Math.PI / 2, w: 1.0, top: 2.72 },
  'Bedroom 1': ROOM_ACS['Bedroom 1'],
  'Bedroom 2': ROOM_ACS['Bedroom 2'],
};
export function addRoomAC(ctx, a = ROOM_ACS[ctx.room]) {
  if (!a) return null;
  return ctx.add('ac', ctx.lib.splitAC({ w: a.w, top: a.top }), a.x, a.z, a.ry, { name: 'Split AC 1.5 T ("AC" by SasiDatla, CC BY 4.0; pipes, drain & power concealed)' });
}
