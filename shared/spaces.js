const element = document.querySelector('[data-work]');
const canvas = document.getElementById('stage');
const context = canvas.getContext('2d');
let W, H;
const pi = Math.PI;
const full = 2*pi;

function drawing(draw) {
  function render() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    W = Math.round(rect.width);
    H = Math.round(rect.height);
    canvas.width = Math.max(1, Math.round(W * ratio));
    canvas.height = Math.max(1, Math.round(H * ratio));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }
  new ResizeObserver(render).observe(canvas);
  return draw;
}
function line(points, color, weight = 1, close = false) {
  if (!points.length) return;
  context.beginPath();
  context.moveTo(...points[0]);
  for (const point of points.slice(1)) context.lineTo(...point);
  if (close) context.closePath();
  context.strokeStyle = color;
  context.lineWidth = weight;
  context.stroke();
}
function fill(points, color) {
  context.beginPath();
  context.moveTo(...points[0]);
  for (const point of points.slice(1)) context.lineTo(...point);
  context.closePath();
  context.fillStyle = color;
  context.fill();
}
function gradient(top, bottom) {
  const g = context.createLinearGradient(0,0,0,H);
  g.addColorStop(0,top);
  g.addColorStop(1,bottom);
  context.fillStyle = g;
  context.fillRect(0,0,W,H);
}
function ellipse(x, y, rx, ry, color) {
  context.beginPath(); context.ellipse(x,y,rx,ry,0,0,full);
  context.fillStyle = color; context.fill();
}
function angleValue(input) { return Number(input.value)*pi/180; }
function toggle(buttons, selected) {
  buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === selected)));
}
function orbit() {
  const input = document.getElementById('orbit-angle');
  const output = document.getElementById('angle-readout');
  const buttons = [...document.querySelectorAll('[data-orbit]')];
  const caption = document.getElementById('orbit-caption');
  const labels = ['环面 · 观察相邻环线在投影中如何交叠。','折塔 · 转角处会露出之前被遮住的垂直线。','波壳 · 螺旋线间距随角度改变，端部的开口也会变化。'];
  let object = 0;
  function surface(u,v) {
    if (object === 0) {
      const radius = 1.6 + .56*Math.cos(v+u*3);
      return [radius*Math.cos(u), .73*Math.sin(v+u*3), radius*Math.sin(u)];
    }
    if (object === 1) {
      const quadrants = [0,1,2,3].map(k => [Math.cos(k*pi/2+pi/4), Math.sin(k*pi/2+pi/4)]);
      const step = Math.min(u/full*4,3.999999);
      const a = quadrants[Math.floor(step)], b = quadrants[(Math.floor(step)+1)%4];
      const t = step % 1;
      const twist = 1.45*v;
      const radius = 1.5 + .24*Math.cos(v*7);
      const x = radius*(a[0]*(1-t)+b[0]*t), z = radius*(a[1]*(1-t)+b[1]*t);
      return [x*Math.cos(twist)-z*Math.sin(twist), (v-.5)*3, x*Math.sin(twist)+z*Math.cos(twist)];
    }
    const size = .45 + v*1.65;
    return [size*Math.cos(u+v*2.4), (v-.5)*2.7+.28*Math.sin(3*u), size*Math.sin(u+v*2.4)];
  }
  const draw = drawing(() => {
    gradient('#0c1722','#243c4a');
    const angle = angleValue(input);
    const cs = Math.cos(angle), sn = Math.sin(angle);
    const scale = Math.min(W/5.8,H/4.1);
    function project([x,y,z]) {
      const x1 = x*cs-z*sn, z1=x*sn+z*cs;
      const vertical = y*Math.cos(.32)-z1*Math.sin(.32);
      const depth = y*Math.sin(.32)+z1*Math.cos(.32);
      const zoom = 6/(6+depth);
      return [W*.5+x1*scale*zoom,H*.45-vertical*scale*zoom];
    }
    for (let n=-5;n<=5;n++) {
      line([project([-5,-1.57,n]),project([5,-1.57,n])],'#729aa550');
      line([project([n,-1.57,-5]),project([n,-1.57,5])],'#729aa550');
    }
    const rings = object===1 ? 22 : 26;
    for (let ring=0;ring<=rings;ring++) {
      const v=ring/rings*(object===0 ? full : 1);
      line(Array.from({length:97},(_,n) => project(surface(n/96*full,v))), ring%5===0 ? '#b8eceb' : '#8bbbc99c', ring%5===0 ? 1.25 : .64,true);
    }
    for (let rib=0;rib<34;rib++) {
      const u = rib/34*full;
      line(Array.from({length:45},(_,n) => project(surface(u,n/44*(object===0 ? full : 1)))), '#91d2d384', .65);
    }
  });
  function setAngle(value) {
    input.value=String(((Math.round(value)%360)+360)%360);
    output.textContent=input.value+'°';
    draw();
  }
  input.addEventListener('input', () => setAngle(Number(input.value)));
  buttons.forEach((button,index) => button.addEventListener('click', () => {
    object=index; toggle(buttons,index); caption.textContent=labels[index]; draw();
  }));
  let cursor = null;
  canvas.addEventListener('pointerdown', event => {
    cursor={id:event.pointerId,x:event.clientX,angle:Number(input.value)};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (cursor?.id === event.pointerId) setAngle(cursor.angle + (event.clientX-cursor.x)*.8);
  });
  function reset(event) { if (cursor?.id===event.pointerId) cursor=null; }
  canvas.addEventListener('pointerup',reset);
  canvas.addEventListener('pointercancel',reset);
  canvas.addEventListener('lostpointercapture',reset);
}

function tides() {
  const input = document.getElementById('tide');
  const output = document.getElementById('tide-readout');
  const caption = document.getElementById('tide-caption');
  function seafloor(x) {
    return H*(.37+.28*Math.exp(-((x/W-.48)**2)/.07)+.18*Math.exp(-((x/W-.80)**2)/.017)+.023*Math.sin(x/W*28));
  }
  const draw = drawing(() => {
    gradient('#10272f','#387075');
    const n = Number(input.value)/240;
    const y = H*(.76-.48*n);
    const bed = Array.from({length:151},(_,i) => [W*i/150,seafloor(W*i/150)]);
    const water = bed.map(([x,b]) => [x,Math.max(b,y)]);
    fill([[0,y],[W,y],...water.reverse()], '#5fb5bda2');
    fill([...bed,[W,H],[0,H]], '#0c2225');
    context.save();
    context.beginPath(); context.moveTo(...bed[0]);
    for (const point of bed.slice(1)) context.lineTo(...point);
    context.lineTo(W,H); context.lineTo(0,H); context.closePath(); context.clip();
    for (let i=0;i<25;i++) {
      line(bed.map(([x,b]) => [x,b+i*8+Math.sin(x*.017+i*.34)*10]),i%5===0 ? '#91bebb' : '#437373',i%5===0 ? 1.2 : .65);
    }
    context.restore();
    for (let band=0;band<12;band++) {
      let visible = [];
      for (const [x,b] of bed) {
        const wave=y+band*10+Math.sin(x*.031+band*.52)*2.4;
        if (wave<=b) visible.push([x,wave]);
        else { line(visible,band===0 ? '#d4fbf1' : '#c6ffff55',band===0 ? 1.5 : .7); visible=[]; }
      }
      line(visible,band===0 ? '#d4fbf1' : '#c6ffff55',band===0 ? 1.5 : .7);
    }
    line([[W*.89,H*.10],[W*.89,H*.87]],'#e7f8ed80');
    for(let i=0;i<9;i++) {
      const tick=H*(.10+i*.096);
      line([[W*.89,tick],[W*.89+(i%2 ? 7 : 13),tick]],'#e7f8ed80');
    }
  });
  function update() {
    const level=Number(input.value);
    output.textContent=(level/100).toFixed(2)+' m';
    caption.textContent=level<70 ? '低潮 · 最深的沟槽仍有积水。' : level>170 ? '高潮 · 浅滩与沟槽连成一片水域。' : '半潮 · 沟槽先被填满，浅滩仍可辨认。';
    draw();
  }
  input.addEventListener('input',update);
  document.querySelectorAll('[data-tide]').forEach(button => button.addEventListener('click', () => {
    input.value=button.dataset.tide; update();
  }));
}

function prism() {
  const input=document.getElementById('light-angle');
  const output=document.getElementById('light-readout');
  const buttons=[...document.querySelectorAll('[data-light]')];
  const palettes=[[143,206,241],[255,177,104],[197,157,255]];
  let color=0;
  const draw = drawing(() => {
    gradient('#1a152a','#39304c');
    const angle=angleValue(input);
    const direction=Math.cos(angle);
    const [r,g,b]=palettes[color];
    const vanishing=[W*(.5+direction*.20),H*.39];
    [0,.13,.25,.38,.5,.63,.75,.88,1].forEach(t => line([vanishing,[W*t,H]],'#c4afd235'));
    for(let i=0;i<8;i++) {
      const y=H*(.57+.43*(i/8)**1.6);
      line([[0,y],[W,y]],'#c4afd23c');
    }
    const beam = context.createRadialGradient(vanishing[0],vanishing[1],0,vanishing[0],vanishing[1],Math.min(W*.50,H*.68));
    beam.addColorStop(0,`rgba(${r},${g},${b},.3)`);
    beam.addColorStop(1,`rgba(${r},${g},${b},0)`);
    context.fillStyle=beam;
    context.fillRect(0,0,W,H);
    const objects = [[.25,.76,6,0],[.5,.70,3,.43],[.74,.80,8,.22]];
    const unit=Math.min(W*.14,H*.235);
    objects.forEach(([pos,ground,sides,offset],index) => {
      const x=W*pos, y=H*ground;
      const rx=unit*(1-index*.11), ry=rx*.35;
      const tall=unit*(1.65-index*.23);
      ellipse(x-direction*unit*.78,y+4,rx*(1.12+Math.abs(direction)),ry*.59,'#110e228e');
      const lower=Array.from({length:sides},(_,j) => [x+Math.cos(j/sides*full+offset)*rx,y+Math.sin(j/sides*full+offset)*ry]);
      const upper=lower.map(([px,py])=>[x+(px-x)*(index===1?.17:.57), py-tall]);
      for(let panel=0;panel<sides;panel++) {
        const next=(panel+1)%sides;
        const face=panel/sides*full+offset;
        if(Math.sin(face+pi/sides)<-.22) continue;
        const intensity=.27+.64*Math.max(0,Math.cos(face-angle));
        const tint=`rgb(${Math.round(r*intensity)},${Math.round(g*intensity)},${Math.round(b*intensity)})`;
        const points=[lower[panel],lower[next],upper[next],upper[panel]];
        fill(points,tint); line(points,'#ece5ff8e',.8,true);
      }
      fill(upper,`rgb(${r},${g},${b})`); line(upper,'#f2e9ff',.85,true);
    });
  });
  input.addEventListener('input',()=>{output.textContent=input.value+'°'; draw();});
  buttons.forEach((button,index)=>button.addEventListener('click',()=>{color=index; toggle(buttons,index); draw();}));
}

function score() {
  const tracks = [
    {label:'低', color:'#ff9872', note:130.81, notes:[0,3,6,8,10]},
    {label:'中', color:'#99ddd7', note:196, notes:[1,4,7,9,11]},
    {label:'高', color:'#e5d1f3', note:293.66, notes:[2,5,6,9]},
  ];
  const container=document.getElementById('sequencer');
  const transport=document.getElementById('transport');
  const tempo=document.getElementById('tempo');
  const mute=document.getElementById('sound');
  let step=-1, timer=null, audio;
  const cells=tracks.map(track => {
    const row=document.createElement('div');
    row.className='beat-row';
    row.style.setProperty('--tone',track.color);
    const label=document.createElement('span');
    label.textContent=track.label;
    row.append(label);
    container.append(row);
    return Array.from({length:12},(_,i) => {
      const button=document.createElement('button');
      button.className='beat';
      button.textContent=i+1;
      button.setAttribute('aria-label',`${track.label}声部第 ${i+1} 拍`);
      button.setAttribute('aria-pressed',String(track.notes.includes(i)));
      button.addEventListener('click',()=>{
        const index=track.notes.indexOf(i);
        if(index===-1) track.notes.push(i); else track.notes.splice(index,1);
        button.setAttribute('aria-pressed',String(index===-1));
        draw();
      });
      row.append(button);
      return button;
    });
  });
  const draw = drawing(() => {
    gradient('#201e27','#121d24');
    const x0=W*.07, x1=W*.94, dx=(x1-x0)/12;
    for(let i=0;i<=12;i++) line([[x0+i*dx,H*.13],[x0+i*dx,H*.81]],i%4===0 ? '#d8cde052' : '#eee1ef24');
    if(step!==-1) {
      context.fillStyle='#fff5e317';
      context.fillRect(x0+step*dx,H*.10,dx,H*.74);
    }
    tracks.forEach((track,t)=>{
      const y=H*(.25+t*.22);
      const points=Array.from({length:181},(_,i)=>{
        const p=i/180*12;
        const beat=Math.min(11,Math.floor(p)), fraction=p%1;
        const amount=track.notes.includes(beat) ? 1 : .13;
        return [x0+p*dx,y+Math.sin(fraction*full*1.5)*Math.sin(fraction*pi)*H*.072*amount];
      });
      context.shadowColor=track.color; context.shadowBlur=8;
      line(points,track.color,1.8); context.shadowBlur=0;
      for(const beat of track.notes) ellipse(x0+beat*dx,y,2.8,2.8,track.color);
    });
  });
  function unlockSound(){
    if(!mute.checked) return;
    try {
      audio ??= new AudioContext();
      audio.resume().catch(()=>{ mute.checked=false; });
    } catch {
      mute.checked=false;
    }
  }
  function tone(frequency) {
    if(!mute.checked || audio?.state!=='running') return;
    const at=audio.currentTime;
    const oscillator=audio.createOscillator(), gain=audio.createGain();
    oscillator.frequency.value=frequency;
    oscillator.type='sine';
    gain.gain.setValueAtTime(.001,at);
    gain.gain.exponentialRampToValueAtTime(.10,at+.026);
    gain.gain.exponentialRampToValueAtTime(.001,at+.29);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(at); oscillator.stop(at+.30);
  }
  function tick() {
    step=(step+1)%12;
    tracks.forEach((track,index) => {
      cells[index].forEach((cell,i)=>cell.classList.toggle('now',i===step));
      if(track.notes.includes(step)) tone(track.note);
    });
    draw();
  }
  transport.addEventListener('click',()=>{
    if(timer===null) {
      unlockSound(); tick(); timer=setInterval(tick,60000/Number(tempo.value));
      transport.textContent='暂停';
    } else {
      clearInterval(timer); timer=null; transport.textContent='播放';
    }
    transport.setAttribute('aria-pressed',String(timer!==null));
  });
  tempo.addEventListener('input',()=>{
    document.getElementById('tempo-readout').textContent=tempo.value+' BPM';
    if(timer!==null) { clearInterval(timer); timer=setInterval(tick,60000/Number(tempo.value)); }
  });
  mute.addEventListener('change',unlockSound);
}

const scenes={orbit,tides,prism,score};
scenes[element.dataset.work]();
