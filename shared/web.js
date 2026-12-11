const work = document.querySelector('[data-work]').dataset.work;

function basalt() {
  const notes = [
    ['沿等高线落位', '建筑退到基岩后缘，主入口贴着原有岩缝。走道随地面缓缓降低，把迎风的露台留给浪和海鸟。'],
    ['墙体承担侧向风压', '两道现浇混凝土墙把屋盖的重量传入岩盘。中央拱口留出完整视野，侧墙控制进入建筑的风。'],
    ['让材料留下天气', '高处的浅色混凝土保留模板纹理，低处接触潮气的墙基采用本地玄武岩。两种材料以一道可排水的缝分开。'],
  ];
  const buttons = [...document.querySelectorAll('[data-part]')];
  const panel = document.querySelector('#basalt-note');
  const ctx = document.querySelector('canvas').getContext('2d');
  function draw(index) {
    ctx.fillStyle = '#172b31';
    ctx.fillRect(0,0,800,480);
    ctx.lineWidth = 1;
    for (let n=0;n<11;n++) {
      ctx.beginPath();
      ctx.strokeStyle = index === 0 ? '#6699a0' : '#345457';
      for (let x=0;x<801;x+=4) {
        const y=310+n*13 + Math.sin(x/91+n/4)*24 + Math.cos(x/43+n/6)*11;
        if (x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = index === 1 ? '#f1d9a0' : '#96b4b5';
    ctx.lineWidth = index === 1 ? 6 : 2;
    ctx.beginPath();
    ctx.moveTo(150,313); ctx.lineTo(150,228); ctx.lineTo(228,228); ctx.lineTo(228,288);
    ctx.lineTo(315,288); ctx.lineTo(315,213); ctx.quadraticCurveTo(390,88,470,213);
    ctx.lineTo(470,288); ctx.lineTo(570,288); ctx.lineTo(570,229); ctx.lineTo(645,229); ctx.lineTo(645,313);
    ctx.stroke();
    if (index===2) {
      ctx.strokeStyle = '#e5aa78';
      ctx.lineWidth = 1.5;
      for (let x=155;x<650;x+=12) {
        ctx.beginPath(); ctx.moveTo(x,307); ctx.lineTo(x-18,344); ctx.stroke();
      }
    }
    ctx.fillStyle='#ceeddf'; ctx.font='19px sans-serif';
    ctx.fillText(['地貌 / TERRAIN','结构 / STRUCTURE','材料 / MATERIALS'][index],38,55);
  }
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    buttons.forEach((item, other) => item.setAttribute('aria-pressed', String(index === other)));
    panel.querySelector('h3').textContent = notes[index][0];
    panel.querySelector('p').textContent = notes[index][1];
    draw(index);
  }));
  draw(0);
}

function chromatic() {
  const options = [
    '群青 · 细砂粉末涂层，强调折弯处的轮廓。',
    '苔绿 · 低光泽表面，保留环境光里细微的明暗过渡。',
    '赤陶 · 细砂暖色涂层，与暖白光保持接近的色温观感。',
  ];
  const object = document.querySelector('.object');
  const output = document.querySelector('#finish-note');
  document.querySelectorAll('[name="finish"]').forEach(input => input.addEventListener('change', () => {
    object.dataset.finish = input.value;
    output.textContent = options[Number(input.value)];
  }));
}

function herbarium() {
  const search = document.querySelector('#specimen-search');
  const type = document.querySelector('#specimen-type');
  const label = document.querySelector('#specimen-count');
  const items = [...document.querySelectorAll('[data-family]')];
  function update() {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    items.forEach(item => {
      item.hidden = !(item.dataset.search.toLowerCase().includes(query) && (type.value==='all' || item.dataset.family===type.value));
      if (!item.hidden) visible++;
    });
    label.textContent = visible ? `${visible} 份标本` : '没有找到匹配的标本。';
  }
  search.addEventListener('input', update);
  type.addEventListener('change', update);
}

const scenes = { basalt, chromatic, herbarium };
scenes[work]?.();
