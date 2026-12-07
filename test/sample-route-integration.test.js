import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';

// Prisma Client สร้างจาก schema ที่มี products/brands; ไม่เชื่อม database จริง
process.env.DB_HOST = '127.0.0.1';
process.env.DB_PORT = '3306';
process.env.DB_USER = 'example';
process.env.DB_PASSWORD = 'example';
process.env.DB_NAME = 'example';
const { prisma } = await import('../src/configs/prisma-client.js');
const { default: router } = await import('../src/routes/sample-route.js');
const { errorHandler } = await import('../src/middlewares/error-handler.js');

test('sample routes validate, check existence, query and format responses', async () => {
  prisma.products.findMany = async () => [{ id: 1n, sku: 'A', name: 'Phone', price: '1.00', color: 'black', brand: { id: 2n, name: 'Brand' } }];
  prisma.products.count = async () => 1;
  prisma.$transaction = async promises => Promise.all(promises);
  prisma.brands.findUnique = async ({where}) => where.id === 2n ? {id:2n} : null;
  prisma.products.findUnique = async ({where}) => where.sku === 'USED' ? {id:1n} : null;
  prisma.products.create = async ({data}) => ({id:2n, ...data});
  const app=express(); app.use(express.json());
  app.set('json replacer', (_key,value) => typeof value === 'bigint' ? value.toString() : value);
  app.use('/api/products',router); app.use(errorHandler);
  const server=app.listen(0,'127.0.0.1'); await new Promise(resolve => server.once('listening',resolve));
  const base=`http://127.0.0.1:${server.address().port}/api/products`;
  const post = body => fetch(base, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const input={sku:'NEW',name:'Phone',brandId:'2',category:'phone',price:'1.00',ramGb:1,storageGb:1,color:'black'};
  try {
    const list=await fetch(`${base}?page=1&limit=10`); const data=await list.json();
    assert.equal(list.status,200); assert.equal(data.data[0].id,'1'); assert.equal(data.pagination.hasNextPage,false);
    assert.equal((await post({...input,brandId:'3'})).status,404);
    assert.equal((await post({...input,sku:'USED'})).status,409);
    const created=await post(input); assert.equal(created.status,201); assert.equal((await created.json()).data.brandId,'2');
    assert.equal((await post({...input,price:'-1'})).status,400);
  } finally { await new Promise((resolve,reject) => server.close(err => err ? reject(err) : resolve())); await prisma.$disconnect(); }
});
