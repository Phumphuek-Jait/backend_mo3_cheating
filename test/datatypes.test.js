import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { Prisma } from '../src/generated/prisma/client.ts';
import { jsonReplacer, bytesToBase64 } from '../src/utils/json-response.js';
import { queryInteger, queryBoolean, bodyInteger, bodyBoolean, decimal10_2, isoDateTime, isoDateOnly, base64Bytes } from '../src/schemas/datatype-examples.js';

test('query and body types reject invalid and unsafe inputs', () => {
  assert.equal(queryInteger.parse('42'), 42);
  for (const x of ['', ' 1 ', '1.2', '9007199254740992']) assert.equal(queryInteger.safeParse(x).success, false);
  assert.equal(queryBoolean.parse('false'), false);
  assert.equal(queryBoolean.safeParse('0').success, false);
  assert.equal(bodyBoolean.safeParse('false').success, false);
  assert.equal(bodyInteger.safeParse('42').success, false);
});
test('decimal and date conversion preserve expected formats', () => {
  assert.equal(decimal10_2.parse('99999999.99'), '99999999.99');
  for (const x of ['100000000', '1.234', '-1', 1.23]) assert.equal(decimal10_2.safeParse(x).success, false);
  assert.equal(isoDateOnly.parse('2026-12-06').toISOString(), '2026-12-06T00:00:00.000Z');
  assert.equal(isoDateTime.parse('2026-12-06T07:00:00+07:00').toISOString(), '2026-12-06T00:00:00.000Z');
  assert.equal(isoDateOnly.safeParse('2026-02-30').success, false);
  assert.equal(isoDateTime.safeParse('2026-12-06T07:00:00').success, false);
});
test('bytes use canonical base64 and round-trip', () => {
  const bytes = base64Bytes.parse('AAH/');
  assert.equal(bytesToBase64(bytes), 'AAH/');
  for (const invalid of ['!', 'Zg', 'Zh==']) assert.equal(base64Bytes.safeParse(invalid).success, false);
});
test('Express JSON converts BigInt, Date and Prisma Decimal as documented', async () => {
  const app = express();
  app.set('json replacer', jsonReplacer);
  app.get('/', (_req, res) => res.json({ id: 9223372036854775807n, amount: new Prisma.Decimal('99999999.99'), date: new Date('2026-12-06T00:00:00Z'), bytes: bytesToBase64(Uint8Array.from([0, 1, 255])) }));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/`);
    assert.deepEqual(await response.json(), {id:'9223372036854775807', amount:'99999999.99', date:'2026-12-06T00:00:00.000Z', bytes:'AAH/'});
  } finally { await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve())); }
});
