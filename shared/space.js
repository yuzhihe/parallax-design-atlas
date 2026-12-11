import { floorDepth } from './window-model.js';
import { passageDrawing, soundDrawing, wallDrawing, windowDrawing } from './drawing.js';

const work = document.querySelector('[data-work]').dataset.work;
const scene = document.getElementById('scene');
const on = (id, type, fn) => document.getElementById(id).addEventListener(type, fn);
const value = name => Number(document.getElementById(name).value);
const show = (name, text) => { document.getElementById(name + '-value').textContent = text; };
const unit = (name, suffix, decimals=0) => show(name, value(name).toFixed(decimals) + suffix);

function ranges(ids, render) {
  for (const id of ids) on(id,'input',render);
  render();
}

function passage() {
  ranges(['across','depth'], () => {
    const position = value('across');
    show('across', position === 0 ? '居中' : (position < 0 ? '左 ' : '右 ') + Math.abs(position) + ' cm');
    show('depth', (value('depth') / 100).toFixed(1) + ' m');
    passageDrawing(scene, position / 100, value('depth') / 100);
  });
}

function windowScene() {
  const note = document.getElementById('window-note');
  const input = document.getElementById('elevation');
  const light = new URLSearchParams(location.search).get('light');
  if (light && /^\d{2}$/.test(light) && Number(light) >= 15 && Number(light) <= 75) {
    input.value = light;
  }
  ranges(['elevation'], () => {
    unit('elevation','°');
    const [start,end] = windowDrawing(scene,value('elevation'));
    const near = start.toFixed(1), far = Math.min(end,floorDepth).toFixed(1);
    if (end>floorDepth) {
      note.textContent = `光斑从距窗 ${near} 米处延伸到对面的墙。`;
    } else {
      note.textContent = `光斑落在距窗 ${near} 至 ${far} 米的地面。`;
    }
  });
}

function wall() {
  ranges(['height','spacing'], () => {
    unit('height',' cm');
    unit('spacing',' cm');
    wallDrawing(scene,value('height'),value('spacing'));
  });
}

function listening() {
  const button = document.getElementById('listen');
  const status = document.getElementById('sound-status');
  let audio, gain, panner, oscillator, wanted=false;
  function mix() {
    if (!audio) return;
    const now=audio.currentTime;
    panner.pan.setTargetAtTime(value('pan')/100,now,.032);
    gain.gain.setTargetAtTime(wanted ? .072/(value('distance')**1.15) : 0,now,.045);
  }
  function draw() {
    const pan=value('pan');
    show('pan',pan === 0 ? '正中' : (pan < 0 ? '左 ' : '右 ') + Math.abs(pan) + '%');
    unit('distance',' m',1);
    soundDrawing(scene,pan,value('distance'));
    mix();
  }
  ranges(['pan','distance'],draw);
  scene.addEventListener('click',event=>{
    const bounds=scene.getBoundingClientRect();
    const x=(event.clientX-bounds.left)*960/bounds.width;
    const y=(event.clientY-bounds.top)*520/bounds.height;
    const pan=Math.round(Math.max(-100,Math.min(100,(x-480)/2.1)));
    const distance=Math.max(1,Math.min(5,1+(390-y)/68)).toFixed(1);
    document.getElementById('pan').value=String(pan);
    document.getElementById('distance').value=String(distance);
    draw();
  });
  button.addEventListener('click', async () => {
    wanted = !wanted;
    button.setAttribute('aria-pressed',String(wanted));
    button.textContent = wanted ? '停止声音' : '播放声音';
    status.textContent = '';
    try {
      if (!audio && wanted) {
        audio = new AudioContext();
        gain = audio.createGain();
        gain.gain.value = 0;
        panner = audio.createStereoPanner();
        const harmonics=new Float32Array([0,1,.30,.14,.03]);
        oscillator = audio.createOscillator();
        oscillator.setPeriodicWave(audio.createPeriodicWave(new Float32Array(harmonics.length),harmonics));
        oscillator.frequency.value = 196;
        oscillator.connect(gain).connect(panner).connect(audio.destination);
        oscillator.start();
      }
      if (wanted) await audio.resume();
      mix();
    } catch {
      wanted = false;
      if(audio) { await audio.close().catch(()=>{}); audio=undefined; }
      button.setAttribute('aria-pressed','false');
      button.textContent = '播放声音';
      status.textContent='当前浏览器无法播放立体声。';
    }
  });
}

({ passage, window: windowScene, wall, listening })[work]();
