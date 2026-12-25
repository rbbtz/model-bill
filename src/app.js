import { best, headline, money, shop, tidy } from './core.js';
import { $, copy, day, el, getJson, num, plural } from './kit.js';

const PER_DAY = [100, 300, 1000, 3000, 10000, 30000, 100000, 300000, 1000000], IN = [100, 250, 500, 1000, 2000, 5000, 10000, 25000, 60000], OUT = [20, 50, 100, 200, 400, 800, 1500, 3000];
const DIAL = [['perDay', 'Requests a day', PER_DAY, num], ['input', 'Words sent each time', IN, num], ['output', 'Words written back', OUT, num], ['repeat', 'Sent words that repeat', [0, 0.2, 0.4, 0.6, 0.8, 0.95], (v) => `${Math.round(v * 100)}%`], ['least', 'Lowest score you accept', [0, 10, 20, 30, 40, 45, 50, 55, 60], (v) => (v ? num(v) : 'Any')]];
const s = { perDay: 10000, input: 1000, output: 200, repeat: 0.6, least: 0, sees: false, open: false };
let models = [], list = [];
const job = () => ({ ...s, input: (s.input * 4) / 3, output: (s.output * 4) / 3 });

function chart() {
  const svg = $('chart'), W = svg.clientWidth || 800, H = Math.max(340, Math.min(640, W * 0.62)), pad = { l: 34, r: 16, t: 20, b: 44 };
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.style.height = `${H}px`;
  if (!list.length) { svg.replaceChildren(el('text', { x: 0, y: 40, text: 'Loosen a limit to see models here.' })); return; }
  const lo = Math.floor(Math.log10(list[0].cost)), hi = Math.max(lo + 1, Math.ceil(Math.log10(list.at(-1).cost)));
  const x = (c) => pad.l + ((Math.log10(c) - lo) / (hi - lo)) * (W - pad.l - pad.r);
  const y0 = Math.floor(Math.min(...list.map((m) => m.score)) / 10) * 10, y1 = Math.ceil(Math.max(...list.map((m) => m.score)) / 10) * 10 + 2;
  const y = (v) => H - pad.b - ((v - y0) / (y1 - y0)) * (H - pad.t - pad.b);
  const top = best(list), set = new Set(top.map((m) => m.id));
  // Name the best values, highest score first, and skip any name that would touch a dot or another name.
  const boxes = top.map((m) => [x(m.cost) - 12, y(m.score) - 12, x(m.cost) + 12, y(m.score) + 12]);
  const clear = (b) => b[0] > pad.l && b[2] < W && boxes.every((o) => b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]);
  for (const m of list) if (!set.has(m.id)) boxes.push([x(m.cost) - 8, y(m.score) - 8, x(m.cost) + 8, y(m.score) + 8]);
  top.slice(1).forEach((m, i) => { for (let t = 0.06; t < 1; t += 0.06) { const p = top[i], lx = x(p.cost) + (x(m.cost) - x(p.cost)) * t, ly = y(p.score) + (y(m.score) - y(p.score)) * t; boxes.push([lx - 5, ly - 5, lx + 5, ly + 5]); } });
  const names = new Map();
  for (const m of [...top].reverse()) {
    const wide = m.name.length * 8.6, px = x(m.cost), py = y(m.score);
    for (const [ax, dx, dy] of [['end', -20, 5], ['start', 20, 5], ['end', 6, -20], ['start', -6, 30], ['end', -14, -14], ['start', 14, 24]]) {
      const left = ax === 'end' ? px + dx - wide : px + dx, b = [left, py + dy - 15, left + wide, py + dy + 5];
      if (!clear(b)) continue;
      boxes.push(b);
      names.set(m.id, { x: px + dx, y: py + dy, 'text-anchor': ax, text: m.name });
      break;
    }
  }
  svg.replaceChildren(
    ...Array.from({ length: hi - lo + 1 }, (_, i) => el('g', {}, el('line', { x1: x(10 ** (lo + i)), x2: x(10 ** (lo + i)), y1: pad.t, y2: H - pad.b }), el('text', { x: x(10 ** (lo + i)), y: H - 18, 'text-anchor': i === 0 ? 'start' : i === hi - lo ? 'end' : 'middle', text: W < 420 && i === hi - lo - 1 ? '' : money(10 ** (lo + i)) }))),
    ...Array.from({ length: Math.floor((y1 - y0) / 10) + 1 }, (_, i) => el('text', { x: 0, y: y(y0 + i * 10) + 5, text: String(y0 + i * 10) })),
    el('path', { class: 'edge', d: top.map((m, i) => `${i ? 'L' : 'M'}${x(m.cost)} ${y(m.score)}`).join('') }),
    ...list.filter((m) => !set.has(m.id)).map((m) => el('circle', { cx: x(m.cost), cy: y(m.score), r: W < 560 ? 5 : 7 }, el('title', { text: `${m.name}, score ${m.score}, ${money(m.cost)} a month` }))),
    ...top.map((m) => el('g', { class: 'best' }, el('circle', { cx: x(m.cost), cy: y(m.score), r: W < 560 ? 8 : 11 }, el('title', { text: `${m.name}, score ${m.score}, ${money(m.cost)} a month` })), names.has(m.id) ? el('text', names.get(m.id)) : null)),
  );
  svg.setAttribute('aria-label', `${plural(list.length, 'model')} by monthly cost and score. The best values are listed below.`);
}
function draw() {
  list = shop(models, job());
  $('headline').textContent = headline(list);
  chart();
  const top = best(list), most = Math.log10(Math.max(10, list.at(-1)?.cost || 10));
  $('picksay').textContent = list.length ? `Out of ${plural(list.length, 'model')} that fit. Each one down the list scores higher and costs more.` : 'No scored model fits. Loosen a limit above.';
  $('picks').replaceChildren(...top.map((m) => el('li', {}, el('b', {}, m.name, el('small', { text: `${m.maker}. Score ${m.score}` })), el('div', { class: 'meter', 'aria-hidden': 'true' }, el('i', { style: `width:${Math.max(4, (Math.log10(Math.max(1.2, m.cost)) / most) * 100)}%` })), el('strong', { text: money(m.cost) }))));
}
$('form').append(
  ...DIAL.map(([k, label, steps, say]) => {
    const out = el('b', { text: say(s[k]) });
    const i = el('input', { type: 'range', min: 0, max: steps.length - 1, step: 1, value: steps.indexOf(s[k]), 'aria-valuetext': say(s[k]) });
    i.addEventListener('input', () => { s[k] = steps[i.value]; out.textContent = say(s[k]); i.setAttribute('aria-valuetext', say(s[k])); draw(); });
    return el('label', {}, el('span', {}, label, out), i);
  }),
  el('div', { class: 'checks' }, ...[['sees', 'Must read images'], ['open', 'Open weights only']].map(([k, label]) => { const i = el('input', { type: 'checkbox', class: 'sr' }); i.addEventListener('change', () => { s[k] = i.checked; draw(); }); return el('label', {}, i, label); })),
);
$('form').addEventListener('submit', (e) => e.preventDefault());
$('copy').addEventListener('click', (e) => copy(['Model\tMaker\tScore\tCost a month', ...best(list).map((m) => [m.name, m.maker, m.score, m.cost.toFixed(2)].join('\t'))].join('\n'), e.target));
const saved = await getJson('data/prices.json');
models = saved.models;
$('when').textContent = `Prices from ${day(saved.read)}.`;
draw();
try {
  const { data } = await getJson('https://openrouter.ai/api/v1/models');
  const live = tidy(data);
  if (live.filter((m) => m.score !== null).length > 5) { models = live; $('when').textContent = 'Prices are live, read just now.'; draw(); }
} catch { /* The saved prices stay, with their date. */ }
let w = innerWidth;
addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; chart(); } });
