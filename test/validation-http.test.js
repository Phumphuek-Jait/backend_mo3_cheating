import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { validate, requireJson } from '../src/middlewares/validate.js';
import { errorHandler } from '../src/middlewares/error-handler.js';
import { createRecordSchema } from '../src/schemas/sample-zod-schema.js';
import { createRelatedRecordSchema, listRelatedRecordsQuerySchema, updateRelatedRecordSchema } from '../src/schemas/example-model-related-schema.js';

test('brand schemas cover required fields, nullable URL and query boolean', () => {
  assert.equal(createRelatedRecordSchema.parse({name:' Brand ', countryOfOrigin:'TH', website:null}).name, 'Brand');
  for (const value of [{name:'X'}, {name:' ',countryOfOrigin:'TH'}, {name:'X',countryOfOrigin:'TH',website:'ftp://example.com'}, {name:'X',countryOfOrigin:'TH',isActive:'false'}, {name:'X',countryOfOrigin:'TH',extra:1}]) {
    assert.equal(createRelatedRecordSchema.safeParse(value).success, false);
  }
  assert.equal(updateRelatedRecordSchema.safeParse({}).success, false);
  assert.equal(createRelatedRecordSchema.safeParse({name:'X', countryOfOrigin:'TH', website:'not-a-url'}).success, false);
  assert.equal(updateRelatedRecordSchema.parse({website:null}).website, null);
  assert.equal(listRelatedRecordsQuerySchema.parse({isActive:'false'}).isActive, false);
  assert.equal(listRelatedRecordsQuerySchema.safeParse({isActive:'no'}).success, false);
});

test('Express validates JSON, empty body, media type, and malformed JSON', async () => {
  const app = express();
  app.use(express.json({limit:'1kb'}));
  app.post('/products', requireJson, validate({body:createRecordSchema}, {statusCode:422}), (req,res) => res.json({name:res.locals.input.body.name}));
  app.use(errorHandler);
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/products`;
  try {
    const send = (body, type='application/json') => fetch(base, {method:'POST',headers:{'Content-Type':type},body});
    const body = JSON.stringify({sku:'A',name:'  phone  ',brandId:'1',category:'phone',price:'0',ramGb:8,storageGb:128,color:'black'});
    const ok = await send(body); assert.equal(ok.status, 200); assert.equal((await ok.json()).name, 'phone');
    assert.equal((await send('{}')).status, 422);
    assert.equal((await send('')).status, 422);
    assert.equal((await send('{}','text/plain')).status, 415);
    assert.equal((await send('{')).status, 400);
    assert.equal((await send('"' + 'a'.repeat(2000) + '"')).status, 413);
  } finally { await new Promise((resolve,reject) => server.close(err => err ? reject(err) : resolve())); }
});
