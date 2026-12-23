// Endless hard drills. Every generator returns a fresh typed question, like the ones in drills.js.
Object.assign(DRILLS, {
deepmax: { l: 9, x: 1, n: 'Minimax, three moves', f() {
  const leaf = () => R(-6, 12), T = [0, 1].map(() => [0, 1].map(() => [leaf(), leaf()]));
  const rs = T.map(m => m.map(r => Math.max(...r))), ms = rs.map(r => Math.min(...r)), v = Math.max(...ms);
  return { q: `<p>You move, then the opponent, then you again. The numbers are your scores.</p>${treeSvg(T)}<p>Which score does minimax guarantee?</p>`, a: v, h: 'Enter an integer, with a minus sign if needed', e: `Your last choice (max): A1 = ${sgn(rs[0][0])}, A2 = ${sgn(rs[0][1])}, B1 = ${sgn(rs[1][0])}, B2 = ${sgn(rs[1][1])}. The opponent (min): A = ${sgn(ms[0])}, B = ${sgn(ms[1])}. Your first choice (max): ${sgn(v)}.` };
} },
twolayer: { l: 9, x: 1, n: 'Network with two layers', f() {
  const x = [R(1, 5), R(1, 5)], W = [0, 1].map(() => [R(-3, 3) || 1, R(-3, 3) || 2]), b = [R(-4, 4), R(-4, 4)], v = [R(-3, 3) || 2, R(-3, 3) || 1], c = R(-5, 5);
  const z = W.map((w, i) => w[0] * x[0] + w[1] * x[1] + b[i]), h = z.map(k => Math.max(0, k)), y = v[0] * h[0] + v[1] * h[1] + c;
  return { q: `<p>Inputs: x₁ = <b>${x[0]}</b>, x₂ = <b>${x[1]}</b>. The hidden neurons have the weights (${W[0].map(sgn).join(', ')}) with bias ${sgn(b[0])} and (${W[1].map(sgn).join(', ')}) with bias ${sgn(b[1])}. Activation: f(z) = z if z is positive, otherwise 0. The output neuron has the weights (${v.map(sgn).join(', ')}), bias ${sgn(c)} and no activation.</p>What is the output?`, a: y, h: 'Enter an integer, with a minus sign if needed', e: `z₁ = ${sgn(z[0])} and z₂ = ${sgn(z[1])}. After activation: ${h[0]} and ${h[1]}. Output: ${par(v[0])}·${h[0]} + ${par(v[1])}·${h[1]} + ${par(c)} = ${sgn(y)}.` };
} },
hiderr: { l: 9, x: 1, n: 'Missing error from the MSE', f() {
  let k, e, s; do { k = [R(-5, 5), R(-5, 5), R(-5, 5)]; e = R(2, 9); s = sum(k.map(v => v * v)) + e * e; } while (s % 4);
  const act = R(40, 90), known = sum(k.map(v => v * v));
  return { q: `<p>Four predictions have an MSE of <b>${s / 4}</b>. Three of the errors (actual − predicted) are <b>${k.map(sgn).join(', ')}</b>. The fourth actual value is <b>${act}</b>, and the prediction was too low.</p>What was the fourth prediction?`, a: act - e, h: 'Enter an integer', e: `Sum of the squares: ${s / 4} × 4 = ${s}. Known: ${known}. Missing: ${s} − ${known} = ${e * e}, so the error is +${e}. Prediction: ${act} − ${e} = ${act - e}.` };
} },
chain: { l: 6, x: 1, n: 'Bottleneck and latency', f() {
  const v = pick([20, 40, 50, 80]), others = shuffle([v, v * R(2, 4), v * R(5, 9)]), s = R(4, 30), mb = v * s / 8 % 1 ? v * 8 / 8 : v * s / 8, t = mb * 8 / v, lat = R(2, 9) * 100;
  return { q: `<p>A <b>${fmt(mb)} MB</b> file passes three links in a row that deliver <b>${others.join(', ')} Mbps</b>. The total latency is <b>${lat} ms</b>.</p>How many seconds pass until the last bit has arrived? (time = latency + size ÷ throughput)`, a: t + lat / 1000, h: 'Enter a number', e: `The slowest link sets the speed: ${v} Mbps. ${fmt(mb)} × 8 ÷ ${v} = ${t} s. Plus ${lat} ms: ${round2(t + lat / 1000)} s.` };
} },
pairs: { l: 6, x: 1, n: 'Pairs after a failure', f() {
  const n = R(7, 14), k = R(3, n - 2), a = k - 1, b = n - k, P = m => m * (m - 1) / 2;
  return { q: `<p>${n} devices form a line: 1–2–…–${n}. Device <b>${k}</b> fails.</p>How many <b>pairs</b> of the remaining devices can still communicate?`, a: P(a) + P(b), h: 'Enter an integer', e: `Left of the gap: ${a} devices, ${P(a)} pairs. Right of it: ${b} devices, ${P(b)} pairs. Together ${P(a) + P(b)}. (Pairs of m devices: m(m − 1) ÷ 2.)` };
} },
mnjoin: { l: 8, x: 1, n: 'Join with repeated values', f() {
  const g = ['red', 'blue', 'green'], A = Array.from({ length: R(4, 5) }, (_, i) => [i + 1, pick(g)]), B = Array.from({ length: R(4, 5) }, (_, i) => [i + 21, pick(g)]);
  const c = g.map(k => [A.filter(r => r[1] === k).length, B.filter(r => r[1] === k).length]), n = sum(c.map(r => r[0] * r[1]));
  return { q: `<p><b>shirts</b> (shirt_id, color): ${A.map(r => `(${r[0]}, ${r[1]})`).join(', ')}<br><b>hats</b> (hat_id, color): ${B.map(r => `(${r[0]}, ${r[1]})`).join(', ')}</p><pre>SELECT * FROM shirts JOIN hats USING (color)</pre>How many rows are returned?`, a: n, h: 'Enter an integer', e: `The join combines <b>every</b> shirt with every hat of the same color. ${g.map((k, i) => `${k}: ${c[i][0]} × ${c[i][1]}`).join(', ')}. Together ${n}.` };
} },
discount: { l: 10, x: 1, n: 'Payback after an overrun', f() {
  const net = R(2, 8) * 5000, run = R(1, 6) * 1000, y = R(2, 5), p = pick([20, 25, 50]), c = net * y;
  return { q: `<p>A system was planned to cost <b>${fmt(c)} AZN</b>. Development became <b>${p}%</b> more expensive. The system saves <b>${fmt(net + run)} AZN</b> per year and costs <b>${fmt(run)} AZN</b> per year to operate.</p>After how many years has it paid for itself?`, a: y * (1 + p / 100), h: 'Enter a number', e: `Real cost: ${fmt(c * (1 + p / 100))}. Net saving per year: ${fmt(net)}. ${fmt(c * (1 + p / 100))} ÷ ${fmt(net)} = ${round2(y * (1 + p / 100))}.` };
} },
schedule: { l: 10, x: 1, n: 'Shortest project time', f() {
  const d = Array.from({ length: 6 }, () => R(1, 9)), [a, b, c, e, f, g] = d, B = a + b, C = a + c, D = Math.max(B, C) + e, E = C + f, F = Math.max(D, E) + g;
  return { q: tbl(['Task', 'Days', 'After'], [['A', a, '–'], ['B', b, 'A'], ['C', c, 'A'], ['D', e, 'B and C'], ['E', f, 'C'], ['F', g, 'D and E']]) + '<p>Tasks can run at the same time.</p>What is the shortest possible duration in days?', a: F, h: 'Enter an integer', e: `Earliest finish: A ${a}, B ${B}, C ${C}, D ${Math.max(B, C)} + ${e} = ${D}, E ${C} + ${f} = ${E}, F ${Math.max(D, E)} + ${g} = ${F}.` };
} },
keyspace: { l: 11, x: 1, n: 'Longer passwords', f() {
  const [k, name] = pick([[10, 'digits (0–9)'], [26, 'lowercase letters'], [16, 'hexadecimal digits']]), n = R(4, 8), m = R(1, 3);
  return { q: `<p>Passwords consist of <b>${name}</b>. Their length grows from <b>${n}</b> to <b>${n + m}</b> characters.</p>By what factor does the time for a complete brute-force attack grow?`, a: k ** m, h: 'Enter an integer', e: `Each extra character multiplies the possibilities by ${k}. ${m} extra: ${k} to the power ${m} = ${fmt(k ** m)}. The old length does not matter.` };
} },
overflow: { l: 2, x: 1, n: 'Overflow in two’s complement', f() {
  const n = R(5, 8), H = 2 ** (n - 1), s = pick([1, -1]); let a, b; do { a = s * R(H / 2, H - 1); b = s * R(2, H - 1); } while (a + b >= -H && a + b < H);
  const t = a + b, w = t > 0 ? t - 2 * H : t + 2 * H;
  return { q: `<p>A processor calculates <b>${sgn(a)} + ${par(b)}</b> with <b>${n}-bit</b> two’s complement and drops every extra carry.</p>Which value does it show?`, a: w, h: 'Enter an integer, with a minus sign if needed', e: `The correct sum is ${sgn(t)}, but the range is ${sgn(-H)} to ${H - 1}. The result is off by 2 to the power ${n} = ${2 * H}: ${sgn(t)} ${t > 0 ? '−' : '+'} ${2 * H} = ${sgn(w)}.` };
} },
tworec: { l: 4, x: 1, n: 'Two recursive calls', f() {
  const a = R(0, 3), b = R(1, 4), p = R(1, 2), q = pick([1, 2, -1]), v = [a, b]; for (let i = 2; i <= 5; i++) v.push(p * v[i - 1] + q * v[i - 2]);
  const m = (k, c) => `${Math.abs(k) > 1 ? Math.abs(k) + ' × ' : ''}${c}`;
  return { q: `<pre>FUNCTION F(n)\n  IF n = 0 → RETURN ${a}\n  IF n = 1 → RETURN ${b}\n  RETURN ${m(p, 'F(n - 1)')} ${q < 0 ? '-' : '+'} ${m(q, 'F(n - 2)')}\nDISPLAY F(5)</pre>Which value is displayed?`, a: v[5], h: 'Enter an integer, with a minus sign if needed', e: `F(0) to F(5): ${v.map(sgn).join(', ')}.` };
} },
nested: { l: 4, x: 1, n: 'Nested loops', f() {
  const n = R(4, 7), k = pick([2, 3]); let c = 0; const per = []; for (let i = 1; i <= n; i++) { let t = 0; for (let j = 1; j <= i; j++) if ((i + j) % k === 0) t++; per.push(t); c += t; }
  return { q: `<pre>count = 0\nFOR i = 1 TO ${n}\n  FOR j = 1 TO i\n    IF (i + j) MOD ${k} = 0\n      count = count + 1\nDISPLAY count</pre>Both loops include their last value. Which value is displayed?`, a: c, h: 'Enter an integer', e: `Hits for i = 1 to ${n}: ${per.join(', ')}. Together ${c}.` };
} },
cachehit: { l: 3, x: 1, n: 'Average access time', f() {
  const h = pick([80, 90, 95, 98]), c = R(1, 5), r = R(5, 12) * 10, t = (h * c + (100 - h) * r) / 100;
  return { q: `<p><b>${h}%</b> of all accesses find their value in the cache and take <b>${c} ns</b>. All others take <b>${r} ns</b> in total.</p>What is the average access time in ns?`, a: t, h: 'Enter a number', e: `100 accesses: ${h} × ${c} + ${100 - h} × ${r} = ${h * c + (100 - h) * r} ns. Divided by 100: ${round2(t)}.` };
} }
});
