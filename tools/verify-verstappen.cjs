'use strict';
// Run after integrating candidate branches. Both generations used the same hero ID.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {execFileSync} = require('node:child_process');
const cwd = resolve(__dirname, '..');
const read = file => readFileSync(resolve(cwd, file));
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
  {cwd, encoding:'utf8'}).split('\0').filter(Boolean);
const retired = [
  /^heroes\/verstappen-debut\.js$/,
  /^racing-art\/verstappen\//,
  /^fx\/(verstappen-(board|car|smoke|wing)|skills\/verstappen|skill-(effects|stages)86\/verstappen)\.webp$/,
  /^tools\/(hamilton-wave11-linked|racing-(linked|teams|training))\.cjs$/,
  /^tools\/verstappen-(aim-modes|basic-scale|dash-trail|debut|direct|double-jump|f-landing|final-linked|movement|natural-record|race-pace|run-continuity|sparring|strategy|ultimate-hold|wave12)\b.*\.c?js$/,
];
assert.deepEqual(files.filter(file => retired.some(re => re.test(file))), [], 'Retired Verstappen files');
const html = read('index.html').toString();
assert.equal((html.match(/src=["']heroes\/verstappen\.js["']/g) || []).length, 1);
assert.doesNotMatch(html, /verstappen-direct|verstappen-debut|prewarmMaxBasics|racing-art\/verstappen/);
assert.doesNotMatch(read('heroes/racing-original.js').toString(), /verstappen/i);
const kit = read('heroes/verstappen.js').toString();
for (const token of ['Tyre Heat','HK.mvLaunch','HK.mvBrake','HK.mvPit','HK.mvOvertake','HULT.verstappen']) {
  assert.ok(kit.includes(token), 'Missing active kit entry: ' + token);
}
for (const file of files.filter(f => /^heroes\/.*\.js$/.test(f) && f !== 'heroes/verstappen.js')) {
  assert.doesNotMatch(read(file).toString(), /\b(?:id\s*:\s*|kit\(\s*|hkHero\(\s*)['"]verstappen['"]|HULT\.verstappen\s*=/, file);
}
// Pin the reviewed portrait, icon and seven frames from 4ea6c3b7. Old art shares these paths.
const hash = createHash('sha256');
for (const file of ['art/verstappen.webp','fx/debut-verstappen.webp',
  ...['','_k0','_k1','_k2','_k3','_w','_h'].map(s => 'spr/verstappen'+s+'.webp')]) {
  hash.update(read(file));
}
assert.equal(hash.digest('hex'), '693e6c87bb8da823c3ad4bb38483b11e77b2a5d3325b5a2f664c8648acf18c8a',
  'Verstappen art changed. Check the nine images and their anchors before accepting a new set.');
console.log('PASS single Verstappen registration, Claude kit, approved artwork and retired file checks');
