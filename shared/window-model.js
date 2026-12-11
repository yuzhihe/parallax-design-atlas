export const room = { left: -2.25, right: 2.55, back: 7.4, top: 3.4 };
export const opening = { sill: .85, head: 2.35, start: 3.34, end: 5.38, middle: 4.36 };
export const floorDepth = room.right - room.left;

export function slope(elevation) {
  return Math.tan(elevation * Math.PI / 180);
}
