import { assess, questions } from '../lib/readiness.mjs'; import { track } from './track.js';
const form = document.getElementById('check'), result = document.getElementById('result'); const q = (s) => result.querySelector(s);
const el = (t, text, cls) => { const n = document.createElement(t); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
form.addEventListener('change', (e) => { track('readiness_check_start', {}, { single: true }); const er = document.getElementById(`${e.target.name}-err`); if (er) er.textContent = ''; });
form.addEventListener('submit', (e) => {
  e.preventDefault(); const data = new FormData(form); const a = {}; let first = null;
  for (const item of questions) { const v = data.getAll(item.id); document.getElementById(`${item.id}-err`).textContent = v.length ? '' : 'Choose an answer.'; if (!v.length) first ??= form.querySelector(`[name="${item.id}"]`); a[item.id] = item.multi ? v : v[0]; }
  if (first) { first.focus(); return; }
  const r = assess(a); q('[data-head]').textContent = r.headline; q('[data-count]').textContent = `${r.ready} of ${r.areas.length} areas look ready. ${r.actions.length} actions to work through.`;
  const words = { ready: 'Ready', partly: 'Partly ready', gap: 'Needs a decision' };
  q('[data-areas]').replaceChildren(...r.areas.map((x) => { const li = el('li'); li.append(el('span', x.name), el('span', words[x.state], `state ${x.state}`)); return li; }));
  q('[data-actions]').replaceChildren(...r.actions.map((x) => { const li = el('li'); li.append(el('h3', x.title), el('p', x.detail)); return li; }));
  q('[data-notes]').replaceChildren(...(r.notes.length ? [Object.assign(el('h2', 'Where you operate'), { style: 'margin-top:48px' }), ...r.notes.flatMap((n) => [el('h3', n.nation), el('p', n.text)])] : []));
  form.hidden = true; result.hidden = false; document.querySelector('.form-side aside').hidden = true; result.focus(); result.scrollIntoView({ block: 'start' }); track('readiness_check_complete', { areas_ready: r.ready });
});
q('[data-again]').addEventListener('click', () => { result.hidden = true; form.hidden = false; document.querySelector('.form-side aside').hidden = false; form.querySelector('input').focus(); }); q('[data-print]').addEventListener('click', () => window.print());
