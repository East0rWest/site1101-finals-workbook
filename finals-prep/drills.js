// Calculation drills: every generator returns a fresh typed question { l, t, q, a, h, e }.
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = list => list[R(0, list.length - 1)];
const sum = list => list.reduce((s, x) => s + x, 0);
const shuffle = list => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = n => n.toLocaleString('en-US');
const sgn = n => String(n).replace('-', '−');
const par = n => n < 0 ? `(${sgn(n)})` : String(n);
const round2 = n => Math.round(n * 100) / 100;
const grid = (head, rows) => `<table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${sgn(c)}</td>`).join('')}</tr>`).join('')}</table>`;
const NAMES = ['Aysel', 'Murad', 'Leyla', 'Tural', 'Nigar', 'Elvin', 'Sabina', 'Orkhan'];
const errorSet = () => { const n = pick([3, 4]); for (;;) { const e = Array.from({ length: n }, () => R(-7, 7)); if (e.some(x => x > 0) && e.some(x => x < 0)) return e; } };
const errTable = errs => { const act = errs.map(() => R(30, 90)); return grid(['Actual', 'Predicted'], act.map((y, i) => [y, y - errs[i]])); };

const DRILLS = {
download: { l: 6, n: 'Download time', f() {
  const v = pick([10, 20, 25, 40, 50, 80, 100, 200]); let s; do s = R(4, 60); while (v * s % 8);
  const mb = v * s / 8;
  return { q: `A file is <b>${fmt(mb)} MB</b>. The connection delivers <b>${v} Mbps</b>. How many seconds does the download take? (1 byte = 8 bits, no other delays)`, a: s, h: 'Enter an integer', e: `${fmt(mb)} × 8 = ${fmt(mb * 8)} megabits. ${fmt(mb * 8)} ÷ ${v} = ${s} s.` };
} },
throughput: { l: 6, n: 'Throughput', f() {
  const v = pick([8, 16, 24, 32, 40, 48, 64, 72]), s = R(5, 40), mb = v * s / 8, bw = pick([100, 200, 300]);
  return { q: `A <b>${mb} MB</b> file arrives in <b>${s} seconds</b> over a link with ${bw} Mbps bandwidth. What was the throughput in Mbps?`, a: v, h: 'Enter an integer', e: `${mb} × 8 = ${mb * 8} megabits. ${mb * 8} ÷ ${s} = ${v} Mbps. The bandwidth is only the upper limit.` };
} },
octet: { l: 7, n: 'IPv4 number to binary', f() {
  const n = R(17, 254), ps = [128, 64, 32, 16, 8, 4, 2, 1].filter(p => n & p);
  return { q: `One number in an IPv4 address is <b>${n}</b>. Write it as an 8-bit binary number.`, a: n.toString(2).padStart(8, '0'), h: 'Enter exactly 8 binary digits', e: `${n} = ${ps.join(' + ')}, which gives ${n.toString(2).padStart(8, '0')}.` };
} },
where: { l: 8, n: 'Rows returned by WHERE', f() {
  const rows = shuffle(NAMES).slice(0, 6).map(n => [n, pick(['IT', 'CS', 'BA']), R(20, 40) / 10]);
  const lim = rows[R(0, 5)][2], op = pick(['>', '>=', '<', '<=']), m = pick(['IT', 'CS', 'BA']), kind = R(0, 2);
  const num = r => op === '>' ? r[2] > lim : op === '>=' ? r[2] >= lim : op === '<' ? r[2] < lim : r[2] <= lim;
  const test = r => kind === 0 ? num(r) : kind === 1 ? num(r) && r[1] === m : num(r) || r[1] === m;
  const hit = rows.filter(test), o = op.replace('<', '&lt;').replace('>', '&gt;');
  return { q: grid(['name', 'major', 'gpa'], rows.map(r => [r[0], r[1], r[2].toFixed(1)])) + `<pre>SELECT name FROM students\nWHERE gpa ${o} ${lim.toFixed(1)}${kind ? (kind === 1 ? ' AND' : ' OR') + ` major = '${m}'` : ''}</pre>How many rows are returned?`, a: hit.length, h: 'Enter an integer', e: `${hit.length ? 'Matching rows: ' + hit.map(r => r[0]).join(', ') + '.' : 'No row matches.'} ${op.length > 1 ? `“${o}” includes ${lim.toFixed(1)} itself.` : `“${o}” excludes ${lim.toFixed(1)} itself.`}` };
} },
join: { l: 8, n: 'Rows returned by JOIN', f() {
  const cs = shuffle(NAMES).slice(0, 4), k = R(4, 7), os = Array.from({ length: k }, (_, i) => [101 + i, R(1, 4)]), who = R(1, 4), all = R(0, 1);
  const mine = os.filter(o => o[1] === who).length;
  return { q: `<p><b>customers</b> (customer_id, name): ${cs.map((c, i) => `(${i + 1}, ${c})`).join(', ')}<br><b>orders</b> (order_id, customer_id): ${os.map(o => `(${o[0]}, ${o[1]})`).join(', ')}</p><pre>SELECT * FROM customers\nJOIN orders USING (customer_id)${all ? '' : `\nWHERE name = '${cs[who - 1]}'`}</pre>How many rows are returned?`, a: all ? k : mine, h: 'Enter an integer', e: all ? `Every order matches exactly one customer, so there is one row per order: ${k}. Customers without orders do not appear.` : `${cs[who - 1]} has customer_id ${who}, which appears in ${mine} order${mine === 1 ? '' : 's'}.` };
} },
halving: { l: 8, n: 'Halving a sorted index', f() {
  const k = R(5, 16);
  return { q: `A sorted index has <b>${fmt(2 ** k)}</b> entries. Each comparison discards half of the remaining entries. After how many halvings is exactly one entry left?`, a: k, h: 'Enter an integer', e: `${fmt(2 ** k)} = 2 to the power ${k}, so ${k} halvings are needed.` };
} },
regression: { l: 9, n: 'Linear regression', f() {
  const w = R(3, 13) / 2, b = R(-10, 30), x = R(2, 20), y = w * x + b;
  return { q: `A trained model is <b>ŷ = ${w}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}</b>. What does it predict for <b>x = ${x}</b>?`, a: y, h: 'Enter a number', e: `${w} × ${x} = ${w * x}. Then ${w * x} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${sgn(y)}.` };
} },
mae: { l: 9, n: 'MAE', f() {
  let e; do e = errorSet(); while (sum(e.map(Math.abs)) % e.length);
  const s = sum(e.map(Math.abs));
  return { q: errTable(e) + 'What is the mean absolute error (MAE)?', a: s / e.length, h: 'Enter a number', e: `Errors (actual − predicted): ${e.map(sgn).join(', ')}. Absolute values: ${e.map(Math.abs).join(' + ')} = ${s}. ${s} ÷ ${e.length} = ${s / e.length}.` };
} },
mse: { l: 9, n: 'MSE', f() {
  let e; do e = errorSet(); while (sum(e.map(x => x * x)) % e.length);
  const s = sum(e.map(x => x * x));
  return { q: errTable(e) + 'What is the mean squared error (MSE)?', a: s / e.length, h: 'Enter a number', e: `Errors: ${e.map(sgn).join(', ')}. Squares: ${e.map(x => x * x).join(' + ')} = ${s}. ${s} ÷ ${e.length} = ${s / e.length}.` };
} },
rmse: { l: 9, n: 'RMSE', f() {
  const e = shuffle(pick([[1, 7], [2, 14], [6, 0, 0, 0], [2, 4, 4, 0], [1, 1, 5, 3], [2, 2, 10, 6], [1, 5, 7, 5], [4, 8, 8, 0], [3, 3, 3]]).map(x => x * pick([1, -1])));
  const s = sum(e.map(x => x * x)), m = s / e.length;
  return { q: errTable(e) + 'What is the root mean squared error (RMSE)?', a: Math.sqrt(m), h: 'Enter a number', e: `Errors: ${e.map(sgn).join(', ')}. Squares: ${e.map(x => x * x).join(' + ')} = ${s}. Mean: ${m}. Square root: ${Math.sqrt(m)}.` };
} },
neuron: { l: 9, n: 'One neuron', f() {
  const n = pick([2, 3]), x = Array.from({ length: n }, () => R(1, 6)), w = x.map(() => pick([-3, -2, -1, 1, 2, 3, 4])), b = R(-4, 5), z = sum(x.map((v, i) => v * w[i])) + b;
  return { q: `A neuron has inputs <b>(${x.join(', ')})</b>, weights <b>(${w.map(sgn).join(', ')})</b> and bias <b>${sgn(b)}</b>. What is z, the value before the activation function?`, a: z, h: 'Enter an integer, with a minus sign if needed', e: `${x.map((v, i) => `${par(w[i])}·${v}`).join(' + ')} + ${par(b)} = ${sgn(z)}.` };
} },
matrix: { l: 9, n: 'Matrix × vector', f() {
  const n = pick([2, 3]), W = Array.from({ length: n }, () => Array.from({ length: n }, () => R(0, 5))), x = Array.from({ length: n }, () => R(1, 6)), i = R(0, n - 1), ys = W.map(r => sum(r.map((v, j) => v * x[j])));
  return { q: `<div class="mat"><span>W =</span>${grid(W[0].map(() => ''), W)}<span>X =</span>${grid([''], x.map(v => [v]))}</div>What is the <b>${['first', 'second', 'third'][i]}</b> value of W × X?`, a: ys[i], h: 'Enter an integer', e: `Row ${i + 1}: ${W[i].map((v, j) => `${v}·${x[j]}`).join(' + ')} = ${ys[i]}. The full result is (${ys.join(', ')}).` };
} },
minimax: { l: 9, n: 'Minimax', f() {
  const ms = ['A', 'B', 'C'].map(n => ({ n, v: Array.from({ length: pick([2, 3]) }, () => R(-5, 12)) })); ms.forEach(m => m.lo = Math.min(...m.v)); const best = Math.max(...ms.map(m => m.lo));
  return { q: `You move first, then your opponent. The numbers are your final scores.<br>${ms.map(m => `Move ${m.n} can lead to <b>${m.v.map(sgn).join(', ')}</b>.`).join('<br>')}<br>What score does minimax guarantee you?`, a: best, h: 'Enter an integer, with a minus sign if needed', e: `The opponent picks the minimum: ${ms.map(m => `${m.n} gives ${sgn(m.lo)}`).join(', ')}. You pick the maximum of these: ${sgn(best)}.` };
} },
payback: { l: 10, n: 'Payback time', f() {
  const y = R(2, 6), net = R(2, 9) * 5000, c = R(1, 5) * 2000;
  return { q: `A system costs <b>${fmt(net * y)} AZN</b> to build. It saves <b>${fmt(net + c)} AZN</b> per year and costs <b>${fmt(c)} AZN</b> per year to maintain. After how many years do the net savings equal the building cost?`, a: y, h: 'Enter an integer', e: `Net saving per year: ${fmt(net + c)} − ${fmt(c)} = ${fmt(net)}. ${fmt(net * y)} ÷ ${fmt(net)} = ${y}.` };
} },
brute: { l: 11, n: 'Brute-force time', f() {
  const d = R(3, 6), v = pick([10, 20, 50, 100].filter(x => 10 ** d / x >= 10));
  return { q: `A PIN has <b>${d} digits</b> (each 0–9). A program tries <b>${v} PINs per second</b>. How many seconds does it need to try all of them?`, a: 10 ** d / v, h: 'Enter an integer', e: `There are 10 to the power ${d} = ${fmt(10 ** d)} PINs. ${fmt(10 ** d)} ÷ ${v} = ${fmt(10 ** d / v)} s.` };
} },
twos: { l: 2, n: 'Write two’s complement', f() {
  const n = R(4, 8), x = R(2, 2 ** (n - 1)), u = 2 ** n - x;
  return { q: `Convert <b>−${x}</b> to <b>${n}-bit two’s complement</b>.`, a: u.toString(2), h: `Enter exactly ${n} binary digits`, e: `2 to the power ${n} is ${2 ** n}. ${2 ** n} − ${x} = ${u}, which is ${u.toString(2)} in binary.` };
} },
untwos: { l: 2, n: 'Read two’s complement', f() {
  const n = R(4, 7), u = R(2 ** (n - 1), 2 ** n - 1);
  return { q: `The ${n}-bit two’s complement number is <b>${u.toString(2)}</b>. What is its decimal value?`, a: u - 2 ** n, h: 'Enter an integer, with a minus sign if needed', e: `Unsigned it is ${u}. The first bit is 1, so subtract ${2 ** n}: ${u} − ${2 ** n} = ${sgn(u - 2 ** n)}.` };
} },
addhex: { l: 2, n: 'Binary + decimal → hex', f() {
  const a = R(17, 120), b = R(10, 120), s = a + b, H = s.toString(16).toUpperCase().padStart(2, '0');
  return { q: `Add <b>${a.toString(2).padStart(8, '0')}</b> (binary) and <b>${b}</b> (decimal). Treat both as unsigned. Give the sum in hexadecimal.`, a: H, h: 'Enter exactly 2 hexadecimal digits', e: `The inputs are ${a} and ${b}. Their sum is ${s} = ${Math.floor(s / 16)} × 16 + ${s % 16}, which is ${H}.` };
} },
image: { l: 2, n: 'Image size', f() {
  const [r, g, b] = pick([[5, 6, 5], [8, 8, 8], [4, 4, 4], [2, 3, 3]]), bpp = r + g + b, h = R(2, 12) * 10, w = R(5, 40) * 10, by = w * h * bpp / 8;
  return { q: `An image is <b>${h} pixels high</b>. Its pixel values use <b>${fmt(by)} bytes</b>. Each pixel uses ${r} bits for red, ${g} for green and ${b} for blue. How many pixels wide is it?`, a: w, h: 'Enter an integer', e: `${fmt(by)} × 8 ÷ ${bpp} = ${fmt(w * h)} pixels. ${fmt(w * h)} ÷ ${h} = ${w}.` };
} },
codes: { l: 2, n: 'Bits for codes', f() {
  const k = R(5, 300), n = Math.ceil(Math.log2(k));
  return { q: `A device needs <b>${k}</b> different codes, all of the same length. What is the minimum number of bits per code?`, a: n, h: 'Enter an integer', e: `${n - 1} bits give only ${2 ** (n - 1)} codes. ${n} bits give ${2 ** n}, which is enough for ${k}.` };
} },
logic: { l: 2, n: 'Truth tables', f() {
  const [s, fn] = pick([['(A OR B) AND NOT C', (a, b, c) => (a || b) && !c], ['(A AND B) OR C', (a, b, c) => (a && b) || c], ['A XOR (B AND C)', (a, b, c) => a !== (b && c)], ['NOT A AND (B OR C)', (a, b, c) => !a && (b || c)], ['(A XOR B) OR C', (a, b, c) => (a !== b) || c], ['A AND (B XOR C)', (a, b, c) => a && (b !== c)], ['NOT (A OR B) OR C', (a, b, c) => !(a || b) || c]]);
  const hit = []; for (let i = 0; i < 8; i++) if (fn(!!(i & 4), !!(i & 2), !!(i & 1))) hit.push(i.toString(2).padStart(3, '0'));
  return { q: `A circuit computes <b>${s}</b>. For how many of the 8 possible input combinations is the output 1?`, a: hit.length, h: 'Enter an integer', e: `The output is 1 for ABC = ${hit.join(', ')}.` };
} },
clock: { l: 3, n: 'Clock cycles', f() {
  const m = R(2, 12), s = R(2, 12);
  return { q: `A task requires <b>${fmt(m * s * 1e6)}</b> clock cycles. A processor runs at <b>${m} MHz</b>. Assuming no waiting, how many seconds does it take?`, a: s, h: 'Enter an integer', e: `${m} MHz = ${fmt(m * 1e6)} cycles per second. ${fmt(m * s * 1e6)} ÷ ${fmt(m * 1e6)} = ${s}.` };
} },
recursion: { l: 4, n: 'Trace recursion', f() {
  const b = R(1, 5), m = pick([1, 2, 3]), k = R(-3, 4) || 2, n = m === 1 ? 4 : 3, add = R(0, 1), v = [b];
  for (let i = 1; i <= n; i++) v.push(m * v[i - 1] + (add ? i : k));
  const tail = add ? ' + n' : ` ${k < 0 ? '-' : '+'} ${Math.abs(k)}`;
  return { q: `What value does the pseudocode display?<pre>FUNCTION F(n)\n  IF n = 0 → RETURN ${b}\n  RETURN ${m > 1 ? m + ' × ' : ''}F(n - 1)${tail}\nDISPLAY F(${n})</pre>`, a: v[n], h: 'Enter an integer, with a minus sign if needed', e: `The returned values are ${v.map(sgn).join(' → ')}.` };
} },
loop: { l: 4, n: 'Trace a loop', f() {
  const st = R(1, 9), n = R(4, 5), lim = R(8, 14), up = R(2, 5), dn = R(1, 4), v = [st];
  for (let i = 0; i < n; i++) v.push(v[i] < lim ? v[i] + up : v[i] - dn);
  return { q: `The loop runs for i = 1 to ${n}, inclusive. What value does the pseudocode display?<pre>value = ${st}\nFOR i = 1 TO ${n}\n  IF value &lt; ${lim}\n    value = value + ${up}\n  ELSE\n    value = value - ${dn}\nDISPLAY value</pre>`, a: v[n], h: 'Enter an integer', e: `After each iteration: ${v.slice(1).join(' → ')}.` };
} },
dijkstra: { l: 4, n: 'Shortest path', f() {
  const P = { A: [30, 80], B: [125, 24], C: [125, 136], D: [245, 24], E: [245, 136] };
  const E = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'D'], ['C', 'E'], ['D', 'E']].map(([a, b]) => ({ a, b, w: R(1, 9) }));
  const best = { A: { d: 0, p: 'A' } }, done = {};
  for (;;) { const u = Object.keys(best).filter(k => !done[k]).sort((x, y) => best[x].d - best[y].d)[0]; if (!u) break; done[u] = 1; for (const e of E) for (const [x, y] of [[e.a, e.b], [e.b, e.a]]) if (x === u && (!best[y] || best[u].d + e.w < best[y].d)) best[y] = { d: best[u].d + e.w, p: best[u].p + '–' + y }; }
  const w = (a, b) => E.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a)).w, path = best.E.p.split('–');
  const at = (e, t) => [P[e.a][0] + (P[e.b][0] - P[e.a][0]) * t, P[e.a][1] + (P[e.b][1] - P[e.a][1]) * t];
  const svg = `<svg class="graph" viewBox="0 0 275 160" role="img" aria-label="Graph with edges ${E.map(e => `${e.a}–${e.b} ${e.w}`).join(', ')}">${E.map(e => { const [x, y] = at(e, .5); return `<line x1="${P[e.a][0]}" y1="${P[e.a][1]}" x2="${P[e.b][0]}" y2="${P[e.b][1]}"/><rect x="${x - 10}" y="${y - 10}" width="20" height="20"/><text x="${x}" y="${y + 5}">${e.w}</text>`; }).join('')}${Object.entries(P).map(([k, [x, y]]) => `<circle cx="${x}" cy="${y}" r="15"/><text class="node" x="${x}" y="${y + 5}">${k}</text>`).join('')}</svg>`;
  return { q: `${svg}What is the shortest distance from <b>A</b> to <b>E</b>?`, a: best.E.d, h: 'Enter an integer', e: `One shortest path is ${best.E.p}: ${path.slice(1).map((n, i) => w(path[i], n)).join(' + ')} = ${best.E.d}.` };
} }
};
const makeDrill = k => { const d = DRILLS[k], g = d.f(); return { ...g, a: typeof g.a === 'number' ? String(round2(g.a)) : g.a, l: d.l, t: d.n, id: 'drill-' + k }; };
