// Standalone, read-only verification of a downloaded release. No third-party modules.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel));
const names = new Set();
for (const line of read('SHA256SUMS.txt').toString().trim().split(/\r?\n/)) {
  const [,hash,name] = /^([0-9a-f]{64})  (.+)$/.exec(line);
  assert(!names.has(name) && !name.includes('..') && !path.isAbsolute(name));
  names.add(name);
  assert.equal(crypto.createHash('sha256').update(read(name)).digest('hex'), hash, name);
}
console.log('SHA-256 OK:', names.size, 'files');
require('../reference/game.js');
require('./replay.js');
const results = Replay.run();
for (const r of results) {
  assert.equal(r.pass, true, r.id);
  assert(names.has(r.screenshot));
  console.log(r.id, 'PASS', JSON.stringify(r.actual));
}
for (const engine of ['chrome','msedge']) {
  const data = JSON.parse(read('evidence/'+engine+'-tests.json'));
  assert.deepEqual(JSON.parse(JSON.stringify(results)), data.results);
  console.log(engine, 'recorded results match:', results.length);
}
