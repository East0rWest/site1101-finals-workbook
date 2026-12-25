'use strict';
{
const POST = [6, 7, 8, 9, 10, 11], PRE = [1, 2, 3, 4, 5], ORDER = [...POST, ...PRE];
const SRC = 'https://ada-site.github.io/SITE-1101/notes/';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $('#main'), rail = $('#toc');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/* ---------- questions, tasks and saved progress ---------- */
const ALL = {}, TASK = {};
const range = (list, f) => (list || []).map((_, i) => f(i + 1));
const ids = l => range(BANK[l], i => `L${l}-${i}`), hids = l => range(HARD[l], i => `H${l}-${i}`), cids = k => range(CH[k], i => `C${k}-${i}`);
const fids = l => range(FINAL[l], i => `F${l}-${i}`), eids = l => range(EXPLAIN[l], i => `E${l}-${i}`), norm = l => [...ids(l), ...fids(l)], WRITE = {};
ORDER.forEach(l => { ids(l).forEach((id, i) => { ALL[id] = { ...BANK[l][i], l, id }; }); hids(l).forEach((id, i) => { ALL[id] = { ...HARD[l][i], l, id }; }); fids(l).forEach((id, i) => { ALL[id] = { ...FINAL[l][i], l, id }; }); eids(l).forEach((id, i) => { WRITE[id] = { ...EXPLAIN[l][i], l, id }; }); });
const MIDS = range(MIDTERM, i => `M-${i}`), LOST = MIDS.filter((_, i) => MIDTERM[i].m);
MIDS.forEach((id, i) => { ALL[id] = { ...MIDTERM[i], id }; });
Object.keys(CH).forEach(k => cids(k).forEach((id, i) => { TASK[id] = { ...CH[k][i], id, k }; }));

const KEY = 'site1101-finals';
let S = { q: {}, mocks: [], exam: null, last: null, style: 'judge', ls: POST.slice(), only: 'all', lvl: 'normal', w: {}, c: {}, x: {}, v: 2 };
try { const old = JSON.parse(localStorage.getItem(KEY) || '{}'); if (!old.v) delete old.style; S = { ...S, ...old, v: 2 }; } catch (e) { /* storage blocked: progress lasts until the page closes */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* same */ } };

// Every way to read what was typed as a number: 3,125,040 or 6,9 or 2^10 or 6*7 or "96 s".
function numOf(text) {
  let s = String(text).trim().replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/^[=≈~]\s*/, '').replace(/([\d)])\s*[a-zµ%°][a-zµ%°/]*\.?$/i, '$1').replace(/(\d)\s*x\s*(?=[\d(])/gi, '$1*');
  const reads = [s.replace(/(\d)[ ,_](?=\d{3}(?!\d))/g, '$1'), s.replace(/(\d),(?=\d)/g, '$1.'), s.replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1')];
  return [...new Set(reads)].map(calc).filter(Number.isFinite);
}
function calc(s) {
  const t = s.match(/\d+(?:\.\d+)?(?:e[+-]?\d+)?|\.\d+|[-+*/^()]|\S/gi) || []; let i = 0;
  const atom = () => { if (t[i] === '-') { i++; return -power(); } if (t[i] === '+') { i++; return power(); } if (t[i] === '(') { i++; const v = add(); return t[i++] === ')' ? v : NaN; } return /^[\d.]/.test(t[i] || '') ? Number(t[i++]) : NaN; };
  const power = () => { const a = atom(); if (t[i] === '^') { i++; return a ** power(); } return a; };
  const mul = () => { let a = power(); while (t[i] === '*' || t[i] === '/') a = t[i++] === '*' ? a * power() : a / power(); return a; };
  const add = () => { let a = mul(); while (t[i] === '+' || t[i] === '-') a = t[i++] === '+' ? a + mul() : a - mul(); return a; };
  const v = add(); return i === t.length ? v : NaN;
}
const plain = v => String(v).replace(/[\s_"'“”‘’]/g, '').replace(/[−–]/g, '-').replace(/\.$/, '').toUpperCase();
const right = o => o.map((x, i) => x[0] === '+' ? i : -1).filter(i => i >= 0);
function grade(it, st) {
  if (it.o) {
    const r = right(it.o), miss = r.filter(i => !st.sel.includes(i)).length, extra = st.sel.filter(i => !r.includes(i)).length;
    return { ok: !miss && !extra, miss, extra };
  }
  const ok = /binary|hexadecimal/.test(it.h) ? plain(st.typed) === plain(it.a) : numOf(st.typed).some(x => Math.abs(x - Number(it.a)) < 0.006);
  return { ok, miss: 0, extra: 0, typed: true };
}
function record(it, g) {
  if (it.id.startsWith('drill')) return;
  S.q[it.id] = { n: (S.q[it.id]?.n || 0) + 1, ok: g.ok, miss: g.miss, extra: g.extra };
}
const fresh = it => ({ order: it.o ? shuffle([0, 1, 2, 3]) : [], sel: [], no: [], typed: '', done: false });
const answered = (it, st) => it.o ? st.sel.length > 0 : st.typed.trim() !== '';
const status = id => { const p = S.q[id]; return p ? (p.ok ? 'ok' : 'no') : ALL[id].m ? 'no' : id[0] === 'M' ? 'ok' : ''; };
const okCount = list => list.filter(id => WRITE[id] ? S.x[id]?.d : TASK[id] ? S.c[id]?.d : status(id) === 'ok').length;

/* ---------- one tick-box or typed question ---------- */
const fb = (kind, html) => `<div class="fb ${kind}" role="status" tabindex="-1"><div>${html}</div></div>`;
const seg = (attr, opts, now, label) => `<div class="seg" role="group" aria-label="${label}">${opts.map(([k, n]) => `<button type="button" data-${attr}="${k}" aria-pressed="${String(k) === String(now)}">${n}</button>`).join('')}</div>`;
function qHTML(it, st, judge, name) {
  let body = '', end = '';
  if (it.o) {
    body = `<ol class="tf">${st.order.map(i => {
      const good = it.o[i][0] === '+', on = st.sel.includes(i), text = it.o[i].slice(1);
      if (st.done) { const [cls, tag] = good ? on ? ['good', 'Correct'] : ['left', 'You left this out'] : on ? ['wrong', 'Not correct'] : ['', '']; return `<li class="${cls}"><span class="t">${text}</span><span class="res">${tag}</span></li>`; }
      if (judge) return `<li><span class="t">${text}</span><span class="yn" role="group" aria-label="Is this option correct?"><button type="button" data-yes="${i}" aria-pressed="${on}">Yes</button><button type="button" data-no="${i}" aria-pressed="${st.no.includes(i)}">No</button></span></li>`;
      return `<li><label class="t"><input type="checkbox" data-i="${i}" ${on ? 'checked' : ''}><span>${text}</span></label></li>`;
    }).join('')}</ol>`;
  } else body = `<div class="check-form alone"><label for="t-${name}">${it.h}</label><input class="field" id="t-${name}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(st.typed)}" ${st.done ? 'disabled' : ''}><span></span></div>`;
  if (st.done) {
    const g = grade(it, st);
    const why = g.ok ? 'Correct.' : g.typed ? `Not correct. The answer is ${esc(String(it.a).replace('-', '−'))}.` : `Not correct: ${[g.miss && `you left out ${plural(g.miss, 'correct option')}`, g.extra && `you chose ${plural(g.extra, 'wrong option')}`].filter(Boolean).join(' and ')}.`;
    end = fb(g.ok ? 'ok' : '', `<b>${why}</b><p>${it.e}</p>`);
  }
  return `<div class="p-body"><div>${it.q}</div>${body}</div>${end}`;
}
// Connects the inputs of a question to its state; change() runs after every edit.
function bindQ(root, st, change) {
  root.onchange = e => { const i = e.target.dataset.i; if (i === undefined) return; st.no = st.no.filter(x => x !== +i); st.sel = st.sel.filter(x => x !== +i); if (e.target.checked) st.sel.push(+i); change(); };
  root.oninput = e => { if (e.target.classList.contains('field')) { st.typed = e.target.value; change(); } };
  root.onclick = e => {
    const b = e.target.closest('[data-yes],[data-no]'); if (!b) return;
    const yes = b.dataset.yes !== undefined, i = +(yes ? b.dataset.yes : b.dataset.no);
    st.sel = st.sel.filter(x => x !== i); st.no = st.no.filter(x => x !== i); (yes ? st.sel : st.no).push(i);
    $$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); change();
  };
}
const notReady = (it, st, judge) => !it.o ? (st.typed.trim() ? '' : 'Type an answer first.') : judge ? (st.sel.length + st.no.length < 4 ? 'Decide yes or no for every option first.' : '') : st.sel.length ? '' : 'Tick at least one option first.';
const head = (num, title, end = '') => `<div class="p-head"><span class="pnum">${num}</span>${title ? `<h4>${title}</h4>` : ''}${end}</div>`;
// The topic can give the answer away, so it appears only after answering.
function qCard(el, id, num) {
  const it = ALL[id]; let st = S.w[id] || fresh(it);
  const draw = () => {
    const judge = S.style === 'judge' && !!it.o, s = status(id), tag = { ok: 'Right', no: 'To retry', '': '' }[id[0] === 'M' && !S.q[id] ? '' : s];
    el.className = `prob${s === 'ok' && S.q[id] ? ' is-done' : ''}`;
    el.innerHTML = head(num, st.done ? it.t : '', `<span class="state ${s}">${tag}</span>`) + qHTML(it, st, judge, id) + `<div class="row" style="margin:.7rem 0 .2rem"><button type="button" class="btn ${st.done ? 'ghost' : ''}" data-main>${st.done ? 'Try again' : 'Check'}</button><span class="small muted" role="status" data-msg></span></div>`;
    bindQ(el, st, () => { S.w[id] = st; $('[data-msg]', el).textContent = ''; save(); });
    $('[data-main]', el).onclick = () => {
      if (st.done) { st = fresh(it); delete S.w[id]; save(); draw(); $('input,button', el).focus({ preventScroll: true }); return; }
      const no = notReady(it, st, judge); if (no) { $('[data-msg]', el).textContent = no; return; }
      st.done = true; S.w[id] = st; record(it, grade(it, st)); save(); draw(); drawRail(); $('.fb', el).focus({ preventScroll: true });
    };
  };
  el.redraw = draw; draw();
}

/* ---------- written questions: write first, then compare with the points of a good answer ---------- */
function wCard(el, id, num) {
  const it = WRITE[id];
  const draw = () => {
    const x = S.x[id] || { t: '', k: [], open: false }, n = it.k.length;
    el.className = `prob${x.d ? ' is-done' : ''}`;
    el.innerHTML = head(num, '', `<span class="state ${x.d ? 'ok' : x.open ? 'no' : ''}">${x.open ? `${x.k.length} of ${n} points` : ''}</span>`) + `<div class="p-body"><div>${it.q}</div><label class="small muted" for="w-${id}">Your answer, about 4 to 6 sentences</label><textarea class="prose" id="w-${id}" rows="6">${esc(x.t)}</textarea></div>` +
      (x.open ? `<fieldset class="points"><legend>Which points does your answer contain?</legend>${it.k.map((k, i) => `<label><input type="checkbox" data-k="${i}" ${x.k.includes(i) ? 'checked' : ''}><span>${k}</span></label>`).join('')}</fieldset><div class="model"><b>One good answer</b><p>${it.m}</p></div>` : '') +
      `<div class="row" style="margin:.7rem 0 .2rem"><button type="button" class="btn ${x.open ? 'ghost' : ''}" data-main>${x.open ? 'Write it again' : 'Compare'}</button><span class="small muted" role="status" data-msg></span></div>`;
    $('textarea', el).oninput = e => { S.x[id] = { ...x, ...S.x[id], t: e.target.value }; $('[data-msg]', el).textContent = ''; save(); };
    $$('[data-k]', el).forEach(b => { b.onchange = () => { const y = S.x[id]; y.k = $$('[data-k]:checked', el).map(c => +c.dataset.k); y.d = y.k.length === n; save(); el.classList.toggle('is-done', y.d); const t = $('.state', el); t.textContent = `${y.k.length} of ${n} points`; t.className = `state ${y.d ? 'ok' : 'no'}`; drawRail(); }; });
    $('[data-main]', el).onclick = () => {
      if (x.open) { delete S.x[id]; save(); draw(); drawRail(); $('textarea', el).focus({ preventScroll: true }); return; }
      if ((S.x[id]?.t || '').trim().split(/\s+/).length < 8) { $('[data-msg]', el).textContent = 'Write at least one or two full sentences first.'; return; }
      S.x[id] = { ...S.x[id], open: true, k: [] }; save(); draw(); $('.points input', el).focus({ preventScroll: true });
    };
  };
  draw();
}

/* ---------- challenge tasks ---------- */
const big = n => { const k = Math.log2(n); return n >= 1e15 && Number.isInteger(k) ? `2^${k}` : n.toLocaleString('en-US', { maximumFractionDigits: 6 }).replace('-', '−'); };
const label = id => { const [, k, i] = id.match(/^C(\w+)-(\d+)$/); return ({ pre: 'Pre', mix: 'Mix' }[k] || `C${k}`) + '.' + i; };
function parts(v, want) {
  let a = String(v).trim().split(/[\s,;>→]+/).filter(Boolean);
  if (a.length === 1 && want.length > 1) a = a[0].includes('-') ? a[0].split('-') : want.every(x => x.length === 1) ? a[0].split('') : a;
  return a.map(plain).filter(x => x !== '');
}
const same = (a, b) => a === b || (a !== '' && b !== '' && Number(a) === Number(b));
// Checks one typed answer: { ok, half, msg }
function checkPart(p, v) {
  if (!String(v || '').trim()) return { half: 1, msg: 'Type an answer first.' };
  if (p[0] === 'num') {
    const a = p[2], c = numOf(v), tol = p[3] || (Number.isInteger(a) ? Math.max(1e-6, Math.abs(a) * 1e-9) : 0.006), near = (x, y, t = 1e-6) => Math.abs(x - y) <= Math.abs(y) * t;
    if (!c.length) return { half: 1, msg: 'I can’t read this as a number. You can also type a calculation such as 6*7 or 2^10.' };
    if (c.some(x => Math.abs(x - a) <= tol)) return { ok: 1, msg: 'Right.' };
    if (a && c.some(x => Math.abs(x + a) <= tol)) return { msg: 'The size is right, but the sign is wrong.' };
    if (a && c.some(x => near(x, a * 8) || near(x, a / 8))) return { msg: 'You are off by a factor of 8. Bits or bytes?' };
    if (a && c.some(x => [1e3, 1e6, 1e-3, 1e-6].some(f => near(x, a * f)))) return { msg: 'The digits are right, but the unit is not. Check thousands and millions.' };
    if (Number.isInteger(a) && c.some(x => Math.abs(x - a) === 1)) return { msg: 'Off by one. Check the first or the last step.' };
    if (!Number.isInteger(a) && c.some(x => Math.abs(x - a) <= Math.abs(a) * .01)) return { half: 1, msg: 'Very close. Give one or two more decimals.' };
    return { msg: 'Not yet.' };
  }
  if (p[0] === 'text') {
    if (p[2].some(a => plain(a) === plain(v))) return { ok: 1, msg: 'Right.' };
    const a = plain(p[2][0]); return { msg: /^[01]{4,}$/.test(a) && /^[01]+$/.test(plain(v)) && plain(v).length !== a.length ? `Not yet. The answer has ${a.length} bits, yours has ${plain(v).length}.` : 'Not yet.' };
  }
  const want = p[2].split(/,\s*/).map(plain), got = parts(v, want);
  if (p[0] === 'seq') {
    if (got.length === want.length && got.every((x, i) => same(x, want[i]))) return { ok: 1, msg: 'Right.' };
    if (got.length !== want.length) return { msg: `Not yet. The answer has ${want.length} entries, yours has ${got.length}.` };
    let k = 0; while (same(got[k], want[k])) k++; return { msg: k ? `The first ${k === 1 ? 'entry is' : k + ' entries are'} right. After that, something is wrong.` : 'Not yet. Already the first entry is wrong.' };
  }
  const u = [...new Set(got)], hit = want.filter(w => u.some(x => same(x, w))).length, extra = u.length - hit;
  if (hit === want.length && !extra) return { ok: 1, msg: 'Right.' };
  return { half: hit && !extra ? 1 : 0, msg: hit && !extra ? 'Everything you named is right, but something is missing.' : extra && hit === want.length ? 'You found everything, but you also named something wrong.' : 'Not yet. Something is wrong and something is missing.' };
}
const dbTables = db => Object.entries(db).map(([n, t]) => `<p class="small" style="margin:.6rem 0 .1rem"><code>${n}</code></p>${tbl(t.cols, t.rows.map(r => r.map(x => x === null ? 'NULL' : esc(x))))}`).join('');
const sqlOut = out => out.note ? `<p>${out.note}</p>` : out.rows.length ? tbl(out.cols, out.rows.map(r => r.map(x => x === null ? 'NULL' : esc(x)))) : '<p class="small muted">The result has no rows.</p>';
function cCard(el, id, num) {
  const t = TASK[id], c = () => S.c[id] || (S.c[id] = { v: [], r: [], d: 0 }), at = S.c[id] || { v: [], r: [], d: 0 };
  const rowsOf = p => p[0] === 'tf' ? p[1] : p[2];
  const part = (p, j) => {
    const v = at.v[j], ok = at.r[j] === 1, i = `${id}-${j}`;
    if (p[0] === 'tf' || p[0] === 'match') return `<div class="part" data-j="${j}"><ol class="tf">${rowsOf(p).map((r, n) => `<li><${p[0] === 'tf' ? 'span class="t"' : `label class="t" for="${i}-${n}" style="min-height:0"`}>${r[0]}</${p[0] === 'tf' ? 'span' : 'label'}>${p[0] === 'tf'
      ? `<span class="yn" role="group" aria-label="True or false?"><button type="button" data-r="${n}" data-b="1" aria-pressed="${v?.[n] === 1}">True</button><button type="button" data-r="${n}" data-b="0" aria-pressed="${v?.[n] === 0}">False</button></span>`
      : `<select id="${i}-${n}" data-r="${n}"><option value="">Choose…</option>${p[1].map((o, k) => `<option value="${k}" ${v?.[n] === k ? 'selected' : ''}>${o}</option>`).join('')}</select>`}${ok ? `<span class="why">${r[2]}</span>` : ''}</li>`).join('')}</ol><button type="button" class="btn" data-check>Check</button><div data-fb>${ok ? fb('ok', '<b>All correct.</b>') : ''}</div></div>`;
    if (p[0] === 'sql') return `<div class="part" data-j="${j}"><label for="${i}" style="display:block;margin-bottom:.35rem">${p[1]}</label><textarea id="${i}" rows="4" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">${esc(v || '')}</textarea><button type="button" class="btn" data-check style="margin-top:.6rem">Run and check</button><div data-fb>${ok ? fb('ok', '<b>Right.</b>') : ''}</div></div>`;
    const list = p[0] === 'set' || p[0] === 'seq';
    return `<div class="part" data-j="${j}"><div class="check-form ${list ? 'list' : ''}"><label for="${i}">${p[1]}</label><input class="field" id="${i}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${list ? 'placeholder="separate with commas"' : ''} value="${esc(v || '')}"><button type="button" class="btn" data-check>Check</button></div><div data-fb>${ok ? fb('ok', '<b>Right.</b>') : ''}</div></div>`;
  };
  const key = p => p[0] === 'tf' ? p[1].map(r => `<li><b>${r[1] ? 'True' : 'False'}:</b> ${r[0]} <span class="muted">${r[2]}</span></li>`).join('') : p[0] === 'match' ? p[2].map(r => `<li><b>${p[1][r[1]]}:</b> ${r[0]} <span class="muted">${r[2]}</span></li>`).join('') : p[0] === 'sql' ? `<li>${p[1]}<pre>${esc(p[2]).replace(/ (JOIN|WHERE|FROM) /g, '\n$1 ')}</pre></li>` : `<li>${p[1]}: <b>${p[0] === 'num' ? big(p[2]) : esc(p[0] === 'text' ? p[2][0] : p[2])}</b></li>`;
  const draw = () => {
    const c0 = S.c[id] || at; at.v = c0.v; at.r = c0.r; at.d = c0.d;
    el.className = `prob${at.d ? ' is-done' : ''}`;
    el.innerHTML = head(num, t.t, `<span class="level ${t.d > 1 ? 'top' : ''}">${t.d > 1 ? 'Very hard' : 'Hard'}</span><button type="button" class="done-btn" aria-pressed="${!!at.d}"><i></i>${at.d ? 'Done' : 'Mark done'}</button>`)
      + `<div class="p-body">${t.l ? `<p class="small muted" style="margin:0 0 .3rem">Lecture${String(t.l).includes(',') ? 's' : ''} ${t.l}</p>` : ''}${t.q}</div>${t.p.map(part).join('')}<details class="hint"><summary>Hint</summary><div class="d-body"><p>${t.h}</p></div></details><details class="sol"><summary>Solution</summary><div class="d-body">${t.s}<ul class="answers">${t.p.map(key).join('')}</ul><button type="button" class="linkish" data-clear>Clear my answers and try again</button></div></details>`;
  };
  const doneBtn = () => { const b = $('.done-btn', el), d = !!S.c[id]?.d; el.classList.toggle('is-done', d); b.setAttribute('aria-pressed', d); b.lastChild.textContent = d ? 'Done' : 'Mark done'; drawRail(); };
  const edited = box => { const j = +box.dataset.j; delete c().r[j]; $('[data-fb]', box).innerHTML = ''; $$('.why', box).forEach(x => x.remove()); save(); };
  const check = box => {
    const j = +box.dataset.j, p = t.p[j], v = c().v[j]; let r, extra = '';
    if (p[0] === 'tf' || p[0] === 'match') {
      const rows = rowsOf(p), open = rows.filter((_, n) => v?.[n] == null).length, n = rows.filter((x, k) => v?.[k] === +x[1]).length;
      r = open ? { half: 1, msg: `${plural(open, 'row')} still open.` } : n === rows.length ? { ok: 1, msg: 'All correct.' } : { msg: `${n} of ${rows.length} correct. Find the wrong ${rows.length - n === 1 ? 'one' : 'ones'} yourself.` };
      if (r.ok) $$('.tf > li', box).forEach((li, k) => { if (!$('.why', li)) li.insertAdjacentHTML('beforeend', `<span class="why">${rows[k][2]}</span>`); });
    } else if (p[0] === 'sql') { r = String(v || '').trim() ? checkSQL(v, p[2]) : { half: 1, msg: 'Write a query first.' }; r = { ...r, msg: esc(r.msg) }; if (r.out) extra = sqlOut(r.out); }
    else r = checkPart(p, v);
    c().r[j] = r.ok ? 1 : 0;
    $('[data-fb]', box).innerHTML = fb(r.ok ? 'ok' : r.half ? 'half' : '', `<b>${r.msg}</b>`) + extra;
    if (r.ok && t.p.every((_, k) => c().r[k] === 1) && !c().d) { c().d = 1; doneBtn(); }
    save();
  };
  el.onclick = e => {
    const b = e.target.closest('button'), box = e.target.closest('.part'); if (!b) return;
    if (b.dataset.b !== undefined) { const v = c().v[+box.dataset.j] ||= []; v[+b.dataset.r] = +b.dataset.b; $$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); edited(box); }
    else if ('check' in b.dataset) check(box);
    else if (b.classList.contains('done-btn')) { c().d = c().d ? 0 : 1; save(); doneBtn(); }
    else if ('clear' in b.dataset) { const d = S.c[id]?.d || 0; S.c[id] = { v: [], r: [], d }; save(); draw(); el.scrollIntoView({ block: 'start' }); }
    else if ('showdb' in b.dataset) { const x = $('[data-db]', el); x.hidden = !x.hidden; if (!x.innerHTML) x.innerHTML = dbTables(UNI()); b.textContent = x.hidden ? 'Show the rows' : 'Hide the rows'; }
  };
  el.oninput = e => { if (e.target.matches('.field, textarea')) { const box = e.target.closest('.part'); c().v[+box.dataset.j] = e.target.value; edited(box); } };
  el.onchange = e => { if (e.target.matches('select')) { const box = e.target.closest('.part'); (c().v[+box.dataset.j] ||= [])[+e.target.dataset.r] = e.target.value === '' ? null : +e.target.value; edited(box); } };
  el.onkeydown = e => { if (e.key === 'Enter' && (e.target.matches('.field') || (e.target.matches('textarea') && (e.metaKey || e.ctrlKey)))) { e.preventDefault(); check(e.target.closest('.part')); } };
  draw();
}

/* ---------- endless drills ---------- */
// groups = [[legend, [drill keys], name of the mix]]
function drillBox(el, groups) {
  let g = groups[0], key = g[1].length > 1 ? '' : g[1][0], it, st, ok = 0, n = 0;
  const next = () => { it = makeDrill(key || pick(g[1])); st = fresh(it); };
  const draw = focus => {
    el.innerHTML = groups.map(([name, keys, mix], i) => keys.length < 2 ? '' : `<fieldset>${name ? `<legend>${name}</legend>` : ''}<div class="row" style="margin:0">${[['', mix || 'Mixed'], ...keys.map(k => [k, DRILLS[k].n])].map(([k, t]) => `<button type="button" class="chip" data-g="${i}" data-k="${k}" aria-pressed="${groups[i] === g && k === key}">${t}</button>`).join('')}</div></fieldset>`).join('')
      + `<div class="prob">${head(DRILLS[it.id.slice(6)].x ? 'Hard' : 'Drill', it.t, n ? `<span class="state">${ok} of ${n} right</span>` : '')}${qHTML(it, st, false, 'drill')}<div class="row" style="margin:.7rem 0 .2rem">${st.done ? '' : '<button type="button" class="btn" data-check>Check</button>'}<button type="button" class="btn ${st.done ? '' : 'ghost'}" data-next>New numbers</button><span class="small muted" role="status" data-msg></span></div></div>`;
    if (!st.done) bindQ($('.prob', el), st, () => { $('[data-msg]', el).textContent = ''; });
    if (focus) (st.done ? $('[data-next]', el) : $('.field', el)).focus({ preventScroll: true });
  };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.g) { g = groups[+b.dataset.g]; key = b.dataset.k; ok = n = 0; next(); draw(); $(`[data-g="${b.dataset.g}"][data-k="${key}"]`, el).focus({ preventScroll: true }); }
    else if ('next' in b.dataset) { next(); draw(true); }
    else if ('check' in b.dataset) { const no = notReady(it, st); if (no) { $('[data-msg]', el).textContent = no; return; } st.done = true; n++; if (grade(it, st).ok) ok++; draw(true); }
  };
  el.onkeydown = e => { if (e.key === 'Enter' && e.target.matches('.field')) { e.preventDefault(); $('[data-check]', el)?.click(); } };
  next(); draw();
}
const drillKeys = (test, x = false) => Object.keys(DRILLS).filter(k => test(DRILLS[k].l) && !!DRILLS[k].x === x);

/* ---------- home ---------- */
function home() {
  const share = (a, b) => `${a} of ${b}`, postQ = POST.flatMap(norm), preQ = PRE.flatMap(norm), wq = Object.keys(WRITE), tasks = Object.keys(TASK);
  const weak = POST.map(l => [l, okCount(norm(l)) / norm(l).length]).sort((a, b) => a[1] - b[1])[0][0], best = S.mocks.length && Math.max(...S.mocks.map(m => Math.round(m.s / m.n * 100)));
  const row = l => `<tr><td><a href="#l${l}">${l}. ${NOTES[l].name}</a></td><td>${share(okCount(norm(l)), norm(l).length)}</td><td><a href="#l${l}-written">${share(okCount(eids(l)), eids(l).length)}</a></td><td>${l > 5 ? `<a href="#c${l}">${share(okCount([...cids(l), ...hids(l)]), CH[l].length + HARD[l].length)}</a>` : ''}</td></tr>`;
  const preHard = [...cids('pre'), ...PRE.flatMap(hids)];
  main.innerHTML = `<h2>Where do you want to start?</h2>
  <ul class="cards">
  <li><a class="hot" href="#l${weak}"><strong>Lectures 6–11</strong>After the midterm: 80% of the final. Notes, practice cards and drills for each lecture.<em>${share(okCount(postQ), postQ.length)} practice questions right</em></a></li>
  <li><a class="hot" href="#c6"><strong>Challenge</strong>${tasks.length} hard tasks with hints and full solutions, ${Object.keys(ALL).filter(i => i[0] === 'H').length} hard exam-style questions and endless hard drills.<em>${share(okCount(tasks), tasks.length)} tasks done</em></a></li>
  <li><a href="#mock"><strong>Mock final</strong>25 or 50 questions against the clock, always 80% new and 20% old. Normal or hard.<em>${S.exam ? 'One is still open: continue it' : best ? `${plural(S.mocks.length, 'mock final')}, best result ${best}%` : 'Not tried yet'}</em></a></li>
  <li><a class="hot" href="#written"><strong>Written questions</strong>Explain something in your own words, then compare with the points of a good answer.<em>${share(okCount(wq), wq.length)} complete</em></a></li>
  <li><a href="#l1"><strong>Lectures 1–5</strong>Before the midterm: 20% of the final. Short notes, and your midterm to retake.<em>${share(okCount(preQ), preQ.length)} practice questions right</em></a></li>
  <li><a href="#sheet"><strong>Last-minute sheet</strong>The facts, formulas and pairs to look at right before you go in.<em>${SHEET.length} cards</em></a></li>
  <li><a href="#sql"><strong>Tools</strong>An SQL playground, a binary converter, an error calculator and mixed practice.<em>In the Extra part</em></a></li></ul>
  <section class="sec"><h3>All four points you lost had one cause</h3><p class="simple">On questions 6, 9, 10 and 11 of your midterm you never ticked a wrong option. Each time you left out a correct one, and there are no partial points. That is why the practice cards ask for <b>yes or no on every option</b>. ${habit()}</p><p><a href="#midterm">See your midterm</a></p></section>
  <section class="sec"><h3>A good order</h3><ol class="days">
  <li><span>First</span><div><strong>Find your weak lectures</strong><p>Take a mock final with 25 questions. The result is listed by lecture.</p><a href="#mock">Mock final</a></div></li>
  <li><span>Then</span><div><strong>Repair one lecture at a time</strong><p>Read the notes, then do the practice cards until every one is right.</p><a href="#l${weak}">Go to ${NOTES[weak].name}</a></div></li>
  <li><span>After that</span><div><strong>Do its hard tasks</strong><p>Try each one alone first. Open the hint before the solution.</p><a href="#c${weak}">Challenge for ${NOTES[weak].name}</a></div></li>
  <li><span>At the end</span><div><strong>Take a hard mock final</strong><p>Read the last-minute sheet once before you start.</p><a href="#sheet">Last-minute sheet</a></div></li></ol></section>
  <section class="sec"><h3>What is on the final</h3><table class="plan"><thead><tr><th>Lecture</th><th>Practice</th><th>Written</th><th>Challenge</th></tr></thead><tbody><tr class="cat"><td colspan="4">80%, after the midterm</td></tr>${POST.map(row).join('')}<tr class="cat"><td colspan="4">20%, before the midterm</td></tr>${PRE.map(row).join('')}<tr><td><a href="#cpre">Hard tasks for lectures 1–5</a></td><td></td><td></td><td>${share(okCount(preHard), preHard.length)}</td></tr><tr><td><a href="#cmix">Tasks across lectures</a></td><td></td><td></td><td>${share(okCount(cids('mix')), CH.mix.length)}</td></tr></tbody></table></section>
  <section class="sec"><h3>Your mock finals</h3>${history()}<p style="margin-top:1.6rem"><button type="button" class="btn ghost" id="wipe">Clear my progress</button></p></section>`;
  $('#wipe').onclick = e => { if (e.target.dataset.sure) { S = { ...S, q: {}, mocks: [], exam: null, last: null, w: {}, c: {}, x: {} }; pr = null; save(); home(); } else { e.target.dataset.sure = 1; e.target.textContent = 'Click again to delete all progress'; } };
}
function habit() {
  const t = Object.values(S.q).filter(p => !p.ok && (p.miss || p.extra)); if (t.length < 3) return '';
  return `Here so far: of ${t.length} tick-box questions to retry, you left out a correct option in ${t.filter(p => p.miss).length} and chose a wrong one in ${t.filter(p => p.extra).length}.`;
}
const bar = (name, a, b, end, weak) => `<div class="${weak ? 'weak' : ''}"><span>${name}</span><i><b style="width:${b ? a / b * 100 : 0}%"></b></i><span>${end}</span></div>`;
function history() {
  if (!S.mocks.length) return '<p>None yet. The first one shows which lectures need the most work.</p>';
  return `<div class="bars">${S.mocks.slice(-8).map(m => bar(`${new Date(m.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${m.n}${m.hard ? ' hard' : ''} questions`, m.s, m.n, Math.round(m.s / m.n * 100) + '%')).join('')}</div>`;
}

/* ---------- lecture chapters ---------- */
const styleSeg = () => seg('style', [['judge', 'Yes or no for each option'], ['tick', 'Tick boxes, like the exam']], S.style, 'How to answer');
const reStyle = e => { const b = e.target.closest('[data-style]'); if (!b) return false; S.style = b.dataset.style; save(); $$('[data-style]').forEach(x => x.setAttribute('aria-pressed', x.dataset.style === S.style)); $$('.prob').forEach(x => x.redraw?.()); return true; };
function cards(box, list, make, num) { box.innerHTML = ''; list.forEach(id => { const el = document.createElement('article'); const n = num(id); el.id = n[1]; make(el, id, n[0]); box.append(el); }); }
function lecture(l) {
  const n = NOTES[l], dk = drillKeys(x => x === l), q = ids(l), fq = fids(l), eq = eids(l);
  main.innerHTML = `<p class="eyebrow">Lecture ${l} · ${l > 5 ? 'after' : 'before'} the midterm</p><h2>${n.full}</h2><p class="intro">${n.gist}</p>
  <div class="row"><a class="btn" href="#l${l}-practice">Practice: ${q.length} questions</a><a class="btn ghost" href="#l${l}-final">Mock final style</a><a class="btn ghost" href="#l${l}-written">Explain it</a><a class="btn ghost" href="#c${l > 5 ? l : 'pre'}">Hard tasks</a><a class="btn ghost" href="${SRC}${n.url}/" target="_blank" rel="noopener">Full lecture</a></div>
  ${n.parts.map(([h, b], i) => `<section class="sec" id="l${l}-${i + 1}"><h3><span class="num">${l}.${i + 1}</span>${h}</h3><div class="simple">${b}</div></section>`).join('')}
  <section class="sec" id="l${l}-mix"><h3>Easy to mix up</h3><dl class="mix">${n.mix.map(m => `<dt>${m[0]} / ${m[1]}</dt><dd>${m[2]}</dd>`).join('')}</dl><div class="trap"><h4>Common traps</h4><ul>${n.traps.map(t => `<li>${t}</li>`).join('')}</ul></div></section>
  <section class="pset" id="l${l}-practice"><div class="pset-head"><h3>Practice</h3><p>There can be more than one correct option. No partial points.</p></div>
  <div class="row">${styleSeg()}${seg('show', [['all', 'All'], ['open', 'Open'], ['no', 'To retry']], 'all', 'Which questions')}</div><div class="probs" id="cards"></div></section>
  <section class="pset" id="l${l}-final"><div class="pset-head"><h3>Mock final style</h3><p>${fq.length} questions: read the situation, then judge every statement.</p></div><div class="probs" id="final"></div></section>
  <section class="pset" id="l${l}-written"><div class="pset-head"><h3>Explain it</h3><p>${eq.length} written questions. Write first, then compare.</p></div><div class="probs" id="written"></div></section>
  ${dk.length ? `<section class="pset" id="l${l}-drills"><div class="pset-head"><h3>Drills</h3><p>New numbers every time.</p></div><div id="drill"></div></section>` : ''}`;
  $$('.stack').forEach(t => { const h = $$('thead th', t).map(x => x.textContent); $$('tbody tr', t).forEach(r => $$('td', r).forEach((c, i) => c.dataset.l = h[i])); });
  $$('.simple > table, .simple > pre').forEach(t => { t.tabIndex = t.tagName === 'PRE' ? 0 : -1; });
  const show = f => { const list = q.filter(id => f === 'all' || (f === 'open' ? !S.q[id] : status(id) === 'no')); cards($('#cards'), list, qCard, id => [`P${l}.${id.split('-')[1]}`, `l${l}-p${id.split('-')[1]}`]); if (!list.length) $('#cards').innerHTML = `<p>${f === 'no' ? 'Nothing to retry in this lecture.' : 'You have answered every question in this lecture.'}</p>`; };
  main.onclick = e => { if (reStyle(e)) return; const b = e.target.closest('[data-show]'); if (b) { $$('[data-show]').forEach(x => x.setAttribute('aria-pressed', x === b)); show(b.dataset.show); } };
  show('all');
  cards($('#final'), fq, qCard, id => [`F${l}.${id.split('-')[1]}`, `l${l}-f${id.split('-')[1]}`]);
  cards($('#written'), eq, wCard, id => [`E${l}.${id.split('-')[1]}`, `l${l}-w${id.split('-')[1]}`]);
  if (dk.length) drillBox($('#drill'), [['', dk]]);
  if ($('#topo')) topology($('#topo'));
}
function challenge(k) {
  const l = +k, pre = k === 'pre', mix = k === 'mix', hard = mix ? [] : (pre ? PRE : [l]).flatMap(hids), dk = mix ? [] : drillKeys(x => pre ? x < 6 : x === l, true);
  main.innerHTML = `<p class="eyebrow">Challenge · ${mix ? 'several lectures at once' : pre ? 'lectures 1–5' : 'lecture ' + l}</p><h2>${mix ? 'Tasks across lectures' : pre ? 'Hard tasks from before the midterm' : NOTES[l].name + ', the hard way'}</h2>
  <p class="intro">${mix ? 'Each task needs facts and calculations from two or three lectures.' : 'Several steps and no options to guess from. Try each task alone first, then with the hint. The solution comes last.'}</p>
  <p class="small muted" style="max-width:40rem">You can type numbers as 3125040, 3,125,040 or 2^32, and also calculations such as 6*7.</p>
  <section class="pset" id="c${k}-tasks" style="margin-top:1.8rem"><div class="pset-head"><h3>Tasks</h3><p>${CH[k].length} tasks. Enter checks the answer you are typing.</p></div><div class="probs" id="tasks"></div></section>
  ${hard.length ? `<section class="pset" id="c${k}-exam"><div class="pset-head"><h3>Hard exam-style questions</h3><p>One to three correct options. No partial points.</p></div><div class="row">${styleSeg()}</div><div class="probs" id="cards"></div></section>` : ''}
  ${dk.length ? `<section class="pset" id="c${k}-drills"><div class="pset-head"><h3>Hard drills</h3><p>New numbers every time.</p></div><div id="drill"></div></section>` : ''}`;
  main.onclick = e => { reStyle(e); };
  cards($('#tasks'), cids(k), cCard, id => [label(id), `c${k}-${id.split('-')[1]}`]);
  if (hard.length) cards($('#cards'), hard, qCard, id => { const i = hard.indexOf(id) + 1; return [`H${pre ? '' : l + '.'}${i}`, `c${k}-h${i}`]; });
  if (dk.length) drillBox($('#drill'), [['', dk]]);
}

/* ---------- topology widget ---------- */
const PCS = 'ABCDEF'.split('');
const hex = PCS.map((_, i) => [170 + 110 * Math.cos(Math.PI / 3 * i - Math.PI / 2), 135 + 100 * Math.sin(Math.PI / 3 * i - Math.PI / 2)]);
const TOPO = {
  Star: { p: hex, hub: { S: [170, 135, 'Switch'] }, e: PCS.map(c => [c, 'S']), s: 'Easy to manage, and one bad cable hurts only one device. The central switch is a single point of failure.' },
  Bus: { p: PCS.map((_, i) => [45 + i * 50, i % 2 ? 210 : 60]), hub: { M: [170, 135, 'Main cable', 310] }, e: PCS.map(c => [c, 'M']), s: 'Cheap and needs little cable, but everyone shares one line: collisions grow with each device, and a broken main cable stops everything.' },
  Ring: { p: hex, e: PCS.map((c, i) => [c, PCS[(i + 1) % 6]]), ring: 1, s: 'Orderly, with no collisions, but in a basic ring one break stops the loop. Adding devices is awkward.' },
  Mesh: { p: hex, e: PCS.flatMap((c, i) => PCS.slice(i + 1).filter((_, j) => j !== 2).map(d => [c, d])), s: 'Several paths, so traffic goes around a failure. Very reliable, but expensive and complex to build.' },
  Line: { p: PCS.map((_, i) => [35 + i * 54, 135]), e: PCS.slice(1).map((c, i) => [PCS[i], c]), s: 'Simple and easy to extend at the ends, but a failure in the middle splits the network.' },
  Tree: { p: [[170, 45], [85, 130], [255, 130], [40, 220], [130, 220], [255, 220]], e: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F']], s: 'Grows well and suits campuses, but losing a branch point cuts off everything below it.' }
};
function topology(el) {
  let kind = 'Star', cut = new Set();
  const draw = () => {
    const T = TOPO[kind], pos = Object.fromEntries(PCS.map((c, i) => [c, T.p[i]])), H = T.hub || {};
    const links = T.e.filter(([a, b]) => ![a + b, a, b].some(k => cut.has(k)));
    const comp = {}; const walk = (n, c) => { comp[n] = c; links.forEach(([a, b]) => { const m = a === n ? b : b === n ? a : 0; if (m && !(m in comp)) walk(m, c); }); };
    [...PCS, ...Object.keys(H)].filter(n => !cut.has(n)).forEach(n => { if (!(n in comp)) walk(n, n); });
    const size = {}; PCS.forEach(c => { if (c in comp) size[comp[c]] = (size[comp[c]] || 0) + 1; });
    const top = Object.keys(size).sort((a, b) => size[b] - size[a])[0], dead = T.ring && cut.size > 0;
    const n = dead || !top || size[top] < 2 ? 0 : size[top], live = c => n && comp[c] === top;
    const groups = dead ? 0 : Object.values(size).filter(v => v > 1).length;
    const at = (a, b) => { const p = pos[a], q = pos[b] || H[b]; return [p[0], p[1], b === 'M' ? p[0] : q[0], q[1]]; };
    el.className = 'topo';
    el.innerHTML = `<div class="row">${Object.keys(TOPO).map(k => `<button type="button" class="chip" data-k="${k}" aria-pressed="${k === kind}">${k}</button>`).join('')}</div>
    <svg viewBox="0 0 340 270" role="group" aria-label="${kind} network. Select a cable or device to break it.">
    ${T.e.map(([a, b]) => { const [x, y, u, v] = at(a, b); return `<g role="button" tabindex="0" data-cut="${a + b}" class="${cut.has(a + b) ? 'cut' : ''}" aria-label="Cable ${a} to ${H[b] ? H[b][2] : b}"><line x1="${x}" y1="${y}" x2="${u}" y2="${v}"/><line class="hit" x1="${x}" y1="${y}" x2="${u}" y2="${v}"/></g>`; }).join('')}
    ${Object.entries(H).map(([k, [x, y, t, w = 78]]) => `<g role="button" tabindex="0" data-cut="${k}" class="${cut.has(k) ? 'cut' : ''}" aria-label="${t}"><rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="5"/><text x="${x}" y="${y + 5}">${t}</text></g>`).join('')}
    ${PCS.map(c => `<g role="button" tabindex="0" data-cut="${c}" class="${cut.has(c) ? 'cut' : live(c) || (groups > 1 && size[comp[c]] > 1) ? '' : 'off'}" aria-label="Device ${c}"><circle cx="${pos[c][0]}" cy="${pos[c][1]}" r="18"/><text x="${pos[c][0]}" y="${pos[c][1] + 5}">${c}</text></g>`).join('')}</svg>
    <p role="status"><b>${!cut.size ? 'All 6 devices can communicate. Click a cable or a device to break it.' : n === 0 ? 'The whole network has stopped.' : groups > 1 ? `The network has split into ${groups} separate groups.` : `${n} of 6 devices can still communicate.`}</b> ${T.s}</p>${cut.size ? '<button type="button" class="btn ghost" data-fix>Repair everything</button>' : ''}`;
  };
  const hit = t => { const k = t.closest('[data-k]'), c = t.closest('[data-cut]'); if (k) { kind = k.dataset.k; cut.clear(); } else if (c) { const id = c.dataset.cut; cut.has(id) ? cut.delete(id) : cut.add(id); } else if (t.closest('[data-fix]')) cut.clear(); else return; draw(); $(k ? `[data-k="${kind}"]` : c ? `[data-cut="${c.dataset.cut}"]` : '[data-k]', el)?.focus({ preventScroll: true }); };
  el.onclick = e => hit(e.target);
  el.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.cut) { e.preventDefault(); hit(e.target); } };
  draw();
}

/* ---------- mixed practice: one question at a time ---------- */
let pr = null; // { queue, i, st, ok, n, title }
const lvl = l => [...(S.lvl !== 'hard' ? norm(l) : []), ...(S.lvl !== 'normal' ? hids(l) : [])];
const pool = () => shuffle(S.ls.flatMap(lvl).filter(id => S.only === 'all' || (S.only === 'open' ? !S.q[id] : S.q[id] && !S.q[id].ok)));
const startPractice = (queue, title) => { pr = { queue, i: 0, ok: 0, n: 0, title, st: null }; if (location.hash === '#practice') route(); else location.hash = 'practice'; };
function practice() {
  if (!pr) pr = { queue: pool(), i: 0, ok: 0, n: 0, title: '', st: null };
  main.innerHTML = `<p class="eyebrow">Extra</p><h2>Mixed practice</h2><p class="intro">${pr.title || 'One question at a time, from the lectures you choose.'}</p>
  ${pr.title ? '<p><button type="button" class="linkish" id="own">Choose lectures instead</button></p>' : `<fieldset><legend>Lectures</legend><div class="row" style="margin:0">${ORDER.map(l => `<button type="button" class="chip" data-l="${l}" aria-pressed="${S.ls.includes(l)}">${l}. ${NOTES[l].name}</button>`).join('')}</div></fieldset>
  <div class="row">${seg('only', [['all', 'All'], ['open', 'Open'], ['wrong', 'To retry']], S.only, 'Which questions')}${seg('lvl', [['normal', 'Normal'], ['hard', 'Hard'], ['both', 'Both']], S.lvl, 'Level')}</div>`}
  <div class="row">${styleSeg()}</div><div class="quiz" id="quiz"></div>`;
  main.onclick = e => {
    const b = e.target.closest('[data-l],[data-only],[data-lvl],[data-style],#own'); if (!b) return;
    if (b.dataset.style) { S.style = b.dataset.style; save(); practice(); return; }
    if (b.dataset.only) S.only = b.dataset.only; else if (b.dataset.lvl) S.lvl = b.dataset.lvl; else if (b.dataset.l) { const l = +b.dataset.l; S.ls = S.ls.includes(l) ? S.ls.filter(x => x !== l) : ORDER.filter(x => x === l || S.ls.includes(x)); }
    save(); pr = null; practice();
  };
  drawPractice();
}
function drawPractice(focus) {
  const box = $('#quiz'), it = ALL[pr.queue[pr.i]];
  if (!it) {
    box.innerHTML = pr.n ? `<h3>${pr.ok} of ${pr.n} correct</h3><p>That was the last question in this set.</p><button type="button" class="btn" id="again">New set</button>` : `<h3>No questions match</h3><p>${S.ls.length ? S.only === 'wrong' ? 'You have nothing to retry here.' : 'You have answered every question here.' : 'Choose at least one lecture above.'}</p>`;
    if (pr.n) $('#again').onclick = () => { pr = null; practice(); };
    return;
  }
  const st = pr.st ||= fresh(it), judge = S.style === 'judge' && !!it.o;
  box.innerHTML = `<article class="prob">${head(`${pr.i + 1} of ${pr.queue.length}`, st.done ? it.t : '', `<span class="state">${pr.n ? `${pr.ok} of ${pr.n} right` : ''}</span>`)}<p class="small muted" style="margin:0 0 .4rem">Lecture ${it.l}, ${NOTES[it.l].name}</p>${qHTML(it, st, judge, 'mixed')}<div class="row" style="margin:.7rem 0 .2rem">${st.done ? '<button type="button" class="btn" id="next">Next question</button>' : '<button type="button" class="btn" id="check">Check</button><button type="button" class="btn ghost" id="next">Skip</button>'}<a class="btn ghost" href="#l${it.l}">Notes</a><span class="small muted" role="status" data-msg></span></div></article>`;
  if (!st.done) bindQ($('.prob', box), st, () => { $('[data-msg]', box).textContent = ''; });
  $('#next').onclick = () => { pr.i++; pr.st = null; drawPractice(); $('.field, .yn button, input, #again', box)?.focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest' }); };
  if (!st.done) $('#check').onclick = () => { const no = notReady(it, st, judge); if (no) { $('[data-msg]', box).textContent = no; return; } st.done = true; const g = grade(it, st); pr.n++; if (g.ok) pr.ok++; record(it, g); save(); drawPractice(true); };
  if (focus) $('#next').focus({ preventScroll: true });
}

/* ---------- mock final ---------- */
// 80% from lectures 6-11, 20% from 1-5. Six typed answers in 25 (the midterm had 7).
function buildExam(n, hard) {
  const k = n / 25, used = new Set(), out = [], bank = hard ? hids : norm;
  const least = list => shuffle(list).sort((a, b) => (S.q[a]?.n || 0) - (S.q[b]?.n || 0));
  const drill = l => { const ks = Object.keys(DRILLS).filter(x => DRILLS[x].l === l && !!DRILLS[x].x === hard && !used.has(x)); if (!ks.length) return null; const x = pick(ks); used.add(x); return makeDrill(x); };
  const take = (l, typed) => {
    if (typed && (hard || Math.random() < .5)) { const d = drill(l); if (d || hard) return d; }
    const id = least(bank(l)).find(x => !used.has(x) && !!ALL[x].o !== typed); if (id) used.add(id); return id ? { id } : null;
  };
  const share = (ls, total, typedFrom, typedTotal) => {
    const quota = {}; ls.forEach(l => quota[l] = Math.floor(total / ls.length)); shuffle(ls).slice(0, total % ls.length).forEach(l => quota[l]++);
    let left = typedTotal; const bag = [];
    while (left > 0) { if (!bag.length) bag.push(...shuffle(typedFrom)); const l = bag.pop(); if (quota[l] < 1) continue; const it = take(l, true); if (it) { out.push(it); quota[l]--; } left--; }
    ls.forEach(l => { while (quota[l]-- > 0) { const it = take(l, false) || take(l, true); if (it) out.push(it); } });
  };
  if (hard) { share(POST, 20 * k, [6, 6, 8, 9, 9, 10, 10, 11], 4 * k); share([2, 3, 4, 5], 5 * k, [2, 3, 4, 4], 2 * k); }
  else { share(POST, 20 * k, [6, 7, 8, 9, 9, 10], 4 * k); share(PRE, 5 * k, [2, 3, 4], 2 * k); }
  const items = shuffle(out);
  return { items, st: items.map(x => fresh(ALL[x.id] || x)), i: 0, flag: [], sec: 0, hard, lim: n * (hard ? 180 : 120) };
}
const exItem = x => ALL[x.id] || x;
const clock = s => `${s < 0 ? '−' : ''}${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, '0')}`;
const left = X => (X.lim || X.items.length * 120) - X.sec;
let tick = 0, mk = { n: 25, hard: 0 };
function mock() {
  if (S.exam) return examView();
  main.innerHTML = `<p class="eyebrow">80% lectures 6–11 · 20% lectures 1–5</p><h2>Mock final</h2><p class="intro">All lectures mixed, with typed answers in between, as on your midterm. You see the answers only after you finish.</p>
  <section class="mock"><div class="row">${seg('n', [[25, '25 questions'], [50, '50 questions']], mk.n, 'Length')}${seg('hard', [[0, 'Like the midterm'], [1, 'Hard']], mk.hard, 'Level')}</div>
  <div class="row" style="margin:0"><span class="clock">${clock(mk.n * (mk.hard ? 180 : 120))}</span><button type="button" class="btn" id="start">Start the exam</button></div></section>
  <p class="small muted" style="margin-top:.8rem;max-width:40rem">Your midterm had 25 questions. The time limit is only this workbook’s suggestion: the length and time of the real final are not known here. When the clock reaches zero you can keep working.</p>
  <section class="sec"><h3>Your results so far</h3>${history()}${S.last ? '<p style="margin-top:1rem"><button type="button" class="btn ghost" id="last">See your last result</button></p>' : ''}</section>`;
  main.onclick = e => { const b = e.target.closest('[data-n],[data-hard]'); if (!b) return; if (b.dataset.n) mk.n = +b.dataset.n; else mk.hard = +b.dataset.hard; mock(); };
  $('#start').onclick = () => { S.exam = buildExam(mk.n, !!mk.hard); save(); route(); };
  if (S.last) $('#last').onclick = () => { result(); scrollTo(0, 0); };
}
function examView() {
  const X = S.exam, N = X.items.length;
  main.innerHTML = `<h2>Mock final</h2><div class="exambar"><span class="clock"></span><span id="count"></span><button type="button" class="btn" id="finish">Finish</button></div><div class="probs exam">${X.items.map((x, i) => `<article class="prob" id="mock-${i + 1}"></article>`).join('')}</div><p style="margin-top:1.4rem"><button type="button" class="btn" data-finish>Finish</button></p>`;
  const isOn = i => answered(exItem(X.items[i]), X.st[i]), doneN = () => X.items.filter((_, i) => isOn(i)).length;
  const bars = () => {
    $('#count').textContent = `${doneN()} of ${N} answered`;
    railBox('Questions', '', `<div class="pick">${X.items.map((x, i) => `<button type="button" data-j="${i}" class="${isOn(i) ? 'a' : ''} ${X.flag.includes(i) ? 'f' : ''}" aria-label="Question ${i + 1}${isOn(i) ? ', answered' : ''}${X.flag.includes(i) ? ', marked to check' : ''}">${i + 1}</button>`).join('')}</div><p class="total">Orange dot: marked to check.</p>`);
  };
  rail.onclick = e => { const b = e.target.closest('[data-j]'); if (b) { const q = $(`#mock-${+b.dataset.j + 1}`); q.scrollIntoView({ block: 'start' }); $('input', q).focus({ preventScroll: true }); } };
  X.items.forEach((x, i) => {
    const el = $(`#mock-${i + 1}`), it = exItem(x), on = () => X.flag.includes(i);
    el.innerHTML = head(`Question ${i + 1}`, '', `<button type="button" class="done-btn" data-flag aria-pressed="${on()}"><i></i>Mark to check</button>`) + qHTML(it, X.st[i], false, 'mock' + i);
    bindQ(el, X.st[i], () => { save(); bars(); });
    $('[data-flag]', el).onclick = e => { X.flag = on() ? X.flag.filter(j => j !== i) : [...X.flag, i]; e.currentTarget.setAttribute('aria-pressed', on()); save(); bars(); };
  });
  const time = () => { const c = $('.exambar .clock'), t = left(X); c.textContent = clock(t); c.classList.toggle('low', t < 120); };
  main.onclick = e => {
    if (!e.target.closest('#finish,[data-finish]')) return;
    $('.ask')?.remove(); const open = N - doneN();
    $('.exambar').insertAdjacentHTML('beforeend', `<p class="ask"><b>${open ? `${plural(open, 'question')} without an answer. Finish anyway?` : 'Finish and see your result?'}</b><button type="button" class="btn" id="yes">Finish now</button><button type="button" class="btn ghost" id="no">Keep working</button></p>`);
    $('#yes').onclick = finish; $('#no').onclick = () => { $('.ask').remove(); $('#finish').focus(); }; $('#yes').focus({ preventScroll: true });
  };
  bars(); time(); clearInterval(tick);
  tick = setInterval(() => { if (!$('.exambar') || S.exam !== X) return clearInterval(tick); if (document.hidden) return; X.sec++; time(); if (X.sec % 5 === 0) save(); }, 1000);
}
function finish() {
  const X = S.exam, by = {}; let s = 0;
  X.items.forEach((x, i) => { const it = exItem(x), st = X.st[i]; st.done = true; const g = grade(it, st); if (answered(it, st)) record(it, g); by[it.l] = by[it.l] || [0, 0]; by[it.l][1]++; if (g.ok) { s++; by[it.l][0]++; } });
  S.mocks.push({ t: Date.now(), s, n: X.items.length, sec: X.sec, by, hard: X.hard ? 1 : 0 }); S.last = { ...X, by, s }; S.exam = null; clearInterval(tick); save(); result(); scrollTo(0, 0);
}
function result() {
  const X = S.last, n = X.items.length, gs = X.items.map((x, i) => grade(exItem(x), X.st[i]));
  const blank = X.items.filter((x, i) => !answered(exItem(x), X.st[i])).length, lost = gs.filter((g, i) => !g.ok && !g.typed && answered(exItem(X.items[i]), X.st[i])), only = lost.filter(g => g.miss && !g.extra).length;
  const ls = ORDER.filter(l => X.by[l]), worst = ls.filter(l => X.by[l][0] < X.by[l][1]), sub = list => list.filter(l => X.by[l]).reduce((a, l) => [a[0] + X.by[l][0], a[1] + X.by[l][1]], [0, 0]), A = sub(POST), B = sub(PRE); let all = false;
  layout('mock', true);
  main.innerHTML = `<p class="eyebrow">Mock final${X.hard ? ', hard' : ''}</p><h2>Your result</h2><p class="score" style="margin-top:.8rem">${X.s} of ${n}</p>
  <p>${Math.round(X.s / n * 100)}% in ${clock(X.sec)} minutes. Your midterm was 84%.${blank ? ` You left ${plural(blank, 'question')} blank.` : ''}${lost.length ? ` ${only ? `In ${only} of ${plural(lost.length, 'lost tick-box question')}, you chose nothing wrong but left out a correct option.` : 'None of your lost tick-box questions came only from leaving out a correct option.'}` : ''}</p>
  <div class="row">${worst.length ? '<button type="button" class="btn" id="retry">Practice what you missed</button>' : ''}<button type="button" class="btn ghost" id="new">New mock final</button></div>
  <section class="sec"><h3>By lecture</h3><p>Lectures 6–11: ${A[0]} of ${A[1]}. Lectures 1–5: ${B[0]} of ${B[1]}.</p><div class="bars">${ls.map(l => bar(`<a href="#l${l}">${l}. ${NOTES[l].name}</a>`, X.by[l][0], X.by[l][1], `${X.by[l][0]} of ${X.by[l][1]}`, worst.includes(l))).join('')}</div></section>
  <section class="pset"><div class="pset-head"><h3>Review</h3><button type="button" class="linkish" id="toggle"></button></div><div class="probs" id="rev"></div></section>`;
  main.onclick = null;
  const draw = () => { const rows = X.items.map((x, i) => [exItem(x), i]).filter(([, i]) => all || !gs[i].ok); $('#toggle').textContent = all ? 'Show only mistakes' : 'Show all questions'; $('#rev').innerHTML = rows.length ? rows.map(([it, i]) => `<article class="prob">${head(`Question ${i + 1}`, it.t, `<span class="state">Lecture ${it.l}</span>`)}${qHTML(it, { ...X.st[i], done: true }, false, 'rev' + i)}</article>`).join('') : '<p>No mistakes.</p>'; };
  draw(); $('#toggle').onclick = () => { all = !all; draw(); };
  $('#new').onclick = () => { mock(); scrollTo(0, 0); };
  if (worst.length) $('#retry').onclick = () => { const bad = X.items.filter((x, i) => !gs[i].ok).map(x => x.id).filter(id => ALL[id]), more = worst.flatMap(X.hard ? hids : norm).filter(id => !bad.includes(id) && !S.q[id]?.ok); startPractice([...bad, ...shuffle(more).slice(0, 15)], 'From your mock final: what you missed first, then more from the same lectures.'); };
}

/* ---------- midterm ---------- */
function midterm() {
  main.innerHTML = `<p class="eyebrow">Lectures 1–5</p><h2>Your midterm</h2><p class="score" style="margin-top:.8rem">21 of 25</p><p class="intro">All seven typed answers were correct. The four lost points were tick-box questions, two on algorithms and two on software.</p>
  <div class="bars" style="max-width:34rem;margin-bottom:1.4rem">${[['One correct option', 2], ['Two correct options', 7], ['Three correct options', 9]].map(([t, v]) => bar(t, v, 18, `${v} of 18`, v === 9)).join('')}</div>
  <p class="simple">Half of the tick-box questions had <b>three</b> correct options, and so did all four that you lost. So after you find one or two, keep going.</p>
  <div class="row"><button type="button" class="btn" id="four">Retry the four you lost</button><button type="button" class="btn ghost" id="all">Retake all 25</button></div>
  <section class="pset"><div class="pset-head"><h3>The four you lost</h3><p>With the options you ticked.</p></div><div class="probs">${LOST.map(id => `<article class="prob">${head('Question ' + id.slice(2), ALL[id].t)}${qHTML(ALL[id], { order: [0, 1, 2, 3], sel: ALL[id].m, no: [], typed: '', done: true }, false, id)}</article>`).join('')}</div></section>`;
  $('#four').onclick = () => startPractice(LOST.slice(), 'The four midterm questions you lost.');
  $('#all').onclick = () => startPractice(MIDS.slice(), 'Your midterm, all 25 questions.');
}

/* ---------- extra ---------- */
let wset = null;
function written() {
  wset ||= [...shuffle(POST).slice(0, 4), shuffle(PRE)[0]].map(l => shuffle(eids(l)).sort((a, b) => !!S.x[a]?.d - !!S.x[b]?.d)[0]);
  main.innerHTML = `<p class="eyebrow">Extra</p><h2>Written questions</h2><p class="intro">Five questions, four from lectures 6–11 and one from 1–5. Every lecture page also has its own.</p>
  <div class="simple"><p>A plan for an answer when you are asked to explain something:</p><ol><li><b>Say what it is</b> in one sentence.</li><li><b>Say how it works</b> or why it happens, step by step.</li><li><b>Give one example</b>, with numbers if they help.</li><li><b>End with the consequence</b>: a limit, a comparison or your recommendation.</li></ol><p>You judge your own answer here, because a program cannot grade free text reliably. Tick a point only if it is really on the page.</p></div>
  <div class="probs" id="written" style="margin-top:1.4rem"></div><div class="row" style="margin-top:1.2rem"><button type="button" class="btn" id="more">Five other questions</button></div>`;
  cards($('#written'), wset, wCard, id => [`Lecture ${WRITE[id].l}`, `written-${id}`]);
  $('#more').onclick = () => { wset = null; written(); scrollTo(0, 0); };
}
function sheet() { main.innerHTML = `<p class="eyebrow">Extra</p><h2>Last-minute sheet</h2><p class="intro">If a line surprises you, go back to its lecture.</p><div class="sheet">${SHEET.map(([t, ls]) => `<section><h4>${t}</h4><ul>${ls.map(x => `<li>${x}</li>`).join('')}</ul></section>`).join('')}</div>`; }
function drills() {
  main.innerHTML = '<p class="eyebrow">Extra</p><h2>All drills</h2><p class="intro">Calculations with new numbers every time and the full working after each answer.</p><div id="drill"></div>';
  drillBox($('#drill'), [['Lectures 6–11', drillKeys(l => l > 5)], ['Lectures 1–5', drillKeys(l => l < 6)], ['Hard', drillKeys(() => true, true), 'Mixed, all lectures']]);
}
let box = null, boxText = 'SELECT name, grade FROM students\nJOIN enrollments USING (student_id)\nWHERE course_id = 20';
function sqlPage() {
  box ||= UNI();
  const eg = [['Two conditions', "SELECT name, gpa FROM students\nWHERE major = 'IT' AND gpa > 3.2"], ['Three tables', "SELECT name, title, grade FROM students\nJOIN enrollments USING (student_id)\nJOIN courses USING (course_id)\nWHERE grade >= 85"], ['Brackets', "SELECT name FROM students\nWHERE (major = 'CS' OR major = 'IT') AND gpa > 3.4"], ['Insert', "INSERT INTO students (student_id, name, major, gpa)\nVALUES (1209, 'Kamran', 'IT', 3.6)"], ['Same key twice', "INSERT INTO courses (course_id, title, credits)\nVALUES (20, 'Security', 6)"], ['Delete', 'DELETE FROM enrollments WHERE grade < 60']];
  main.innerHTML = `<p class="eyebrow">Extra</p><h2>SQL playground</h2><p class="intro">The SQL of lecture 8, on a small university database. Nothing can break: you can always start again.</p>
  <div class="row">${eg.map(([t], i) => `<button type="button" class="chip" data-eg="${i}">${t}</button>`).join('')}</div>
  <label for="sql" class="small muted">Your statement</label><textarea id="sql" rows="6" autocapitalize="off" autocorrect="off" spellcheck="false">${esc(boxText)}</textarea>
  <div class="row" style="margin-top:.7rem"><button type="button" class="btn" id="run">Run</button><button type="button" class="btn ghost" id="reset">Restore the original rows</button></div><div id="out" role="status"></div>
  <section class="sec"><h3>The tables now</h3><div id="tables"></div></section>`;
  const show = () => { $('#tables').innerHTML = dbTables(box); };
  const run = () => { try { $('#out').innerHTML = sqlOut(runSQL(box, $('#sql').value)); } catch (e) { $('#out').innerHTML = fb('', `<b>${esc(e.message)}</b>`); } show(); };
  $('#run').onclick = run; $('#reset').onclick = () => { box = UNI(); $('#out').innerHTML = ''; show(); };
  $('#sql').oninput = e => { boxText = e.target.value; }; $('#sql').onkeydown = e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); run(); } };
  main.onclick = e => { const b = e.target.closest('[data-eg]'); if (b) { $('#sql').value = boxText = eg[+b.dataset.eg][1]; run(); } };
  show();
}
const tv = { n: '-42', bits: '8', act: '50, 60, 70, 80', pred: '47, 63, 67, 83', mb: '900', mbps: '75', ms: '0', f: '3000', k: '24', w: '4000' };
function tools() {
  const inp = (k, t) => `<label>${t}<input class="field" data-t="${k}" value="${esc(tv[k])}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>`;
  main.innerHTML = `<p class="eyebrow">Extra</p><h2>Calculators</h2><p class="intro">Use them to check your own calculation, not to replace it. In the exam you do this by hand.</p>
  <section class="tool"><h3>Number and bits</h3><p>Type a whole number, or bits with <code>0b</code> in front, for example <code>0b11010110</code>.</p><div class="inputs">${inp('n', 'Number or bits')}${inp('bits', 'Number of bits (2 to 32)')}</div><dl class="out" data-out="num"></dl></section>
  <section class="tool"><h3>Error measures</h3><p>Separate the values with commas.</p><div class="inputs">${inp('act', 'Actual values')}${inp('pred', 'Predicted values')}</div><div data-out="err"></div></section>
  <section class="tool"><h3>Transfer time</h3><p>Megabytes over megabits per second.</p><div class="inputs">${inp('mb', 'Size in MB')}${inp('mbps', 'Throughput in Mbps')}${inp('ms', 'Latency in ms')}</div><dl class="out" data-out="time"></dl></section>
  <section class="tool"><h3>Image size</h3><p>Without compression.</p><div class="inputs">${inp('w', 'Width in pixels')}${inp('f', 'Height in pixels')}${inp('k', 'Bits per pixel')}</div><dl class="out" data-out="img"></dl></section>`;
  const dl = rows => rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join(''), one = k => numOf(tv[k])[0], no = t => `<dt>${t}</dt><dd></dd>`;
  const calcAll = () => {
    const b = one('bits'), raw = plain(tv.n), asBits = /^0B[01]+$/.test(raw), H = 2 ** (b - 1); let x = asBits ? parseInt(raw.slice(2), 2) : one('n');
    const o = k => $(`[data-out="${k}"]`);
    if (!Number.isInteger(b) || b < 2 || b > 32 || !Number.isInteger(x)) o('num').innerHTML = no('Type a whole number and 2 to 32 bits.');
    else if (asBits ? x >= 2 * H : x < -H || x >= 2 * H) o('num').innerHTML = no(`This does not fit into ${b} bits. Unsigned: 0 to ${big(2 * H - 1)}. Two’s complement: ${big(-H)} to ${big(H - 1)}.`);
    else { const u = x < 0 ? x + 2 * H : x, s = u.toString(2).padStart(b, '0'); o('num').innerHTML = dl([['Bits', s.replace(/(?=(?:.{4})+$)/g, ' ').trim()], ['Hexadecimal', u.toString(16).toUpperCase().padStart(Math.ceil(b / 4), '0')], ['Read as unsigned', big(u)], ['Read as two’s complement', big(u >= H ? u - 2 * H : u)], ['Range in two’s complement', `${big(-H)} to ${big(H - 1)}`]]); }
    const list = k => tv[k].split(/[,;\s]+/).filter(Boolean).map(v => numOf(v)[0]), A = list('act'), P = list('pred');
    if (!A.length || A.length !== P.length || [...A, ...P].some(v => v === undefined)) o('err').innerHTML = `<p>Both lists need the same number of values. Now: ${A.length} and ${P.length}.</p>`;
    else { const e = A.map((v, i) => round2(v - P[i])), m = f => sum(e.map(f)) / e.length, r = v => big(Math.round(v * 1e4) / 1e4); o('err').innerHTML = tbl(['Actual', 'Predicted', 'Error', 'Absolute', 'Squared'], e.map((v, i) => [A[i], P[i], v, Math.abs(v), v * v].map(big))) + `<dl class="out">${dl([['Mean error', r(m(v => v))], ['MAE', r(m(Math.abs))], ['MSE', r(m(v => v * v))], ['RMSE', r(Math.sqrt(m(v => v * v)))]])}</dl>`; }
    const mb = one('mb'), v = one('mbps'), ms = one('ms') || 0; o('time').innerHTML = mb >= 0 && v > 0 ? dl([['Megabits', big(mb * 8)], ['Sending', `${big(Math.round(mb * 8 / v * 1e4) / 1e4)} s`], ['With latency', `${big(Math.round((mb * 8 / v + ms / 1000) * 1e4) / 1e4)} s`]]) : no('Type a size and a throughput above 0.');
    const w = one('w'), h = one('f'), k = one('k'), by = w * h * k / 8; o('img').innerHTML = by > 0 ? dl([['Pixels', big(w * h)], ['Bytes', big(by)], ['Megabytes', big(Math.round(by / 1e6 * 1e4) / 1e4)], ['Colors', k <= 48 ? big(2 ** k) : `2^${k}`]]) : no('Type three numbers above 0.');
  };
  main.oninput = e => { if (e.target.dataset.t) { tv[e.target.dataset.t] = e.target.value; calcAll(); } };
  calcAll();
}

/* ---------- pages, contents rail and navigation ---------- */
const PAGE = {}; // key: { part, name, draw, list (ids that count), subs }
const add = (part, key, name, draw, list = [], subs = () => []) => { PAGE[key] = { part, key, name, draw, list, subs }; };
POST.concat(PRE).forEach(l => add(l > 5 ? 'post' : 'pre', `l${l}`, `${l}. ${NOTES[l].name}`, () => lecture(l), [...norm(l), ...eids(l)], () => [...NOTES[l].parts.map(([h], i) => [`l${l}-${i + 1}`, h]), [`l${l}-mix`, 'Easy to mix up'], [`l${l}-practice`, 'Practice'], [`l${l}-final`, 'Mock final style'], [`l${l}-written`, 'Explain it'], ...(drillKeys(x => x === l).length ? [[`l${l}-drills`, 'Drills']] : [])]));
add('pre', 'midterm', 'Your midterm', midterm, MIDS);
[...POST.map(String), 'pre', 'mix'].forEach(k => { const hs = k === 'mix' ? [] : (k === 'pre' ? PRE : [+k]).flatMap(hids); add('challenge', `c${k}`, k === 'pre' ? 'Lectures 1–5' : k === 'mix' ? 'Across lectures' : `${k}. ${NOTES[k].name}`, () => challenge(k), [...cids(k), ...hs], () => hs.length ? [[`c${k}-tasks`, 'Tasks'], [`c${k}-exam`, 'Exam-style questions'], [`c${k}-drills`, 'Hard drills']].filter(([, n]) => n !== 'Hard drills' || drillKeys(x => k === 'pre' ? x < 6 : x === +k, true).length) : []); });
add('home', 'home', 'Home', home); add('mock', 'mock', 'Mock final', mock);
add('extra', 'sheet', 'Last-minute sheet', sheet); add('extra', 'written', 'Written questions', written); add('extra', 'practice', 'Mixed practice', practice); add('extra', 'drills', 'All drills', drills); add('extra', 'sql', 'SQL playground', sqlPage); add('extra', 'tools', 'Calculators', tools);
const PARTS = [['home', 'Home', 'home'], ['post', 'Lectures 6–11', 'l6'], ['pre', 'Lectures 1–5', 'l1'], ['challenge', 'Challenge', 'c6'], ['mock', 'Mock final', 'mock'], ['extra', 'Extra', 'sheet']];
let cur = '';
// The contents rail: always open beside the text, folded above it on small screens.
const wideRail = matchMedia('(min-width: 1060px)');
const railBox = (title, now, html) => { const open = wideRail.matches || !!$('details[open]', rail); rail.innerHTML = `<details ${open ? 'open' : ''}><summary><span>${title}</span><b>${now}</b></summary>${html}</details>`; $('summary', rail).onclick = e => { if (wideRail.matches) e.preventDefault(); }; };
wideRail.onchange = () => { const d = $('details', rail); if (d) d.open = wideRail.matches; };
function layout(part, wide) {
  $('#hero').hidden = part !== 'home'; $('#layout').classList.toggle('wide', wide);
  $('#parts').innerHTML = PARTS.map(([p, n, h]) => `<a href="#${h}" ${p === part ? 'aria-current="page"' : ''}>${n}</a>`).join('');
  const on = $('#parts [aria-current]'), bar = $('#parts'); bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
}
function drawRail() {
  const p = PAGE[cur]; if (!p || p.part === 'home' || p.part === 'mock') return;
  const list = Object.values(PAGE).filter(x => x.part === p.part), all = list.flatMap(x => x.list);
  rail.onclick = null;
  railBox('Contents', p.name, `<ol>${list.map(x => { const n = okCount(x.list); return `<li><a href="#${x.key}" ${x === p ? 'aria-current="page"' : ''}><span>${x.name}</span>${x.list.length ? `<span class="count ${n === x.list.length ? 'full' : ''}">${n}/${x.list.length}</span>` : ''}</a></li>${x === p ? x.subs().map(([h, n]) => `<li class="sub"><a href="#${h}">${n}</a></li>`).join('') : ''}`; }).join('')}</ol>${all.length ? `<p class="total">Right or done: ${okCount(all)} of ${all.length}</p>` : ''}`);
}
function route(first) {
  let h = decodeURIComponent(location.hash.slice(1)); const old = h.match(/^notes-(\d+)$/); if (old) h = `l${old[1]}`;
  const key = PAGE[h] ? h : h.split('-')[0], p = PAGE[key] || PAGE.home, jump = h !== p.key && h.startsWith(p.key + '-');
  if (jump && cur === p.key && $('#' + h)) return go(h);
  cur = p.key; clearInterval(tick); main.onclick = main.oninput = null; rail.onclick = null; rail.innerHTML = '';
  layout(p.part, p.part === 'home' || (p.part === 'mock' && !S.exam));
  p.draw(); if (!(p.part === 'mock')) drawRail();
  if (p.part !== 'home' && p.part !== 'mock') { const same = Object.values(PAGE).filter(x => x.part === p.part), i = same.indexOf(p), a = same[i - 1], b = same[i + 1]; main.insertAdjacentHTML('beforeend', `<nav class="pager" aria-label="Previous and next page">${a ? `<a href="#${a.key}">← ${a.name}</a>` : '<span></span>'}${b ? `<a href="#${b.key}">${b.name} →</a>` : ''}</nav>`); }
  if (jump && $('#' + h)) { go(h, 'instant'); if (first === true) { const y = scrollY; document.fonts?.ready.then(() => { if (Math.abs(scrollY - y) < 3) go(h, 'instant'); }); } } else if (first !== true) { const top = () => scrollTo({ top: 0, behavior: 'instant' }); top(); requestAnimationFrame(top); main.focus({ preventScroll: true }); }
}
function go(id, behavior = 'auto') { const el = document.getElementById(id); el.scrollIntoView({ block: 'start', behavior }); el.tabIndex = -1; el.focus({ preventScroll: true }); }
addEventListener('hashchange', () => route());
// Clicking the link of the section you are already on should still scroll there.
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); route(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('#quiz .field')) { e.preventDefault(); $('#check')?.click(); } });
route(true);
}
