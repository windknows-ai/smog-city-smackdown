'use strict';

// Inventory split-root assets without changing the private runtime or its CDN warm hooks.
// Usage: node tools/check-new23-cdn-inventory.cjs PRIVATE_SOURCE NEW_OUTPUT_DIR
const c = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const [source, output] = process.argv.slice(2);
assert(source && output, 'expected a private checkout and a fresh artifact path');
const builder = path.join(__dirname, 'build-optional-fx-artifact.cjs');
const {release} = JSON.parse(c.execFileSync(process.execPath, [builder, source, output], {
  env: {...process.env, SMOG_CDN_DEFER_FX:'0'}, encoding:'utf8',
}));
const active = path.join(output, '_static', release);
const expected = {'football-art':22,'racing-art':26,'homelander-art':13,'zhuge-art':14};
const inventory = (dir) => fs.readdirSync(dir, {recursive:true, withFileTypes:true});
let bytes = 0;
for(const [root, count] of Object.entries(expected)){
  const fixture = path.join(source, root);
  const emitted = path.join(active, root);
  const sourceNames = inventory(fixture).filter(e => e.isFile()).map(e => path.relative(fixture, path.join(e.parentPath, e.name))).sort();
  const builtNames = inventory(emitted).filter(e => e.isFile()).map(e => path.relative(emitted, path.join(e.parentPath, e.name))).sort();
  assert.equal(sourceNames.length, count, root + ' source inventory changed');
  assert.deepEqual(builtNames, sourceNames, root + ' emission differs from fixture');
  for(const f of sourceNames){
    const body = fs.readFileSync(path.join(fixture, f));
    assert(body.equals(fs.readFileSync(path.join(emitted, f))), root+'/'+f+' bytes changed');
    bytes += body.length;
  }
}
assert.equal(inventory(path.join(source, 'art-review')).filter(e => e.isFile()).length, 3,
  'negative control missing: must use the intact private Thor review fixture');
assert(!inventory(output).some(e => e.name === 'art-review'), 'review media leaked into artifact');
assert(!fs.readFileSync(path.join(output, 'vercel.json'),'utf8').includes('art-review'), 'review media received cache rules');
console.log(JSON.stringify({release, inventory:expected, bytes, draftFiles:0, releaseMode:false}));
