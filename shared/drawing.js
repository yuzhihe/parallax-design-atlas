import { floorDepth, opening, room, slope } from './window-model.js';
import { atmosphere, census, cities, colors, hoursOfDay, rainfall } from './series.js';

function surface(canvas, color) {
  const context = canvas.getContext('2d');
  context.setTransform(canvas.width / 960, 0, 0, canvas.height / 520, 0, 0);
  context.fillStyle = color;
  context.fillRect(0,0,960,520);
  return context;
}
function path(context, points, fill, stroke, width=1) {
  context.beginPath();
  context.moveTo(...points[0]);
  for (const point of points.slice(1)) context.lineTo(...point);
  if (fill) {
    context.closePath();
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = width;
    context.stroke();
  }
}
function disk(c,x,y,r,fill,stroke,width=1) {
  c.beginPath();
  c.arc(x,y,r,0,Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
function text(c,value,x,y,color='#5d605a',size=19,align='left',font='Arial, "Noto Sans CJK SC", sans-serif') {
  c.font = `${size}px ${font}`;
  c.textAlign = align;
  c.fillStyle = color;
  c.fillText(value,x,y);
}

export function windowDrawing(canvas, elevation, guides=true) {
  const c = surface(canvas,'#1f2220');
  const project = ([x,y,z]) => [104 + 118*x + 33*z, 407 + 15*x - 73*y - 17.5*z];
  const paint = (points,fill,stroke,width=1) => path(c,points.map(project),fill,stroke,width);
  const { sill, head, start: a, end: b, middle } = opening;
  const floor = floorDepth, width = room.back, ceiling = room.top;
  const rise = slope(elevation);
  const start = sill/rise, end = head/rise;
  paint([[0,0,width],[floor,0,width],[floor,ceiling,width],[0,ceiling,width]],'#2b2f2b','#4a5149');
  paint([[0,0,0],[floor,0,0],[floor,0,width],[0,0,width]],'#484b40','#697063');
  paint([[floor,0,0],[floor,0,width],[floor,ceiling,width],[floor,ceiling,0]],'#3a3f37','#555b4e');
  c.save();
  c.beginPath();
  c.moveTo(...project([0,0,0]));
  [[floor,0,0],[floor,0,width],[0,0,width]].forEach(p => c.lineTo(...project(p)));
  c.closePath();
  c.clip();
  for (let x=.75; x<floor; x+=.75) paint([[x,0,0],[x,0,width]],null,'#555b4f');
  for (let z=.75; z<width; z+=.75) paint([[0,0,z],[floor,0,z]],null,'#555b4f');
  for (const [z0,z1] of [[a,middle-.033],[middle+.033,b]]) {
    paint([[start,0,z0],[end,0,z0],[end,0,z1],[start,0,z1]],'#e9ba72','#f2cb8f',1.1);
  }
  c.restore();
  if (end>floor) {
    const top = head - rise*floor;
    paint([[floor,0,a],[floor,top,a],[floor,top,b],[floor,0,b]],'#d39f62');
  }
  paint([[0,0,0],[0,sill,0],[0,sill,width],[0,0,width]],'#353b34','#626a5c');
  paint([[0,head,0],[0,ceiling,0],[0,ceiling,width],[0,head,width]],'#363d35','#626a5c');
  paint([[0,sill,0],[0,head,0],[0,head,a],[0,sill,a]],'#363d35','#626a5c');
  paint([[0,sill,b],[0,head,b],[0,head,width],[0,sill,width]],'#363d35','#626a5c');
  paint([[0,sill,a],[0,head,a],[0,head,b],[0,sill,b]],null,'#ddd9b7',2);
  paint([[0,sill,(a+b)/2],[0,head,(a+b)/2]],null,'#d9dabb',1.25);
  if (guides) {
    c.setLineDash([7,7]);
    paint([[0,head,a],[Math.min(end,floor),Math.max(0,head-rise*floor),a]],null,'#f2d292',1.7);
    paint([[0,sill,a],[start,0,a]],null,'#f2d292',1.7);
    c.setLineDash([]);
    paint([[0,0,-.22],[floor,0,-.22]],null,'#8c9483');
    for (const x of [0,1,2,3,4,floor]) {
      const [px,py] = project([x,0,-.22]);
      path(c,[[px,py-4],[px,py+4]],null,'#8c9483');
      text(c,x.toFixed(x%1 ? 1 : 0),px,py+22,'#b9bcb2',15,'center');
    }
    text(c,'m',692,505,'#b9bcb2',15);
  }
  return [start,end];
}

export function passageDrawing(canvas, across, depth, guides=true) {
  const c = surface(canvas,'#232521');
  const xCenter = 480, yCenter = 215;
  const project = (x,y,z) => [xCenter + (x-across)*510/z,yCenter - (y-1.52)*510/z];
  const walls = [[0,-.28,1.80,'#7c8574'],[2.8,.38,2.03,'#969c84'],[5.6,-.09,1.56,'#bec1a4']];
  c.save(); c.beginPath(); c.rect(0,0,960,385); c.clip();
  path(c,[[0,220],[960,220],[960,390],[0,390]],'#373b32');
  for (let x=-9; x<=9;x+=.75) path(c,[project(x,0,depth),project(x,0,depth+12)],null,'#5b6255');
  for (const [distance, hole, width, shade] of walls.slice().reverse()) {
    const z = depth + distance;
    const left = hole-width/2, right = hole+width/2;
    [[-7,left,0,3.2],[right,7,0,3.2],[left,right,2.42,3.2]].forEach(([a,b,y0,y1]) => {
      path(c,[project(a,y0,z),project(b,y0,z),project(b,y1,z),project(a,y1,z)],shade,'#505748',1);
    });
    const leftReveal = [[left,0,z],[left,0,z+.18],[left,2.42,z+.18],[left,2.42,z]];
    const rightReveal = [[right,0,z],[right,0,z+.18],[right,2.42,z+.18],[right,2.42,z]];
    path(c,(across>hole ? leftReveal : rightReveal).map(p=>project(...p)),'#bbbfa4');
  }
  c.restore();
  if (!guides) return;
  const origin = 270;
  const eye = [origin-depth*28,453-across*24];
  c.fillStyle='#1d201c'; c.fillRect(0,385,960,135);
  path(c,[[80,453],[870,453]],null,'#545b50');
  for (const [z,hole,width] of walls) {
    const x = origin+z*78;
    const y = 453-hole*24;
    path(c,[[x,397],[x,y-width*12]],null,'#a2aa98',3);
    path(c,[[x,y+width*12],[x,508]],null,'#a2aa98',3);
  }
  path(c,[eye,[900,eye[1]]],null,'#c3a37b');
  disk(c,...eye,6,'#efbb83');
  text(c,'观察位置',eye[0]-12,eye[1]-11,'#e6e5d9',15,'end');
}

function print(c,x,y,w,h,index) {
  c.fillStyle='#262b25'; c.fillRect(x-4,y-4,w+8,h+8);
  c.fillStyle='#f6f2e8'; c.fillRect(x,y,w,h);
  const pad=10;
  c.save(); c.beginPath(); c.rect(x+pad,y+pad,w-2*pad,h-2*pad); c.clip();
  if (index===0) {
    c.fillStyle='#a75942'; c.fillRect(x+pad,y+pad,w-pad*2,h-pad*2);
    for(let i=0;i<6;i++) path(c,[[x-8,y+h-i*16],[x+w+6,y+i*7]],null,'#e5c4ab',4);
  } else if (index===1) {
    c.fillStyle='#7b927f'; c.fillRect(x+pad,y+pad,w-pad*2,h-pad*2);
    disk(c,x+w*.57,y+h*.37,w*.28,'#e9e3c2');
    path(c,[[x,y+h*.58],[x+w,y+h*.27],[x+w,y+h],[x,y+h]],'#3f594c');
  } else {
    c.fillStyle='#8c8b76'; c.fillRect(x+pad,y+pad,w-pad*2,h-pad*2);
    for(let i=0;i<5;i++) disk(c,x+w*.29+i*8,y+h*.52-i*4,30+i*7,null,'#e1ddc7',1.5);
  }
  c.restore();
}

export function wallDrawing(canvas, height, gap, guides=true) {
  const c = surface(canvas,'#e5e3da');
  const base = 455, scale = 146;
  const frames = [[.57,.73],[.78,.64],[.49,.60]];
  const total = frames.reduce((n,[w])=>n+w*scale,0) + 2*gap/100*scale;
  const y = base-height/100*scale;
  let left = (960-total)/2;
  c.fillStyle='#c9c5b7'; c.fillRect(0,base,960,65);
  path(c,[[0,base],[960,base]],null,'#a4a194');
  if (guides) {
    c.setLineDash([7,6]);
    const eyes=base-1.5*scale;
    path(c,[[46,eyes],[914,eyes]],null,'#776c5e');
    c.setLineDash([]);
    text(c,'1.50 m',911,eyes-9,'#5d605a',17,'right');
  }
  frames.forEach(([w,h],index)=>{
    print(c,left,y-h*scale/2,w*scale,h*scale,index);
    left+=w*scale+gap/100*scale;
  });
}

export function soundDrawing(canvas, pan, distance, guides=true) {
  const c = surface(canvas,'#e8ebe5');
  const center=[480,430];
  const source=[480+pan*2.1,390-(distance-1)*68];
  for(let r=80; r<=360; r+=70) disk(c,...center,r,null,'#c6d0c5');
  path(c,[[480,55],center],null,'#b4c3b7');
  path(c,[center,source],null,'#52735e',1.6);
  disk(c,...center,15,'#263e33');
  disk(c,...source,19,'#b64a32');
  disk(c,...source,32,null,'#b64a3280',1.5);
  if (guides) {
    text(c,'听者',504,450,'#34483c');
    text(c,'声源',source[0]+24,source[1]-17,'#763b2a');
    text(c,'左',284,474,'#436352',17,'center');
    text(c,'右',676,474,'#436352',17,'center');
  }
}

export function riverDrawing(canvas, labels=false) {
  const c=surface(canvas,'#e6eae3');
  const gentle = (x) => 250-52*Math.sin((x-85)/163)+30*Math.sin(x/92);
  const river = Array.from({length:97},(_,i)=>[i*10,gentle(i*10)]);
  path(c,[...river,...river.slice().reverse().map(([x,y])=>[x,y+155])],'#92aaa3');
  const pathPoints=river.map(([x,y])=>[x,y-28]);
  path(c,pathPoints,null,'#394a42',4);
  path(c,[[496,320],[558,122]],null,'#ae7354',13);
  [[188,gentle(188)-28,'上岸'],[530,gentle(530)-28,'过桥'],[773,gentle(773)-28,'下到水边']].forEach(([x,y,label])=>{
    disk(c,x,y,8,'#a64b31','#f8f8f1',2);
    if(labels) text(c,label,x,y-30,'#2d473b',27,'center');
  });
}

function webPreview(canvas,key) {
  if (key==='fold') { riverDrawing(canvas); return; }
  const c=surface(canvas, key==='screening' ? '#252725' : '#e9ebe4');
  if (key==='type') {
    c.fillStyle='#faf9f5'; c.fillRect(209,63,543,390);
    text(c,'关窗以后',282,155,'#282b25',49,'left','Georgia, "Noto Serif CJK SC", serif');
    text(c,'下午四点，在南面那扇窗下，',282,223,'#393e35',27);
    text(c,'木桌上有一小块阳光。',282,267,'#393e35',27);
    text(c,'The light reached the edge of the desk.',282,341,'#595e54',20,'left','Georgia, serif');
  }
  if (key==='screening') {
    text(c,'夜场',138,212,'#f1f0e8',82);
    const films=['小城之春','早春二月','马路天使'];
    films.forEach((film,i)=>{
      const y=130+i*83;
      path(c,[[420,y-28],[819,y-28]],null,'#575e52');
      text(c,['18:30','20:45','19:30'][i],421,y+14,'#ecae8e',22);
      text(c,film,530,y+14,'#f1f0e8',27);
    });
    path(c,[[420,351],[819,351]],null,'#575e52');
  }
  if (key==='shelf') {
    const covers = ['#59705f','#945844','#a39062','#68798a'];
    covers.forEach((color,index)=>{
      const x=175+index*166, y=114+index%2*31;
      c.fillStyle=color; c.fillRect(x,y,133,232);
      c.fillStyle='#0003'; c.fillRect(x,y,9,232);
      text(c,['边城','呐喊','背影','繁星'][index],x+24,y+70,'#fcf5e3',29,'left','Georgia, "Noto Serif CJK SC", serif');
    });
  }
}

function dataPreview(canvas,key) {
  const c=surface(canvas,'#e8ede6');
  const x0=130,x1=837, y0=394, y1=116;
  const toX=(v,max)=>x0+(x1-x0)*v/max;
  const toY=(v,max)=>y0-(y0-y1)*v/max;
  for(let i=0;i<=4;i++) path(c,[[x0,toY(i,4)],[x1,toY(i,4)]],null,'#cbd4c9');
  if(key==='rain') {
    rainfall.forEach((n,i)=>{
      c.fillStyle=i===5?'#a6462c':'#527d6b';
      c.fillRect(toX(i,12)+8,toY(n,530),39,y0-toY(n,530));
    });
  }
  if (key==='daylight') {
    cities.forEach(([,lat],index)=>{
      const points=Array.from({length:74},(_,i)=>[toX(i,73),toY(hoursOfDay(i*4.98+1,lat)-8,8)]);
      path(c,points,null,colors[index],3.5);
    });
  }
  if(key==='age') {
    census.forEach((row,i)=>{
      const y=159+i*84;
      let accumulated=0;
      row.slice(1).forEach((v,index)=>{
        c.fillStyle=['#a7b5a6','#5a7968','#aa4c33'][index];
        c.fillRect(toX(accumulated,100),y,(x1-x0)*v/100,38);
        accumulated+=v;
      });
      text(c,row[0],x0-15,y+27,'#405347',16,'right');
    });
  }
  if(key==='air') {
    const base=atmosphere(0);
    for(let k=0;k<2;k++) {
      const points=Array.from({length:81},(_,i)=>[toX(i,80),toY(atmosphere(i*.25)[k]/base[k],1)]);
      path(c,points,null,colors[k],3.5);
    }
  }
}

export function preview(canvas, key) {
  const room = {
    passage: () => passageDrawing(canvas,.37,3.35,false),
    window: () => windowDrawing(canvas,34),
    wall: () => wallDrawing(canvas,1.50*100,25,false),
    listening: () => soundDrawing(canvas,-48,3.5,false),
  };
  if (room[key]) { room[key](); return; }
  if (['type','screening','shelf','fold'].includes(key)) { webPreview(canvas,key); return; }
  dataPreview(canvas,key);
}
