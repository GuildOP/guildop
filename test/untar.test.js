// The archive of the module store, unpacked without the tar command.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { untarFolder } from '../server/untar.js';

const entry = (path, body = '', type = '0') => {
  const data = Buffer.from(body), head = Buffer.alloc(512);
  head.write(path, 0); head.write(`${data.length.toString(8).padStart(11, '0')}\0`, 124); head.write(type, 156);
  return Buffer.concat([head, data, Buffer.alloc((512 - (data.length % 512)) % 512)]);
};
const pack = (...entries) => gzipSync(Buffer.concat([...entries, Buffer.alloc(1024)]));
const dir = () => mkdtempSync(join(tmpdir(), 'guildop-untar-'));

test('only the files of the folder are written, long paths included', () => {
  const dest = dir(), long = `${'a'.repeat(90)}/${'b'.repeat(90)}.js`, big = 'é'.repeat(700);
  const count = untarFolder(pack(
    entry('pax_global_header', '52 comment=0000000000000000000000000000000000000000\n', 'g'),
    entry('m/tickets/', '', '5'), entry('m/tickets/index.js', big), entry('m/tickets-extra/index.js', 'no'),
    entry('x', `200 path=m/tickets/${long}\n`, 'x'), entry('m/tickets/cut', 'long'), entry('m/tickets/link', '', '2'), entry('m/tickets/empty', ''),
  ), 'm/tickets', dest);
  assert.equal(count, 3);
  assert.deepEqual(readdirSync(dest).sort(), ['a'.repeat(90), 'empty', 'index.js']);
  assert.equal(readFileSync(join(dest, 'index.js'), 'utf8'), big);
  assert.equal(readFileSync(join(dest, long), 'utf8'), 'long');
});

test('a path that leaves the folder and a cut archive are refused', () => {
  assert.throws(() => untarFolder(pack(entry('m/a/../../out.js', 'x')), 'm/a', dir()), /unsafe path/);
  assert.throws(() => untarFolder(gzipSync(entry('m/a/x.js', 'x'.repeat(600)).subarray(0, 700)), 'm/a', dir()), /damaged archive/);
});
