import test from 'node:test';
import assert from 'node:assert/strict';
import { categoriesBodySchema } from '../src/schemas/example-model-bulk-check-schema.js';
import { findMissingExampleValues, requireExampleValues } from '../src/services/example-model-existence-checks.js';

test('ตรวจหลายค่า non-unique และรายการซ้ำ โดย query ครั้งเดียว', async () => {
  let calls = 0;
  const db = { products: { findMany: async (query) => {
    calls++;
    assert.deepEqual(query.where.category.in, ['phone', 'tablet', 'laptop']);
    return [{category:'phone'}, {category:'phone'}, {category:'tablet'}];
  } } };
  assert.deepEqual(await findMissingExampleValues(db.products, ['phone','tablet','phone','laptop']), ['laptop']);
  assert.equal(calls, 1);
  await assert.rejects(requireExampleValues(db.products, ['phone','tablet','laptop']), { statusCode: 404, code: 'CATEGORIES_NOT_FOUND' });
});
test('ค่าครบ, ค่าว่าง และ case-sensitive', async () => {
  let calls = 0;
  const db = { products: { findMany: async () => { calls++; return [{category:'PHONE'}]; } } };
  assert.deepEqual(await findMissingExampleValues(db.products, []), []);
  assert.equal(calls, 0);
  assert.deepEqual(await findMissingExampleValues(db.products, ['PHONE']), []);
  assert.deepEqual(await findMissingExampleValues(db.products, ['phone']), ['phone']);
});
test('schema ตรวจ array และตัดช่องว่าง', () => {
  assert.deepEqual(categoriesBodySchema.parse({categories:[' phone ']}), {categories:['phone']});
  for (const input of [{categories:[]}, {categories:['  ']}, {categories:[1]}, {categories:['x'], extra:1}]) {
    assert.equal(categoriesBodySchema.safeParse(input).success, false);
  }
});
