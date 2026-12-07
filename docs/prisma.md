# Prisma: เลือก query ตามโจทย์

[กลับ README](../README.md) · [service ต้นแบบ](../src/services/example-service.js) · [helpers](../src/services/model-helpers.js)

ชื่อ model และ field ในตัวอย่างสมมติทั้งหมด ต้องเปลี่ยนตาม schema หลัง `db pull`. `model` ในตัวอย่างคือ Prisma delegate ที่เลือกจาก binding เช่น `prisma.products`; อย่ารับชื่อ model/field จาก client โดยไม่จำกัดรายการ

## CRUD

```js
await model.findUnique({ where: { id } }); // id ต้อง unique; ไม่พบ → null
await model.findFirst({ where: { name } }); // field ไม่ unique ได้; ไม่พบ → null
await model.findMany({ where: { status: 'ACTIVE' } }); // array; ไม่พบ → []
await model.create({ data });
await model.update({ where: { id }, data });
await model.delete({ where: { id } });
```

`update`/`delete` ใช้ unique selector; ตัวอย่างตรวจมี record ก่อนด้วย `requireExampleRecord`. `updateMany`/`deleteMany` ทำหลายแถว และคืน count; ไม่มี `where` อาจกระทบทุกแถว. `upsert` ต้องมี `where` unique, `create`, `update`. อย่าเพิ่มกฎห้ามซ้ำหรือแก้ database constraints หากโจทย์ไม่ได้สั่ง

## where: ค้น/ช่วง/ตรรกะ

```js
const where = {
  name: { contains: search },
  price: { gte: minPrice, lte: maxPrice },
  OR: [{ status: 'ACTIVE' }, { status: 'PENDING' }],
  NOT: { color: 'red' },
};
```

ใน `where` เดียวกันคือ AND; `equals`, `contains`, `startsWith`, `endsWith`, `in`, `gt`, `gte`, `lt`, `lte` ใช้ตามชนิด field. หาก filter optional ต้องสร้างเฉพาะค่าที่ส่งมา และใช้ `value !== undefined` หาก 0 ใช้ได้. collation ของ MySQL อาจทำให้การค้นหาไม่แยกตัวพิมพ์

## Sorting และ pagination

```js
await model.findMany({
  where,
  orderBy: [{ price: 'desc' }, { id: 'asc' }],
  skip: (page - 1) * limit,
  take: limit,
});
const totalItems = await model.count({ where });
const totalPages = Math.ceil(totalItems / limit);
```

validate page/limit และ whitelist sort field ก่อน; ใช้ where เดียวกันใน count. เลือก unique field ช่วยตัดสินเมื่อค่า sort ซ้ำ. Cursor ตัวอย่าง `cursor: { id: lastId }, skip: 1, take: limit, orderBy: { id: 'asc' }` ต้องใช้ unique cursor และลำดับที่ตรงกับโจทย์

## Relations

```js
// เฉพาะ field ที่ต้องการ ทั้ง model หลักและ relation
select: { name: true, brand: { select: { name: true } } }
// หรือ scalar fields ของหลัก + relation
include: { brand: { select: { id: true, name: true } } }
```

ห้ามใส่ `select` และ `include` ที่ระดับเดียวกัน แต่ nested select ได้ ชื่อ relation ต้องดู schema จริง

```js
// relation หนึ่งตัว
where: { brand: { is: { name: 'Example' } } }
// relation หลายตัว
where: { products: { some: { price: { gte: 100 } } } }
```

`some` = มีอย่างน้อยหนึ่ง; `none` = ไม่มีตัวที่ตรง; `every` = ทุกตัวตรงและอาจเป็นจริงเมื่อไม่มีรายการ หากต้องมีอย่างน้อยหนึ่งด้วยให้เพิ่ม `some: {}`

## Helpers ที่เตรียมไว้

- `getExampleModels(db)` คืน `model` และ `relatedModel`; ก๊อป binding ให้แต่ละตาราง
- `requireExampleRecord(model,id)` ตรวจ id มี; `requireExampleRelatedRecord(model,id)` ตรวจ relation; `requireExampleUniqueValue(model,sku,currentId)` ตรวจ SKU ซ้ำแต่ยอมรับของตัวเอง — **ผูกชื่อ fields id/sku และข้อความตัวอย่าง**
- `findMissingExampleValues(model,categories)` คืน category ที่ไม่มี; `requireExampleValues` throw 404 ถ้าไม่ครบ — ผูก field category
- `requireRecord(model, where, message)` ใช้ findFirst ตรวจ record; ถ้า where ไม่ unique อาจเจอหลายแถว
- `findMissingValues(model, field, values)` คืนค่าที่ไม่พบ; `requireValues(...)` throw 404; เทียบตรงตัวใน JS และอาจต่าง MySQL collation, ใช้กับ scalar values ที่เทียบด้วย Set ได้
- `findPage(model, {where, select, include, orderBy, page, limit})` คืน data และ pagination. validate limit เอง, ห้าม select/include ระดับเดียวกัน และต้องส่ง orderBy; เป็นสอง query ไม่รับประกัน snapshot เดียวกัน

ตรวจ relation/unique ก่อน create และตรวจ record ก่อน update/delete เมื่อโจทย์สั่ง. การเช็กก่อนเขียนมี race condition จึงต้องอาศัย unique/FK constraint และจัดการ Prisma errors ตามบริบทด้วย
