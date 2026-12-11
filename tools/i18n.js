// Chinese translation tool. The dictionary lives in i18n/zhmap.json ([[english, chinese], ...]) and is baked into
// index.html as the single line that starts with `const I18N = {`.
//
//   node tools/i18n.js                 rebuild the I18N line from zhmap.json, then list English strings with no translation
//   node tools/i18n.js add.tsv         first merge add.tsv (one "english<TAB>chinese" per line) into zhmap.json
//
// Template strings use {0}, {1}... for the ${...} parts, exactly as the "missing" list prints them.
// The missing list is a hint, not a gate: it also shows internal strings (ids, CSS, protocol) that never need translating.
const fs = require('fs'), path = require('path'), esprima = require('esprima');
const ROOT = path.join(__dirname, '..'), HTML = path.join(ROOT, 'index.html'), MAP = path.join(ROOT, 'i18n', 'zhmap.json');

const zh = new Map(JSON.parse(fs.readFileSync(MAP, 'utf8')));
const input=process.argv.slice(2).find(arg=>arg!=='--bake-only');
if(input){
  let n = 0;
  for(const line of fs.readFileSync(input, 'utf8').split(/\r?\n/)){
    const t = line.indexOf('\t'); if(t <= 0) continue;
    zh.set(line.slice(0, t), line.slice(t + 1)); n++;
  }
  fs.writeFileSync(MAP, JSON.stringify([...zh]));
  console.log('merged', n, 'lines; dictionary now', zh.size);
}

// 1. rebuild the I18N line
let s = fs.readFileSync(HTML, 'utf8');
const exact = {}, tpl = [];
for(const [en, cn] of zh){
  if(/^Bahnschrift/.test(en)) continue;
  if(/\{\d+\}/.test(en)){
    const lit = en.replace(/\{\d+\}/g, ''), letters = (lit.match(/[A-Za-z]/g) || []).length;
    if(letters >= 3) tpl.push([en, cn]); else if(!/^[^A-Za-z]*$/.test(lit)) exact[en] = cn;
  } else exact[en] = cn;
}
const lines = s.split('\n'), i = lines.findIndex(l => l.startsWith('const I18N = {'));
if(i < 0) throw new Error('no `const I18N = {` line in index.html');
lines[i] = 'const I18N = ' + JSON.stringify({s:exact, t:tpl}).replace(/<\/script/gi, '<\\/script') + ';';
s = lines.join('\n'); fs.writeFileSync(HTML, s);
console.log('I18N rebuilt: exact', Object.keys(exact).length, 'templates', tpl.length);

if(process.argv.includes('--bake-only'))process.exit(0);

// 2. list user-facing English strings that have no translation
const js = s.match(/<script>([\s\S]*)<\/script>/)[1];
const looksText = v => {
  if(!/[A-Za-z]{2,}/.test(v) || /[一-鿿]/.test(v)) return false;
  if(/^(rgba?|hsla?)\(|^#[0-9a-f]{3,8}$|\bpx\b|^\d+ \d|^[a-z][a-zA-Z0-9_]*$|^[a-z_]+:[a-z_]+$|^Key[A-Z]|^Digit|^Numpad|^Arrow|\.webp|\.png|https?:|wss?:|^data:|^ssm_|^[a-z-]+\/[a-z]/.test(v)) return false;
  if(/^(source-over|lighter|screen|multiply|destination-|middle|alphabetic|round|butt|square|left|right|center|anonymous|async|image\/)/.test(v)) return false;
  return /[A-Z]/.test(v) || / /.test(v);
};
const found = new Set(); let parts = null;
for(const t of esprima.tokenize(js)){
  if(t.type === 'String'){ let v; try { v = eval(t.value); } catch(e){ continue; } v = v.trim(); if(looksText(v)) found.add(v); }
  else if(t.type === 'Template'){
    const v = t.value, start = v.startsWith('`'), end = v.endsWith('`');
    const body = v.slice(1, end ? -1 : -2);
    if(start) parts = []; if(parts) parts.push(body);
    if(end && parts){ const p = parts; parts = null; let out = ''; p.forEach((x, k) => { out += x; if(k < p.length - 1) out += '{' + k + '}'; });
      out = out.trim(); if(looksText(p.join(' '))) found.add(out); }
  }
}
const missing = [...found].filter(v => !zh.has(v) && !(v.startsWith('The ') && zh.has(v.slice(4))));
console.log('strings', found.size, 'untranslated', missing.length);
for(const m of missing) console.log('  ' + JSON.stringify(m));
