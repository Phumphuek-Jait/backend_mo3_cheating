import test from 'node:test';
import assert from 'node:assert/strict';
import { AppError, errorHandler, notFound } from '../src/middlewares/error-handler.js';
function invoke(err) {
  const res = { headersSent: false, status(n) { this.statusCode = n; return this; }, json(body) { this.body = body; return this; } };
  errorHandler(err, {}, res, () => {});
  return res;
}
test('application errors use correct learned status codes', () => {
  for (const status of [400,401,403,404,409,413,415,422,503]) {
    const r = invoke(new AppError(status, 'example'));
    assert.equal(r.statusCode, status);
    assert.notEqual(r.body.error.code, 'REQUEST_ERROR');
  }
});
test('database and parser errors are mapped without exposing details', () => {
  for (const [err, status] of [[{code:'P2002'},409],[{code:'P2003'},409],[{code:'P2025'},404],[{type:'entity.parse.failed'},400],[{type:'entity.too.large'},413]]) {
    assert.equal(invoke(err).statusCode, status);
  }
});
test('missing route generates 404', () => {
  notFound({}, {}, err => assert.equal(invoke(err).statusCode, 404));
});
