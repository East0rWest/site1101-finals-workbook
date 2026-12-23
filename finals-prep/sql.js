// A small SQL engine for the part of SQL used in lecture 8:
// SELECT … FROM … JOIN … USING (…) WHERE …, INSERT INTO … VALUES …, DELETE FROM … WHERE …
const UNI = () => ({
  students: { cols: ['student_id', 'name', 'major', 'gpa'], pk: 'student_id', rows: [[1201, 'Aysel', 'IT', 3.5], [1202, 'Murad', 'CS', 3.9], [1203, 'Leyla', 'CS', 2.8], [1204, 'Tural', 'BA', 3.1], [1205, 'Nigar', 'IT', 3.9], [1206, 'Elvin', 'BA', 2.4], [1207, 'Sabina', 'CS', 3.3], [1208, 'Orkhan', 'IT', 3.0]] },
  courses: { cols: ['course_id', 'title', 'credits'], pk: 'course_id', rows: [[10, 'Networks', 6], [20, 'Databases', 6], [30, 'Ethics', 3], [40, 'Statistics', 4]] },
  enrollments: { cols: ['student_id', 'course_id', 'grade'], rows: [[1201, 10, 88], [1201, 20, 91], [1202, 20, 95], [1202, 40, 78], [1203, 10, 64], [1204, 30, 82], [1205, 10, 73], [1205, 20, 85], [1205, 30, 90], [1207, 40, 55], [1207, 20, 70]] }
});
function runSQL(db, text) {
  const fail = m => { throw new Error(m); };
  const tok = []; const re = /\s+|'((?:[^']|'')*)'|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(<>|!=|<=|>=|[=<>(),;*.\-])|(.)/gy; let m;
  text = text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  while ((m = re.exec(text))) {
    if (m[1] !== undefined) tok.push({ k: 'str', v: m[1].replace(/''/g, "'") });
    else if (m[2]) tok.push({ k: 'num', v: +m[2] });
    else if (m[3]) tok.push({ k: 'word', v: m[3], u: m[3].toUpperCase() });
    else if (m[4]) tok.push({ k: 'op', v: m[4] });
    else if (m[5]) fail(m[5] === '"' ? 'Put text in single quotes, for example \'IT\'.' : m[5] === "'" ? 'A text is missing its closing quote.' : `The character ${m[5]} is not part of SQL.`);
  }
  let i = 0;
  const cur = () => tok[i] || { k: 'end', v: 'the end' }, isW = w => cur().u === w, isO = o => cur().k === 'op' && cur().v === o;
  const word = w => isW(w) ? (i++, true) : false, op = o => isO(o) ? (i++, true) : false;
  const need = (ok, what) => ok || fail(`Expected ${what}, but found ${cur().k === 'str' ? `'${cur().v}'` : cur().v}.`);
  const KEY = /^(SELECT|FROM|WHERE|JOIN|USING|ON|AND|OR|NOT|INSERT|INTO|VALUES|DELETE|INNER)$/;
  const name = what => { const t = cur(); need(t.k === 'word' && !KEY.test(t.u), what); i++; return t.v; };
  const table = () => { const n = name('a table name').toLowerCase(); return db[n] ? n : fail(`There is no table called ${n}. Tables: ${Object.keys(db).join(', ')}.`); };
  const column = () => { let a = name('a column name').toLowerCase(), t = null; if (op('.')) { t = a; a = name('a column name').toLowerCase(); } return { t, n: a }; };
  const find = (cols, c) => { const hits = cols.map((x, j) => x.n === c.n && (!c.t || x.t.includes(c.t)) ? j : -1).filter(j => j >= 0); if (!hits.length) fail(`There is no column ${c.t ? c.t + '.' : ''}${c.n} in the tables you use.`); if (hits.length > 1) fail(`${c.n} exists in two tables. Write table.${c.n}, or join with USING.`); return hits[0]; };
  const operand = cols => { const t = cur(); if (t.k === 'str' || t.k === 'num') { i++; return () => t.v; } if (op('-')) { const n = cur(); need(n.k === 'num', 'a number'); i++; return () => -n.v; } const j = find(cols, column()); return r => r[j]; };
  const compare = cols => {
    if (op('(')) { const e = either(cols); need(op(')'), 'a closing bracket )'); return e; }
    const a = operand(cols), o = cur().v; need(cur().k === 'op' && /^(=|<>|!=|<|>|<=|>=)$/.test(o), 'a comparison such as = or >'); i++;
    const b = operand(cols);
    return r => { const x = a(r), y = b(r); if (typeof x !== typeof y) return o === '<>' || o === '!='; return o === '=' ? x === y : o === '<' ? x < y : o === '>' ? x > y : o === '<=' ? x <= y : o === '>=' ? x >= y : x !== y; };
  };
  const not = cols => { if (word('NOT')) { const e = not(cols); return r => !e(r); } return compare(cols); };
  const both = cols => { let e = not(cols); while (word('AND')) { const a = e, b = not(cols); e = r => a(r) && b(r); } return e; };
  const either = cols => { let e = both(cols); while (word('OR')) { const a = e, b = both(cols); e = r => a(r) || b(r); } return e; };
  const end = () => { op(';'); if (i < tok.length) fail(/^(ORDER|GROUP|LIMIT|HAVING|LEFT|RIGHT|LIKE|IN|BETWEEN)$/.test(cur().u) ? `${cur().u} is not part of this course. Try it without.` : `I did not expect ${cur().v} here.`); };
  if (!tok.length) fail('Write a query first.');
  if (word('SELECT')) {
    const distinct = word('DISTINCT'), want = []; let all = false;
    if (op('*')) all = true; else do want.push(column()); while (op(','));
    need(word('FROM'), 'FROM (or a comma between two columns)');
    const t = table(); let cols = db[t].cols.map(n => ({ t: [t], n })), rows = db[t].rows.map(r => r.slice());
    while (isW('JOIN') || isW('INNER')) {
      word('INNER'); need(word('JOIN'), 'JOIN'); const u = table(), uc = db[u].cols.map(n => ({ t: [u], n })), ur = db[u].rows;
      if (word('USING')) {
        need(op('('), 'an opening bracket ( after USING'); const c = name('a column name').toLowerCase(); need(op(')'), 'a closing bracket )');
        const a = find(cols, { n: c }), b = find(uc, { n: c });
        rows = rows.flatMap(r => ur.filter(q => q[b] === r[a]).map(q => [r[a], ...r.filter((_, j) => j !== a), ...q.filter((_, j) => j !== b)]));
        cols = [{ t: [...cols[a].t, u], n: c }, ...cols.filter((_, j) => j !== a), ...uc.filter((_, j) => j !== b)];
      } else if (word('ON')) { cols = [...cols, ...uc]; const e = either(cols); rows = rows.flatMap(r => ur.map(q => [...r, ...q])).filter(e); }
      else need(false, 'USING (column) after the joined table');
    }
    if (word('WHERE')) { const e = either(cols); rows = rows.filter(e); }
    end();
    const idx = all ? cols.map((_, j) => j) : want.map(c => find(cols, c));
    let out = rows.map(r => idx.map(j => r[j]));
    if (distinct) { const seen = new Set(); out = out.filter(r => { const k = JSON.stringify(r); return seen.has(k) ? false : seen.add(k); }); }
    return { cols: idx.map(j => cols[j].n), rows: out };
  }
  if (word('INSERT')) {
    need(word('INTO'), 'INTO'); const t = db[table()]; let cs = t.cols;
    if (op('(')) { cs = []; do { const c = name('a column name').toLowerCase(); if (!t.cols.includes(c)) fail(`There is no column ${c}.`); cs.push(c); } while (op(',')); need(op(')'), 'a closing bracket )'); }
    need(word('VALUES'), 'VALUES'); need(op('('), 'an opening bracket ('); const vs = [];
    do { const neg = op('-'), v = cur(); need(v.k === 'num' || v.k === 'str', 'a value'); i++; vs.push(neg ? -v.v : v.v); } while (op(','));
    need(op(')'), 'a closing bracket )'); end();
    if (vs.length !== cs.length) fail(`${cs.length} columns, but ${vs.length} values.`);
    const row = t.cols.map(c => cs.includes(c) ? vs[cs.indexOf(c)] : null), k = t.cols.indexOf(t.pk);
    if (t.pk && row[k] === null) fail(`The primary key ${t.pk} is missing.`);
    if (t.pk && t.rows.some(r => r[k] === row[k])) fail(`Rejected: a row with ${t.pk} = ${row[k]} already exists. A primary key must be unique.`);
    t.rows.push(row); return { note: '1 row added.' };
  }
  if (word('DELETE')) {
    need(word('FROM'), 'FROM'); const n = table(), t = db[n], cols = t.cols.map(c => ({ t: [n], n: c })), before = t.rows.length;
    const e = word('WHERE') ? either(cols) : () => true; end();
    t.rows = t.rows.filter(r => !e(r)); return { note: `${before - t.rows.length} row${before - t.rows.length === 1 ? '' : 's'} deleted.` };
  }
  fail('Start with SELECT, INSERT INTO or DELETE FROM.');
}
// Other rows for the same tables, so that a query cannot be right by luck.
function otherUni(seed) {
  let s = seed; const r = n => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor(s / 65536) % n; };
  const db = UNI(), ids = [11, 22, 33, 44].map(x => x + seed % 7);
  db.students.rows.forEach(x => { x[2] = ['IT', 'CS', 'BA'][r(3)]; x[3] = [2.9, 3.4, 3.5, 3.5, 3.6, 4][r(6)]; });
  db.courses.rows = ['Databases', 'Ethics', 'Networks', 'Statistics'].map((t, j) => [ids[j], t, [3, 4, 6, 6][r(4)]]);
  db.enrollments.rows = db.students.rows.flatMap(x => ids.filter(() => r(3)).map(c => [x[0], c, [55, 74, 75, 76, 80, 81, 95][r(7)]]));
  return db;
}
function sameResult(a, b) {
  const norm = q => { const o = q.cols.map((c, j) => [c, j]).sort((x, y) => x[0] < y[0] ? -1 : 1); return JSON.stringify([o.map(x => x[0]), q.rows.map(r => JSON.stringify(o.map(x => r[x[1]]))).sort()]); };
  return norm(a) === norm(b);
}
// Compares a query with the model query: { ok, msg, out }
function checkSQL(query, model) {
  let out; try { out = runSQL(UNI(), query); } catch (e) { return { ok: false, msg: e.message }; }
  if (!out.cols) return { ok: false, msg: 'This task needs a SELECT query.' };
  const want = runSQL(UNI(), model);
  if (out.cols.slice().sort().join() !== want.cols.slice().sort().join()) return { ok: false, msg: `Your columns: ${out.cols.join(', ')}. Read again which columns are asked for.`, out };
  if (!sameResult(out, want)) return { ok: false, msg: `Your query returns ${out.rows.length} row${out.rows.length === 1 ? '' : 's'}, and they are not the right ones yet.`, out };
  for (let s = 1; s <= 12; s++) { const db = otherUni(s * 97); if (!sameResult(runSQL(db, query), runSQL(db, model))) return { ok: false, msg: 'The rows are right for these tables, but the query fails when the data changes. Is a condition missing, or did you type a value that you should have looked up?', out }; }
  return { ok: true, msg: 'Right, and it also works when the data changes.', out };
}
