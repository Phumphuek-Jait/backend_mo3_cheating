import test from 'node:test';
import assert from 'node:assert/strict';
import { requireExampleRecord, requireExampleRelatedRecord, requireExampleUniqueValue } from '../src/services/example-model-existence-checks.js';

const db = {
  products: { findUnique: async ({ where }) => {
    if (where.id === 1n || where.sku === 'EXISTING') return { id: 1n };
    return null;
  } },
  brands: { findUnique: async ({ where }) => where.id === 2n ? { id: 2n } : null },
};

test('ตรวจ product และ brand ที่มีและไม่มี', async () => {
  assert.equal((await requireExampleRecord(db.products, 1n)).id, 1n);
  assert.equal((await requireExampleRelatedRecord(db.brands, 2n)).id, 2n);
  await assert.rejects(requireExampleRecord(db.products, 3n), { statusCode: 404, code: 'NOT_FOUND' });
  await assert.rejects(requireExampleRelatedRecord(db.brands, 3n), { statusCode: 404, code: 'BRAND_NOT_FOUND' });
});

test('SKU ใหม่ใช้ได้ ซ้ำตอน create ไม่ได้ และ update ใช้ SKU เดิมของตัวเองได้', async () => {
  await requireExampleUniqueValue(db.products, 'NEW');
  await assert.rejects(requireExampleUniqueValue(db.products, 'EXISTING'), { statusCode: 409, code: 'SKU_CONFLICT' });
  await requireExampleUniqueValue(db.products, 'EXISTING', 1n);
  await assert.rejects(requireExampleUniqueValue(db.products, 'EXISTING', 2n), { statusCode: 409, code: 'SKU_CONFLICT' });
});
