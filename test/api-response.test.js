import test from 'node:test';
import assert from 'node:assert/strict';
import { apiResponse } from '../src/routes/api-response.js';
function response() { return { status(n) { this.statusCode = n; return this; }, json(v) { this.body = v; return this; } }; }
test('normal response and created response match starter shape', () => {
  const a = response(); apiResponse(a, { id: 1 }); assert.equal(a.statusCode, 200); assert.deepEqual(a.body, {success:true,data:{id:1}});
  const b = response(); apiResponse(b, { id: 2 }, null, 201); assert.equal(b.statusCode, 201);
});
test('pagination correctly identifies next and previous page', () => {
  for (const [page,total,next,prev] of [[1,25,true,false],[2,25,true,true],[3,25,false,true],[1,0,false,false],[4,25,false,true]]) {
    const res=response(); apiResponse(res, [], {page,size:10,totalItems:total});
    assert.equal(res.body.pagination.hasNextPage,next); assert.equal(res.body.pagination.hasPrevPage,prev);
    assert.equal(res.body.pagination.totalPages,Math.ceil(total/10)); assert.equal(res.body.pagination.total,total);
    assert.equal(typeof res.body.timestamp,'string');
  }
});
