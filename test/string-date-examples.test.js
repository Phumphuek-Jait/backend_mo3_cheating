import test from 'node:test';
import assert from 'node:assert/strict';
import { nameExample, emailExample, codeExample, urlExample, optionalTextExample, nullableTextExample, dateOnlyExample, dateTimeExample, dateRangeExample } from '../src/schemas/string-date-examples.js';
test('string boundaries, formats and modifiers', () => {
  assert.equal(nameExample.parse('  Ann  '), 'Ann');
  for (const v of ['', ' ', 'a', 'x'.repeat(101)]) assert.equal(nameExample.safeParse(v).success, false);
  assert.equal(emailExample.safeParse('abc@example.com').success, true);
  assert.equal(emailExample.safeParse('abc').success, false);
  assert.equal(codeExample.safeParse('ABC').success, true);
  for (const v of ['abc','ABCD','A12']) assert.equal(codeExample.safeParse(v).success, false);
  assert.equal(urlExample.safeParse('https://example.com').success, true);
  for (const v of ['not-url','ftp://example.com']) assert.equal(urlExample.safeParse(v).success, false);
  assert.equal(optionalTextExample.safeParse(undefined).success, true);
  assert.equal(optionalTextExample.safeParse(null).success, false);
  assert.equal(nullableTextExample.safeParse(null).success, true);
  assert.equal(nullableTextExample.safeParse(undefined).success, false);
});
test('dates reject invalid dates and reversed or equal range', () => {
  assert.equal(dateOnlyExample.parse('2026-12-07').toISOString(), '2026-12-07T00:00:00.000Z');
  assert.equal(dateOnlyExample.safeParse('2026-02-30').success, false);
  assert.equal(dateTimeExample.parse('2026-12-07T07:00:00+07:00').toISOString(), '2026-12-07T00:00:00.000Z');
  assert.equal(dateTimeExample.safeParse('2026-12-07T07:00:00').success, false);
  assert.equal(dateRangeExample.safeParse({start:'2026-12-07', end:'2026-12-08'}).success, true);
  for (const end of ['2026-12-07','2026-12-06','2026-02-30']) assert.equal(dateRangeExample.safeParse({start:'2026-12-07',end}).success, false);
});
