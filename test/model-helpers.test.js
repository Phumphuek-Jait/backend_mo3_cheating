import test from 'node:test';
import assert from 'node:assert/strict';
import { requireRecord, findMissingValues, requireValues, findPage } from '../src/services/model-helpers.js';

test('ตรวจ record ด้วย field ที่ไม่ unique', async () => {
  const model = { findFirst: async ({where}) => where.category === 'phone' ? {category:'phone'} : null };
  assert.equal((await requireRecord(model, {category:'phone'})).category, 'phone');
  await assert.rejects(requireRecord(model, {category:'missing'}), {statusCode:404});
});
test('ตรวจหลายค่าจาก field ที่กำหนด โดยข้ามค่าซ้ำ', async () => {
  let calls = 0;
  const model = { findMany: async (q) => { calls++; assert.deepEqual(q.where.code.in, [11, 12]); return [{code:11}, {code:11}]; } };
  assert.deepEqual(await findMissingValues(model, 'code', [11,12,11]), [12]);
  await assert.rejects(requireValues(model, 'code', [11,12]), {statusCode:404});
  assert.deepEqual(await findMissingValues(model, 'code', []), []);
  assert.equal(calls, 2);
});
test('แบ่งหน้าโดยส่ง filter เดียวกันให้ count และรายการ', async () => {
  const where = { active: true };
  const model = {
    findMany: async q => { assert.equal(q.where, where); assert.equal(q.skip, 10); assert.equal(q.take, 10); return [{id:11}]; },
    count: async q => { assert.equal(q.where, where); return 21; },
  };
  const result = await findPage(model, {where, orderBy:{id:'asc'}, page:2, limit:10});
  assert.equal(result.pagination.totalPages, 3);
  await assert.rejects(findPage(model, {page:0,limit:10,orderBy:{id:'asc'}}), {statusCode:400});
  await assert.rejects(findPage(model, {page:1,limit:10,select:{id:true},include:{x:true},orderBy:{id:'asc'}}));
});
