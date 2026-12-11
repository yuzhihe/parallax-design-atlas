import { preview } from './drawing.js';

const canvas = document.getElementById('featured');
const active = document.getElementById('featured-link');
const title = document.getElementById('featured-title');
const kind = document.getElementById('featured-kind');
const index = [...document.querySelectorAll('[data-preview]')];
const first = index.find(link => link.href === active.href) || index[0];

function show(link) {
  preview(canvas, link.dataset.preview);
  const name = link.querySelector('strong')?.textContent || link.textContent;
  title.textContent = name;
  active.href = link.href;
  active.setAttribute('aria-label','查看' + name);
  if (kind) kind.textContent = link.closest('section').querySelector('h2').textContent;
}

show(first);
for (const link of index) {
  link.addEventListener('focus', () => show(link));
  link.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') show(link);
  });
}
