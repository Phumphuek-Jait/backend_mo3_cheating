import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { createStudentRouter } from '../examples/students/student-route.js';
import { errorHandler } from '../src/middlewares/error-handler.js';

test('students example: request -> validation -> service -> response', async () => {
  const rows = [{id:1, name:'Alice', joinedAt:new Date('2026-12-01T00:00:00Z')}];
  const model = {
    findMany: async ({ where, skip, take }) => rows.filter(r => !where.name || r.name.includes(where.name.contains)).slice(skip, skip+take),
    count: async ({where}) => rows.filter(r => !where.name || r.name.includes(where.name.contains)).length,
    findUnique: async ({where}) => rows.find(r => r.id === where.id) ?? null,
    findFirst: async ({where}) => rows.find(r => r.name === where.name) ?? null,
    create: async ({data}) => { const row = {id:2, ...data}; rows.push(row); return row; },
  };
  const app = express(); app.use(express.json()); app.use('/students', createStudentRouter({students:model})); app.use(errorHandler);
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/students`;
  try {
    const list = await fetch(`${base}?name=Ali&page=1&limit=10`); assert.equal((await list.json()).totalItems, 1);
    assert.equal((await fetch(`${base}/999`)).status, 404);
    assert.equal((await fetch(`${base}/abc`)).status, 400);
    const post = body => fetch(base, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)});
    assert.equal((await post({name:'Alice', joinedAt:'2026-12-06T07:00:00+07:00'})).status, 409);
    const created = await post({name:'  Bob  ', joinedAt:'2026-12-06T07:00:00+07:00'});
    assert.equal(created.status, 201);
    assert.deepEqual(await created.json(), {id:2, name:'Bob', joinedAt:'2026-12-06T00:00:00.000Z'});
    assert.equal((await post({name:'Bob', joinedAt:'bad'})).status, 400);
  } finally { await new Promise((resolve,reject) => server.close(err => err ? reject(err) : resolve())); }
});
