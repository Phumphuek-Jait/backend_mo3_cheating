# Zod: เลือกใช้และปรับตามโจทย์

[กลับ README](../README.md) · [ไฟล์ datatype](../src/schemas/datatype-examples.js) · [string/date](../src/schemas/string-date-examples.js)

**ก่อนใช้:** ก๊อป schema ต้นแบบเป็นไฟล์ของตาราง แล้วใส่ field ใน `createRecordSchema` (body) หรือ `listRecordsQuerySchema` (query) ใช้ชื่อและชนิดจาก schema ที่ pull มา ตัวอย่างในหน้านี้เป็นตัวอย่างสมมติ ไม่ใช่ข้อสอบ

## String

```js
name: z.string().trim().min(2).max(50), // ความยาวหลัง trim
email: z.string().trim().email(),
code: z.string().regex(/^[A-Z]{3}$/), // ABC ผ่าน
website: z.string().url().optional(),
status: z.enum(['ACTIVE', 'INACTIVE']),
tags: z.array(z.string().trim().min(1)).min(1).max(10),
```

`z.string()` รับ `''`; ใส่ `trim().min(1)` หากโจทย์ห้ามว่าง `.optional()` คือไม่ส่งได้; `.nullable()` คือส่ง null ได้; `.nullish()` คือทั้งสองอย่าง

ใน [string-date-examples.js](../src/schemas/string-date-examples.js) มี `nameExample`, `emailExample`, `codeExample`, `urlExample`, `optionalTextExample`, `nullableTextExample`, `dateOnlyExample`, `dateTimeExample`, `dateRangeExample`. ต้นแบบ `sample-zod-schema.js` import ไว้แล้ว: ใส่ `name: nameExample` ใน object schema เพื่อใช้ **ไม่ใช่** `z.nameExample`. หากสร้าง schema ใหม่เองต้อง import จาก path ที่ถูกต้อง กฎชื่อ 2–100 เป็นตัวอย่าง หากโจทย์สั่ง 3–50 ให้เขียน `z.string().trim().min(3).max(50)` ใน schema ของตารางนั้น

## Number และ query

| กฎ | ตัวอย่าง |
|---|---|
| `> 18` / `>= 18` | `.gt(18)` / `.gte(18)` หรือ `.min(18)` |
| `< 60` / `<= 60` | `.lt(60)` / `.lte(60)` หรือ `.max(60)` |
| จำนวนเต็มและไม่ติดลบ | `z.number().int().min(0)` |
| ไม่บังคับส่ง | `.optional()` |

JSON body รับ number ด้วย `z.number()`; query/params มักเป็น string ต้องตรวจและแปลง ตัวอย่าง query จำนวนเต็ม >18:

```js
age: z.string().regex(/^[0-9]+$/).transform(Number)
  .pipe(z.number().int().gt(18)).optional(),
```

ตัวช่วย `queryInteger`, `queryBoolean`, `bodyInteger`, `bodyBoolean` อยู่ใน datatype file. `queryBoolean` รับ string `'true'` หรือ `'false'`; อย่าใช้ `z.coerce.boolean()` กับ string `'false'`. Validate ไม่ได้เพิ่ม Prisma `where` ให้อัตโนมัติ

## Date และช่วงเวลา

`isoDateOnly` รับ `YYYY-MM-DD` แล้วแปลงเป็น Date เวลาเที่ยงคืน UTC; `isoDateTime` รับ ISO timestamp ที่มี timezone เช่น `2026-12-07T07:00:00+07:00`. ต้องใช้ timezone ตามโจทย์; JSON ส่งวันที่เป็น string จึงใช้ `z.date()` อย่างเดียวรับ JSON string ไม่ได้

ตัวอย่างโจทย์ end หลัง start โดยทั้งคู่เป็นวันแบบ ISO:

```js
import { z } from 'zod';
import { isoDateOnly } from './datatype-examples.js';

const rangeSchema = z.strictObject({
  start: isoDateOnly,
  end: isoDateOnly,
}).refine(value => {
  // กรณี field ผิด ให้ validator ของ field รายงาน error
  if (!(value.start instanceof Date) || !(value.end instanceof Date)) return true;
  return value.end.getTime() > value.start.getTime();
}, { path: ['end'], message: 'End must be after start' });
```

ถ้าให้เท่ากันได้ เปลี่ยน `>` เป็น `>=`. ถ้ามี field อื่นให้เพิ่ม refine ที่ object schema ของตารางจริง อย่าก๊อป object นี้ทับ schema ทั้งไฟล์; ถ้าเป็น PATCH ที่รับแค่วันใดวันหนึ่ง อาจต้องตรวจร่วมกับค่าที่มีอยู่ใน DB ตามโจทย์

## ชนิดข้อมูลและ helpers อื่น

- `idSchema`/`idParamsSchema`: ตัวอย่าง positive signed BigInt; Int หรือ UUID ต้องใช้ schema ตรงชนิดจริง
- `text(max, min=1)`: string trim และจำกัดความยาว
- `priceSchema`/`decimal10_2`: รับ decimal string แบบไม่ติดลบ สูงสุด 8 หลักก่อนจุดและ 2 หลักหลังจุด เป็น policy ตัวอย่าง; เปลี่ยนตามโจทย์
- `paginationFields`: page 1–1,000,000, limit 1–50; defaults 1 และ 10
- `booleanQuery`: `'true'`/`'false'` เป็น boolean
- `dateSchema`: วันแบบ ISO → UTC Date; `nonEmptyPatch(schema)`: ทำ partial และไม่รับ object ว่าง
- `base64Bytes`: ตรวจ base64 มาตรฐาน จำกัด string 4096 ตัวและแปลงเป็น Buffer; `bytesToBase64(bytes)` สำหรับ response; เปลี่ยน policy ตามโจทย์
- `categoriesBodySchema`: ตัวอย่างตรวจ array ของ category ไม่ได้เช็ก DB; ต้องเรียก helper/service เพิ่ม
- `createRelatedRecordSchema`, `updateRelatedRecordSchema`, `listRelatedRecordsQuerySchema`: ตัวอย่าง validation brand ไม่ได้มี route/service ของ brand ให้โดยอัตโนมัติ

อ่าน `safeParse`: ผ่านใช้ `result.data`; ไม่ผ่าน `result.error.issues`. ใน Express ใช้ `validate({body: schema})` แล้วใช้ `res.locals.input.body` ที่ผ่านการ parse; `params` และ `query` ใช้รูปแบบเดียวกัน
