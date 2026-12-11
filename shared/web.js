import { riverDrawing } from './drawing.js';

const work = document.querySelector('[data-work]').dataset.work;
const byId = id => document.getElementById(id);

function type() {
  const form = document.querySelector('.type-controls');
  const sample = byId('specimen');
  function update() {
    sample.style.setProperty('--sample-size', byId('size').value + 'px');
    sample.style.setProperty('--sample-leading', Number(byId('leading').value) / 100);
    sample.style.setProperty('--sample-measure', byId('measure').value + 'em');
    sample.style.setProperty('--sample-face', 'var(--' + byId('face').value + ')');
    const labels = { size: byId('size').value + ' px', leading: (byId('leading').value / 100).toFixed(2), measure: byId('measure').value + ' 字' };
    Object.entries(labels).forEach(([key, label]) => { byId(key + '-value').textContent = label; });
  }
  form.addEventListener('input', update);
  form.addEventListener('reset', () => requestAnimationFrame(update));
  update();
}

function screening() {
  const program = {
    fri: [
      ['18:30','小城之春','费穆，1948。戴礼言病居旧宅，旧友章志忱来访。'],
      ['20:45','早春二月','谢铁骊，1963。青年教师肖涧秋来到浙江芙蓉镇。'],
    ],
    sat: [
      ['16:00','渔光曲','蔡楚生，1934。从渔村到上海，一对兄妹四处谋生。'],
      ['19:30','马路天使','袁牧之，1937。弄堂里，吹鼓手与一对姐妹相识。'],
    ],
    sun: [
      ['15:00','神女','吴永刚，1934。阮玲玉饰演一个独力抚养孩子的母亲。'],
      ['18:30','一江春水向东流','蔡楚生、郑君里，1947。影片从战时写起，讲了一个家庭的离散。'],
    ],
  };
  const links = [...document.querySelectorAll('[data-day]')];
  function render(day) {
    byId('program').replaceChildren(...program[day].map(([time, title, description]) => {
      const row = document.createElement('details');
      const heading = document.createElement('summary');
      const clock = document.createElement('time');
      const name = document.createElement('strong');
      const note = document.createElement('p');
      clock.dateTime = time;
      clock.textContent = time;
      name.textContent = title;
      note.textContent = description;
      heading.append(clock,name);
      row.append(heading,note);
      return row;
    }));
  }
  for (const button of links) {
    button.addEventListener('click', () => {
      for (const link of links) link.setAttribute('aria-pressed', String(link === button));
      render(button.dataset.day);
    });
  }
  render('fri');
}

function shelf() {
  const catalog = [
    ['border','边城','沈从文','fiction','小说','#5e7364'],
    ['scream','呐喊','鲁迅','fiction','小说','#885546'],
    ['back','背影','朱自清','essay','散文','#938151'],
    ['wild','野草','鲁迅','essay','散文诗','#535b6e'],
    ['stars','繁星','冰心','poetry','诗歌','#64778a'],
    ['goddess','女神','郭沫若','poetry','诗歌','#8e684e'],
  ];
  let saved = new Set();
  try {
    const ids = JSON.parse(localStorage.getItem('parallax-books') || '[]');
    if (Array.isArray(ids)) saved = new Set(ids);
  } catch {}
  const subject = byId('subject');
  const savedOnly = byId('saved-only');
  const list = byId('books');
  function render(focusId) {
    const visible = catalog.filter(([id,,,group]) =>
      (subject.value === 'all' || group === subject.value) && (!savedOnly.checked || saved.has(id))
    );
    byId('book-count').textContent = visible.length ? visible.length + ' 本' : '这个筛选下没有书。';
    list.replaceChildren(...visible.map(([id,title,author,,kind,color]) => {
      const row = document.createElement('li');
      const spine = document.createElement('span');
      const copy = document.createElement('div');
      const heading = document.createElement('h2');
      const subtitle = document.createElement('p');
      const button = document.createElement('button');
      spine.className = 'spine';
      spine.style.setProperty('--spine',color);
      spine.setAttribute('aria-hidden','true');
      heading.textContent = title;
      subtitle.textContent = author + ' · ' + kind;
      copy.append(heading,subtitle);
      button.type = 'button';
      button.dataset.book = id;
      button.textContent = saved.has(id) ? '已存' : '想借';
      button.setAttribute('aria-label', title + '，想借');
      button.setAttribute('aria-pressed',String(saved.has(id)));
      button.addEventListener('click', () => {
        if (saved.has(id)) saved.delete(id); else saved.add(id);
        try { localStorage.setItem('parallax-books',JSON.stringify([...saved])); } catch {}
        render(id);
      });
      row.append(spine,copy,button);
      return row;
    }));
    if (focusId) {
      const next = list.querySelector('[data-book="' + focusId + '"]') || list.querySelector('button') || savedOnly;
      next.focus();
    }
  }
  subject.addEventListener('change', () => render());
  savedOnly.addEventListener('change', () => render());
  render();
}

function fold() {
  riverDrawing(byId('river'), true);
}

({ type, screening, shelf, fold })[work]();
