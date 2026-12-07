import test from 'node:test';
import assert from 'node:assert/strict';
import { idSchema, booleanQuery } from '../src/schemas/common-schema.js';
import { listRecordsQuerySchema, createRecordSchema, updateRecordSchema } from '../src/schemas/sample-zod-schema.js';
test('IDs preserve BIGINT and reject invalid and unsafe values', () => {
  assert.equal(idSchema.parse('9223372036854775807'), 9223372036854775807n);
  for (const v of ['0', '-1', '9223372036854775808', 9007199254740992]) assert.equal(idSchema.safeParse(v).success, false);
});
test('pagination, price zero, sort and invalid ranges', () => {
  const q = listRecordsQuerySchema.parse({ page:'2', limit:'10', minPrice:'0', maxPrice:'10.00', sortBy:'price', sortOrder:'desc' });
  assert.equal(q.page, 2); assert.equal(q.limit, 10); assert.equal(q.minPrice, '0');
  for (const v of [{page:'0'}, {limit:'101'}, {page:'1.5'}, {page:''}, {minPrice:'9',maxPrice:'2'}, {sortBy:'password'}]) assert.equal(listRecordsQuerySchema.safeParse(v).success, false);
});
test('validate creates, unknown keys, partial update and nullable dates', () => {
  const input = {sku:'A', name:'  Phone  ', brandId:'1', category:'phone', price:'99.99', ramGb:8, storageGb:128, color:'black'};
  assert.equal(createRecordSchema.parse(input).name, 'Phone');
  assert.equal(createRecordSchema.safeParse({...input, extra:true}).success, false);
  assert.equal(createRecordSchema.safeParse({...input, price:'99.999'}).success, false);
  assert.equal(updateRecordSchema.safeParse({}).success, false);
  assert.equal(updateRecordSchema.parse({releaseDate:null}).releaseDate, null);
});
test('boolean query parses false correctly', () => {
  assert.equal(booleanQuery.parse('false'), false); assert.equal(booleanQuery.parse('true'), true);
  assert.equal(booleanQuery.safeParse('0').success, false);
});
