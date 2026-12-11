import { opening, room, slope } from './window-model.js';

const canvas = document.getElementById('window-view');
const light = document.getElementById('light');
const degrees = document.getElementById('light-value');
const study = document.getElementById('open-study');
const context = canvas.getContext('2d', { alpha: false });
const eye = [.28, 1.54, .43];
const paint = [
  [141,138,121],
  [181,176,160],
  [188,183,166],
  [166,165,151],
  [181,178,161],
];

let map, frame, pending = 0;

function clamp(x) {
  return Math.max(0, Math.min(1, x));
}

function aperture(y, z, feather, frame=true) {
  const openingEdge = Math.min(y-opening.sill, opening.head-y, z-opening.start, opening.end-z);
  const edge = frame ? Math.min(openingEdge, Math.abs(z-opening.middle)-.033) : openingEdge;
  const portion = clamp(edge / feather + .5);
  return portion * portion * (3 - 2*portion);
}

function grainAt(x, y, z, index) {
  const h = Math.imul(index ^ (index >>> 16), 0x45d9f3b);
  const grain = (Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 22) / 1023;
  const tone = Math.sin(x*2.1 + z*1.35) * Math.cos(y*3.9 - z*2.25);
  return (grain-.5)*5 + tone*2;
}

function prepare() {
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const aspect = bounds.width / bounds.height;
  const scale = Math.min(window.devicePixelRatio || 1, 1.7, Math.sqrt(690000 / (bounds.width*bounds.height)));
  const width = Math.max(1, Math.round(bounds.width*scale));
  const height = Math.max(1, Math.round(bounds.height*scale));
  if (map && canvas.width === width && canvas.height === height) return;
  canvas.width = width;
  canvas.height = height;
  frame = context.createImageData(width, height);
  const count = width*height;
  const castY = new Float32Array(count);
  const castZ = new Float32Array(count);
  const castDistance = new Float32Array(count);
  const surface = new Uint8Array(count);
  const base = new Uint8ClampedArray(count*3);
  const lens = Math.max(1.17, aspect*.83);
  const vertical = lens/aspect;
  const [ex, ey, ez] = eye;

  for (let row=0; row<height; row++) {
    const dy = (.5-(row+.5)/height)*vertical - .097;
    const ty = ((dy < 0 ? 0 : room.top)-ey)/dy;
    for (let col=0; col<width; col++) {
      const i = row*width+col;
      const u = ((col+.5)/width-.5)*lens;
      const dx = -.26 + .966*u;
      const dz = .966 + .26*u;
      const tx = ((dx < 0 ? room.left : room.right)-ex)/dx;
      const tz = (room.back-ez)/dz;
      const t = Math.min(tx,ty,tz);
      const face = t === ty ? (dy < 0 ? 0 : 4) : t === tx ? (dx < 0 ? 1 : 2) : 3;
      const x = ex+t*dx, y = ey+t*dy, z = ez+t*dz;
      const distance = x-room.left;
      const grain = grainAt(x,y,z,i);
      const source = Math.hypot(distance, y-1.55, z-opening.middle);
      const corner = face === 0
        ? Math.min(distance,room.right-x,room.back-z)
        : Math.min(y,room.top-y,room.back-z+.2);
      const bounce = .27 + .29 * Math.exp(-source*.36) - .09 * Math.exp(-Math.max(0,corner)*5.7);
      const offset = i*3;
      const stone = paint[face];
      let seam = 0;
      if (face === 0) {
        const row = Math.floor(z/1.46);
        const tile = (x-room.left+(row%2)*.91)/1.82;
        if (Math.abs(z/1.46-Math.round(z/1.46)) < .0027 || Math.abs(tile-Math.round(tile)) < .002) seam = -10;
      }
      surface[i] = face;
      castY[i] = y;
      castZ[i] = z;
      castDistance[i] = distance;
      if (face === 1 && aperture(y,z,.01) > .48) {
        const recess = -.23/dx;
        const view = aperture(y+dy*recess,z+dz*recess,.018,false);
        const sky = 170 + 20*clamp((y-opening.sill)/1.5);
        base[offset] = 80 + (sky-76)*view + grain;
        base[offset+1] = 77 + (sky-70)*view + grain;
        base[offset+2] = 69 + (sky-52)*view + grain;
      } else {
        for (let channel=0; channel<3; channel++) base[offset+channel] = stone[channel]*bounce+grain+seam;
      }
    }
  }
  map = { castY, castZ, castDistance, surface, base };
}

function illuminate() {
  if (!map) return;
  const angle = Number(light.value)*Math.PI/180;
  const rise = slope(Number(light.value));
  const { castY, castZ, castDistance, surface, base } = map;
  const rgbs = frame.data;
  const strength = [Math.sin(angle)*.63+.27, 0, Math.cos(angle)*.63, .64, 0];
  for (let i=0; i<surface.length; i++) {
    const face = surface[i];
    const distance = castDistance[i];
    const y = castY[i]+rise*distance;
    const z = castZ[i];
    const brightness = strength[face] * aperture(y,z,.029+distance*.018) * 188;
    const color = i*3, pixel = i*4;
    rgbs[pixel] = base[color]+brightness;
    rgbs[pixel+1] = base[color+1]+brightness*.88;
    rgbs[pixel+2] = base[color+2]+brightness*.69;
    rgbs[pixel+3] = 255;
  }
  context.putImageData(frame,0,0);
}

function refresh() {
  if (pending) return;
  pending = requestAnimationFrame(() => {
    pending = 0;
    prepare();
    illuminate();
  });
}

function changeLight() {
  degrees.textContent = light.value+'°';
  study.href = 'interactive-spaces/window/?light='+light.value;
  refresh();
}

light.addEventListener('input',changeLight);
new ResizeObserver(refresh).observe(canvas);
changeLight();
