const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const start = source.indexOf('function parseCsv(');
const end = source.indexOf('\nlet convertedText=', start);
if (start < 0 || end < 0) throw new Error('converter implementation not found');
const { parseCsv, toCsv } = new Function(source.slice(start, end) + '\nreturn {parseCsv,toCsv};')();
const assert = require('assert');
const input = 'name,note\r\nAda,"quoted, comma"\r\nGrace,"said ""hello"""';
const records = parseCsv(input);
assert.deepStrictEqual(records, [
  { name: 'Ada', note: 'quoted, comma' },
  { name: 'Grace', note: 'said "hello"' },
]);
assert.deepStrictEqual(parseCsv(toCsv(records)), records);
assert.throws(() => parseCsv('a,a\n1,2'), /unique/);
assert.throws(() => parseCsv('a\n"unfinished'), /unclosed/);
assert.throws(() => toCsv([{ item: { nested: true } }]), /flat object/);
console.log('file converter: CSV quoting, JSON round-trip shape, invalid headers and malformed input passed');
