# คู่มือสอบ Backend: เปิดไฟล์ไหน แก้อะไร แล้วลองอย่างไร

**อ่านจากบนลงล่างและทำตามทีละขั้นได้เลย** ชุดนี้ใช้โครงสร้าง starter ของอาจารย์ โดยมีตัวอย่าง API ของ `products` ให้แก้เป็นตารางที่โจทย์สอบกำหนด

> ก่อนเริ่ม: starter ยังไม่มี Prisma model อยู่ใน `schema.prisma` เราจะใช้ **db pull** ดึง model จาก MySQL ที่อาจารย์ให้ แล้วแก้โค้ด API ให้ตรงกับ model ที่ได้ ตัวอย่างในคู่มือนี้เป็นโจทย์สมมติ ต้องปรับชื่อและกติกาให้ตรงข้อสอบจริง

## สารบัญ

1. [ก่อนลงมือ: ไฟล์แต่ละอันคืออะไร](#ไฟล์แต่ละอันคืออะไร)
2. [ติดตั้งและตั้งค่าฐานข้อมูล](#ขั้นที่-1-ติดตั้งและตั้งค่าฐานข้อมูล)
3. [ดึง Prisma schema จาก DB](#ขั้นที่-2-ดึง-prisma-schema-จาก-db)
4. [ตัวอย่างข้อสอบ: API students](#ขั้นที่-3-อ่านโจทย์ตัวอย่าง)
5. [แก้ model, validation และ service](#ขั้นที่-4-ก๊อปต้นแบบเป็นไฟล์-students-ก่อน)
6. [ตั้ง URL และทดสอบ](#ขั้นที่-8-ต่อไฟล์-route-ที่ก๊อปเข้า-app)
7. [ถ้าต้องทำสอง API หรือสองตาราง](#two-apis)
8. [ตัวอย่างเพิ่ม filter และ relation](#ตัวอย่างเพิ่มเติม)
9. [datatype, error และเช็กลิสต์](#datatype-ที่พบบ่อย)

---

## ไฟล์แต่ละอันคืออะไร

คลิกลิงก์เพื่อเปิดโค้ด ตำแหน่ง `#L...` ชี้บรรทัดบน GitHub; โปรแกรมอ่าน Markdown บางตัวอาจเปิดได้เพียงไฟล์

| ไฟล์ | หน้าที่แบบเข้าใจง่าย | เวลาไหนต้องแก้ |
|---|---|---|
| [schema.prisma](prisma/schema.prisma#L1) | แผนที่ตารางใน DB ที่ Prisma ใช้ | ดูชื่อและชนิดที่ได้หลัง `db pull` |
| [.env.example](.env.example#L1) | ตัวอย่างค่าต่อ database | คัดลอกเป็น `.env` และใส่ค่าที่ได้รับ |
| [example-model-binding.js](src/services/example-model-binding.js#L4) | ต้นแบบเลือกตาราง | ก๊อปเป็น binding ของตาราง แล้วเปลี่ยน model ในไฟล์ก๊อป |
| [sample-zod-schema.js](src/schemas/sample-zod-schema.js#L21) | ต้นแบบตรวจข้อมูล | ก๊อปเป็น schema ของตาราง แล้วแก้ field และ validation |
| [common-schema.js](src/schemas/common-schema.js#L4) | ตัวตรวจที่ใช้ร่วมกัน | เก็บเป็นส่วนกลาง; ถ้ากฎ ID แต่ละตารางต่างกัน ให้เขียน ID schema แยกใน schema ของตาราง |
| [example-service.js](src/services/example-service.js#L15) | ต้นแบบค้น/สร้าง/แก้/ลบ | ก๊อปเป็น service ของตาราง แล้วแก้ field และเงื่อนไข |
| [sample-route.js](src/routes/sample-route.js#L22) | ต้นแบบรับ request | ก๊อปเป็น route ของตาราง แล้วแก้ import และ endpoint |
| [api-response.js](src/routes/api-response.js#L3) | จัดรูปแบบ response สำเร็จ | แก้เมื่อโจทย์กำหนดหน้าตา response ต่างกัน |
| [app-for-6812346789.js](src/app-for-6812346789.js#L6) | จุดเริ่มโปรแกรมและที่ตั้ง URL | เปลี่ยนรหัสนักศึกษาและ URL |
| [validate.js](src/middlewares/validate.js#L3), [error-handler.js](src/middlewares/error-handler.js#L18) | ตรวจ request และจัดการ error | แก้ status/รูปแบบตามโจทย์ |
| [datatype-examples.js](src/schemas/datatype-examples.js#L1) | ตัวช่วยตรวจ/แปลงชนิดข้อมูล | เลือก helper ไปใช้ใน schema เมื่อจำเป็น |

ข้อมูลเดินตามนี้:

```text
ผู้ใช้ส่ง request → route → schema ตรวจข้อมูล
                          ↓
                service ใช้ Prisma ติดต่อ DB
                          ↓
                 apiResponse ส่งคำตอบกลับ
```

## ขั้นที่ 1: ติดตั้งและตั้งค่าฐานข้อมูล

### 1.1 เปิด terminal ที่โฟลเดอร์โปรเจกต์

เปิดโฟลเดอร์โปรเจกต์ใน VS Code แล้วเปิด Terminal ตรวจว่ามี `package.json` อยู่ในโฟลเดอร์ปัจจุบัน จากนั้นพิมพ์:

```bash
npm install
```

รอให้ติดตั้งเสร็จ ถ้าอาจารย์เตรียม dependencies ไว้แล้ว ให้ทำตามขั้นตอนที่อาจารย์กำหนด

### 1.2 สร้างไฟล์ `.env`

ถ้าห้องสอบแจก `.env` อยู่แล้ว ให้ตรวจค่าที่อาจารย์ให้ **อย่าเขียนทับโดยไม่ดู** ถ้ายังไม่มี ใน PowerShell พิมพ์:

```powershell
Copy-Item .env.example .env
```

เปิด `.env` แล้วเปลี่ยนค่าตัวอย่างเป็นข้อมูลที่อาจารย์ให้:

```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/DATABASE_NAME"
DB_HOST=HOST
DB_PORT=3306
DB_USER=USER
DB_PASSWORD=PASSWORD
DB_NAME=DATABASE_NAME
PORT=3000
```

- `HOST` = ที่อยู่ database, `DATABASE_NAME` = ชื่อ database
- `USER` และ `PASSWORD` = ชื่อผู้ใช้และรหัสผ่าน DB
- `DATABASE_URL` ใช้ตอน `db pull`; `DB_*` ใช้ตอนรัน API **ทั้งสองชุดต้องชี้ DB เดียวกัน**
- ถ้า username/password ใน `DATABASE_URL` มีอักขระพิเศษ ให้ URL-encode เช่น `@` เป็น `%40` ส่วน `DB_PASSWORD` ใส่รหัสปกติตามรูปแบบ `.env`
- `.env` เป็นความลับ ไม่ใส่รหัสจริงในไฟล์ที่ส่งต่อ

## ขั้นที่ 2: ดึง Prisma schema จาก DB

ตรวจว่าคุณใช้ database ที่ได้รับอนุญาตและข้อมูลต่อถูกต้อง จากนั้นสำรอง schema ก่อน เพราะ `db pull` อาจเปลี่ยนไฟล์ในเครื่อง:

```powershell
Copy-Item prisma/schema.prisma prisma/schema.before-pull.prisma
npm run db:pull
```

ถ้าสำเร็จ เปิด [prisma/schema.prisma](prisma/schema.prisma#L1) ดู `model` และ field ที่ดึงมา จากนั้นพิมพ์:

```bash
npm run prisma:validate
npm run generate
```

**ผลที่ต้องได้:** ไม่มี error และ Prisma Client ถูก generate ใน `src/generated/prisma` ถ้าเชื่อมต่อไม่ได้ ให้ตรวจ host, port, ชื่อ DB, รหัสผ่าน และสิทธิ์ที่อาจารย์ให้ก่อน อย่าเดาสุ่มหรือลบ database

- `db pull` ดึงโครงสร้างจาก DB มาเป็น schema; ไม่ได้แก้ API ให้เอง
- `generate` สร้าง Prisma Client; ไม่ได้สร้างตาราง
- ไม่ใช้ `migrate reset` หรือ `db push` กับ database สอบถ้าโจทย์ไม่ได้สั่ง
- ถ้า template สอบเปลี่ยนชื่อ config หรือคำสั่ง ให้ยึดของที่แจกจริง; ชุดนี้ระบุ `--config prisma7.config.ts` ใน npm scripts แล้ว

## ขั้นที่ 3: อ่านโจทย์ตัวอย่าง

**สมมติว่า** หลัง pull ได้ model `students` แบบนี้ (รูปแบบจริงอาจต่างออกไป):

```prisma
model students {
  id       Int      @id @default(autoincrement())
  name     String   @db.VarChar(100)
  joined_at DateTime @db.DateTime(0)
}
```

และสมมติว่าโจทย์สั่ง:

1. `GET /api/students` — แสดงนักเรียน ค้น `name` ได้ แบ่งหน้าด้วย `page` และ `limit`
2. `GET /api/students/:id` — แสดงหนึ่งคน ถ้าไม่พบตอบ `404`
3. `POST /api/students` — รับ `name` กับ `joined_at` ตรวจ input ก่อนสร้าง
4. `PUT`, `PATCH`, `DELETE /api/students/:id` — ตรวจว่ามี ID ก่อนแก้หรือลบ

เพื่อให้ทำตามได้ ตัวอย่างต่อไปเป็น API นี้โดยเฉพาะ ถ้าข้อสอบไม่มีบาง endpoint ให้ลบ route ที่ไม่ได้ใช้ ถ้าโจทย์กำหนด response, field, ข้อจำกัด หรือ status อื่น ให้เปลี่ยนตามโจทย์

**ข้อสมมติของตัวอย่างนี้:** ไม่มีการบังคับชื่อ unique และไม่มี relation ถ้าข้อสอบสั่งให้เช็กชื่อซ้ำหรือเช็ก foreign key ต้องเพิ่มตามโจทย์ (ดูหัวข้อ “ตรวจว่ามีก่อน create” ด้านล่าง)

## ขั้นที่ 4: ก๊อปต้นแบบเป็นไฟล์ students ก่อน

**อย่าแก้ไฟล์ต้นแบบโดยตรง** เพราะอาจต้องก๊อปไปทำตารางอื่นอีก ตัวอย่างนี้ก๊อป 4 ไฟล์ ส่วน middleware, helper, Prisma client และ `common-schema.js` ใช้ร่วมกัน

เปิด terminal ในโฟลเดอร์โปรเจกต์ ก่อนก๊อปตรวจว่าไม่มีไฟล์ปลายทางชื่อเดียวกัน เพราะอาจทับงานที่มีอยู่แล้ว:

```powershell
Test-Path src/routes/student-route.js
Test-Path src/services/student-service.js
Test-Path src/services/student-binding.js
Test-Path src/schemas/student-schema.js
```

ถ้าผลทุกบรรทัดเป็น `False` ให้ก๊อป:

```powershell
Copy-Item src/routes/sample-route.js src/routes/student-route.js
Copy-Item src/services/example-service.js src/services/student-service.js
Copy-Item src/services/example-model-binding.js src/services/student-binding.js
Copy-Item src/schemas/sample-zod-schema.js src/schemas/student-schema.js
```

ถ้าข้อสอบให้ใช้ชื่อไฟล์แบบอื่น ให้ตั้งตามข้อสอบและปรับ import ให้ตรง ชื่อ `student-*` ในคู่มือนี้เป็นตัวอย่าง

### 4.1 แก้ model ในไฟล์ก๊อป

ต้นแบบคือ [example-model-binding.js](src/services/example-model-binding.js#L4) แต่ให้เปิด **`src/services/student-binding.js` ที่เพิ่งก๊อป** แล้วแทนที่เนื้อหาทั้งไฟล์ด้วย:

<!-- student-binding -->
```js
export function getExampleModels(db) {
  return {
    model: db.students,
  };
}
```

`db.students` ต้องใช้ชื่อตรงกับ Prisma Client ที่ generate จาก schema จริง เช่น ถ้า model ชื่อ `Student` อาจต้องใช้ `db.student` ดูชื่อที่ generate ได้จาก schema/Client อย่าใช้ชื่อตาราง SQL แบบเดาเอง

## ขั้นที่ 5: แก้ validation ของ students

เปิดไฟล์ก๊อป **`src/schemas/student-schema.js`** แล้วแทนที่เนื้อหาทั้งไฟล์ด้วยโค้ดนี้ (ต้นแบบมาจาก [sample-zod-schema.js](src/schemas/sample-zod-schema.js#L1)):

<!-- student-validation -->
```js
import { z } from 'zod';
import { paginationFields, nonEmptyPatch } from './common-schema.js';
import { isoDateTime } from './datatype-examples.js';

// ID ของ students เป็น Int: ตรวจ string จาก URL แล้วแปลงเป็น number
export const idParamsSchema = z.strictObject({
  id: z.string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.number().int().max(2147483647)),
});

// POST และ PUT: ต้องส่ง name และ joined_at ให้ครบ
export const createRecordSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  joined_at: isoDateTime,
});

// PATCH: ส่งแค่ field ที่ต้องการแก้ แต่ห้ามส่ง object ว่าง
export const updateRecordSchema = nonEmptyPatch(createRecordSchema);

// GET list: page/limit และชื่อที่ต้องการค้นหา
export const listRecordsQuerySchema = z.strictObject({
  ...paginationFields,
  name: z.string().trim().min(1).max(100).optional(),
});
```

อธิบายทีละบรรทัดที่สำคัญ:

- `name` ต้องเป็นข้อความ หลังตัดช่องว่างแล้วต้องมี 1–100 ตัว
- `joined_at: isoDateTime` ใช้ helper ที่ import มาจาก [datatype-examples.js](src/schemas/datatype-examples.js#L28) เพื่อรับ ISO string ที่มี timezone และแปลงเป็น `Date` ก่อนเข้า Prisma
- `paginationFields` คือ page เริ่ม 1 และ limit เริ่ม 10 สูงสุด 50 จาก [common-schema.js](src/schemas/common-schema.js#L15) เปลี่ยนเมื่อโจทย์กำหนดต่างกัน
- ไม่ต้อง import datatype ทุกตัวมาใช้ใน schema เลือกตาม field ที่โจทย์กำหนด และใส่ชื่อ helper ใน field จึงจะทำงาน

### ถ้าโจทย์กำหนดค่า >, >= หรือความยาว ต้องเขียนตรงไหน?

เขียนเงื่อนไขใน **schema ของตารางที่ก๊อป** เช่น `student-schema.js` ภายใน `createRecordSchema` สำหรับ body หรือ `listRecordsQuerySchema` สำหรับ query. ตัวต้นแบบอยู่ที่ [sample-zod-schema.js](src/schemas/sample-zod-schema.js#L21)

สมมติ schema และโจทย์มี field `age Int` แล้วโจทย์สั่ง “age ต้องมากกว่า 18 และไม่เกิน 60” ให้เพิ่มใน `createRecordSchema`:

```js
age: z.number().int().gt(18).lte(60),
```

ส่ง `{ "age": 19 }` ผ่าน; `18`, `61`, `"19"` ไม่ผ่าน (ใน body ตัวอย่างนี้ต้องส่ง **เลข** ไม่ใช่ string) และต้องเพิ่ม field `age` ใน Prisma model จริงด้วย ถ้าโจทย์ไม่ได้บังคับส่งให้ต่อ `.optional()`

| โจทย์บอก | เขียน Zod | ผ่าน |
|---|---|---|
| มากกว่า 18 | `z.number().gt(18)` | 18.1 ผ่าน แต่ 18 ไม่ผ่าน |
| ตั้งแต่ 18 ขึ้นไป | `z.number().gte(18)` หรือ `.min(18)` | 18 ผ่าน |
| น้อยกว่า 60 | `z.number().lt(60)` | 60 ไม่ผ่าน |
| ไม่เกิน 60 | `z.number().lte(60)` หรือ `.max(60)` | 60 ผ่าน |
| จำนวนเต็ม 0 ขึ้นไป | `z.number().int().min(0)` | 0 ผ่าน; -1 และ 1.5 ไม่ผ่าน |
| ชื่อ 2–100 ตัว | `z.string().trim().min(2).max(100)` | ตัดช่องว่างแล้วตรวจความยาว |
| ไม่ส่งได้ | `z.string().optional()` | ไม่ส่งได้ แต่ null ไม่ผ่าน |
| ส่ง null ได้ | `z.string().nullable()` | null ได้; ไม่ส่งไม่ได้ |

**ระวัง:** `.min()` / `.max()` ของ string ตรวจความยาว แต่ของ number ตรวจค่าตัวเลข; `.gt()` กับ `.gte()` ต่างกันที่รวมค่าขอบหรือไม่

ถ้าค่าส่งมาใน URL query เช่น `?age=19` จะเป็น string ให้ตรวจและแปลงก่อน เช่น:

```js
age: z.string().regex(/^[0-9]+$/)
  .transform(Number)
  .pipe(z.number().int().gt(18).lte(60)).optional(),
```

นี่คือ **ตรวจ input** ว่ารับค่าได้หรือไม่ ถ้าโจทย์ยังสั่งให้ค้นข้อมูล age ตรงค่านี้ ต้องเพิ่มเงื่อนไขใน `where` ของ service อีกขั้นด้วย; validation ไม่ได้กรองฐานข้อมูลเอง

## ขั้นที่ 6: ให้ route ใช้ schema และ service ของ students

เปิด **`src/routes/student-route.js` ที่ก๊อปในขั้น 4** แล้วแก้ import ต่อไปนี้ทีละจุด:

1. หา `import * as service from '../services/example-service.js';` แล้วเปลี่ยนเป็น:

```js
import * as service from '../services/student-service.js';
```

2. ลบบรรทัด `import { idParamsSchema } from '../schemas/common-schema.js';` เพราะตาราง students ใช้ Int และมี ID schema ของตัวเองใน `student-schema.js`
3. หา import หลายบรรทัดที่ลงท้าย `from '../schemas/sample-zod-schema.js'` แล้วแทน import ก้อนนั้นทั้งหมดด้วย:

```js
import {
  idParamsSchema,
  createRecordSchema,
  updateRecordSchema,
  listRecordsQuerySchema,
} from '../schemas/student-schema.js';
```

ตอนนี้ GET/PUT/PATCH/DELETE `/:id` จะใช้ `idParamsSchema` ของ students ที่สร้างในขั้น 5 โดย **ไม่ต้องแก้ common-schema.js** ส่วน import ที่ไม่ได้ใช้ ปล่อยไว้ได้ตามที่คุณขอ

เมื่อเรียก `/api/students/12`, `"12"` จาก URL จะผ่าน validation แล้วเป็นเลข `12` ก่อนส่ง Prisma ถ้าอีกตารางใช้ BigInt/UUID ให้เขียน ID schema ของตารางนั้นเอง ไม่ใช้ตัว Int นี้โดยอัตโนมัติ

## ขั้นที่ 7: แก้เฉพาะจุดใน service ที่ก๊อป

เปิด `src/services/student-service.js` ที่ก๊อปมา ต้นฉบับคือ [example-service.js](src/services/example-service.js#L1) **ไม่ต้องลบทั้งไฟล์** ให้แก้ตามจุดด้านล่างทีละข้อ

### 7.1 เปลี่ยน binding

หา:

```js
import { getExampleModels } from './example-model-binding.js';
```

เปลี่ยนเป็น:

```js
import { getExampleModels } from './student-binding.js';
```

หา `const { model, relatedModel } = getExampleModels(prisma);` เปลี่ยนเป็น `const { model } = getExampleModels(prisma);` เพราะ students ในตัวอย่างไม่มี brand ส่วน import อื่นที่ไม่ได้ใช้เก็บไว้ได้

### 7.2 เลือก field ที่ส่งกลับ

หา `const listSelect = { ... }` ที่ [ต้นแบบบรรทัดนี้](src/services/example-service.js#L15) แล้วเปลี่ยน **เฉพาะ object นี้** เป็น:

```js
const listSelect = {
  id: true,
  name: true,
  joined_at: true,
};
```

ลบ `sku`, `price`, `color` และ `brand` ออกจาก object เพราะไม่มีใน schema สมมติ

### 7.3 เปลี่ยนเงื่อนไขค้นหาใน `listRecords`

ใน [listRecords ต้นแบบ](src/services/example-service.js#L26):

1. เปลี่ยนบรรทัด destructure `query` ที่มี `color`, `brandId` ฯลฯ เป็น:

```js
const { page, limit, name } = query;
```

2. เก็บ `const where = {};` และ `if (name !== undefined) where.name = { contains: name };` ไว้ **ลบเฉพาะ** เงื่อนไข color, category, brandId และ block minPrice/maxPrice เพราะ students ไม่มี field เหล่านั้น
3. เปลี่ยน block `const orderBy = ...` เป็น:

```js
const orderBy = { id: 'asc' };
```

4. เก็บ `$transaction`, `model.findMany`, `model.count`, `skip`, `take` และ object ที่ return เดิมไว้ได้ เพราะใช้ field ที่ปรับแล้ว โดย `listSelect` มาจากข้อ 7.2

### 7.4 เอา relation brand ออกจาก `getRecord`

ใน [getRecord ต้นแบบ](src/services/example-service.js#L74) หา `model.findUnique(...)` ที่มี `include: { brand: ... }` แล้วเปลี่ยน **เฉพาะคำสั่งค้นหา** เป็น:

```js
const product = await model.findUnique({ where: { id } });
```

เก็บ `if (!product)` กับ `return product` ไว้ได้; เปลี่ยนข้อความ `Product not found` เป็น `Student not found` หากโจทย์กำหนด

### 7.5 เปลี่ยนการตรวจใน create/update/delete

ใน [createRecord ต้นแบบ](src/services/example-service.js#L88) ลบ 2 บรรทัดที่ตรวจ `relatedModel` และ `data.sku` แล้วเก็บ:

```js
return model.create({ data });
```

ใน [updateRecord ต้นแบบ](src/services/example-service.js#L95) เก็บ `await requireExampleRecord(model, id);` และ `return model.update({ where: { id }, data });` แต่ลบ 2 บรรทัด `if` ที่ตรวจ `data.brandId` และ `data.sku` ส่วน [deleteRecord](src/services/example-service.js#L102) คงเดิมได้ เพราะตรวจ record ก่อนลบอยู่แล้ว

> `requireExampleRecord` ใน [existence checks](src/services/example-model-existence-checks.js#L4) ใช้ field `id` และข้อความ `Product not found` ตัวอย่างนี้จึงใช้ได้กับ students ที่มี `id` แต่ถ้าโจทย์กำหนดชื่อ field หรือข้อความต่างกัน ให้สร้าง helper ของตารางนั้นหรือแก้การตรวจใน service ที่ก๊อป อย่าแก้ helper ส่วนกลางจนกระทบตารางอื่น

### ถ้าโจทย์สั่งให้ตรวจชื่อซ้ำก่อน create

เพิ่มใน `createRecord` **ก่อน** `return model.create({ data })`:

```js
const existing = await model.findFirst({ where: { name: data.name } });
if (existing) {
  throw new AppError(409, 'Name already exists', 'NAME_CONFLICT');
}
```

โจทย์สมมติยังไม่ได้สั่งห้ามชื่อซ้ำจึงไม่ต้องเพิ่ม การเช็กล่วงหน้าอย่างเดียวไม่รับประกันกรณี request พร้อมกัน: หากโจทย์กำหนด unique ต้องมี constraint ใน database และจัดการ Prisma error ด้วย

## ขั้นที่ 8: ต่อไฟล์ route ที่ก๊อปเข้า app

เปิด [app-for-6812346789.js](src/app-for-6812346789.js#L1) ซึ่งเป็นไฟล์ app ของ starter (ไฟล์นี้เป็นจุดรวม route ให้แก้ไฟล์นี้ได้):

1. เปลี่ยน `STUDENT_ID` และชื่อไฟล์ให้ตรงรหัสที่อาจารย์สั่ง; ถ้าเปลี่ยนชื่อไฟล์ ให้แก้ `start` และ `dev` ใน [package.json](package.json) ด้วย
2. หา import ต้นแบบนี้:

```js
import sampleRoute from './routes/sample-route.js';
```

เปลี่ยนเป็น:

```js
import studentRoute from './routes/student-route.js';
```

3. หา `app.use('/api/products', sampleRoute);` แล้วเปลี่ยนเป็น:

```js
app.use('/api/students', studentRoute);
```

ต้องอยู่ก่อน `app.use(notFound)` และ `app.use(errorHandler)` ไฟล์ `student-route.js` ที่ก๊อปมี GET, POST, PUT, PATCH, DELETE อยู่แล้ว; ลบ endpoint ที่โจทย์ไม่ต้องการ และปรับ response/status หากโจทย์กำหนดต่างกัน ต้นแบบ `sample-route.js` ยังคงอยู่สำหรับก๊อปตารางอื่น

## ขั้นที่ 9: รันและลองเรียก API

หลังทำขั้น 1–8, มี model `students` จริงใน schema และ database, และ generate client แล้ว:

```bash
npm start
```

ถ้า server เริ่มสำเร็จ เปิด **อีก terminal** เพื่อเรียก API ใน PowerShell:

```powershell
Invoke-RestMethod 'http://localhost:3000/api/students?page=1&limit=10&name=Ali'
```

สร้าง student (ข้อมูลตัวอย่าง):

```powershell
$body = @{
  name = 'Alice'
  joined_at = '2026-12-06T07:00:00+07:00'
} | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri 'http://localhost:3000/api/students' -ContentType 'application/json' -Body $body
```

**ควรเห็น:** GET คืน JSON ที่มี `success`, `data`, `pagination`; POST สำเร็จตอบ 201 และมี record ใน `data` รูปแบบอาจต้องปรับตามโจทย์

ลองกรณีผิดด้วย: ชื่อว่าง, วันที่ผิด, `page=0`, ID ไม่ใช่เลข, ID ไม่มีใน DB — ดูว่า API ไม่บันทึกข้อมูลผิดและตอบ status ตามโจทย์ การ POST/PUT/PATCH/DELETE เปลี่ยนข้อมูลจริง จึงทดสอบเฉพาะข้อมูล/ฐานที่ได้รับอนุญาต

<a id="two-apis"></a>
## ถ้าต้องทำสอง API

**ตารางเดียวกัน:** ถ้าโจทย์ให้ `GET /api/students` และ `POST /api/students` ใช้ `student-route.js`, `student-service.js` และ `student-schema.js` ชุดเดียวตามขั้น 4–8 ได้เลย ลบ endpoint อื่นที่โจทย์ไม่ต้องการ

**สองตาราง:** ถ้าโจทย์ให้ `/api/students` และ `/api/courses` ให้ทำชุด students ตามขั้น 4–8 ก่อน แล้วทำชุด courses เพิ่ม:

1. ตรวจว่าไม่มีไฟล์ `course-*` อยู่แล้ว จากนั้นก๊อปต้นแบบ:

```powershell
Copy-Item src/routes/sample-route.js src/routes/course-route.js
Copy-Item src/services/example-service.js src/services/course-service.js
Copy-Item src/services/example-model-binding.js src/services/course-binding.js
Copy-Item src/schemas/sample-zod-schema.js src/schemas/course-schema.js
```

2. ใน `course-binding.js` เปลี่ยนเป็น `return { model: db.courses };` โดยใช้ชื่อ model ที่ pull ได้จริง
3. ใน `course-service.js` เปลี่ยน import binding จาก `./example-model-binding.js` เป็น `./course-binding.js` แล้วแก้ query และ fields ให้ตรงตาราง courses
4. ใน `course-schema.js` แก้ validation ของ courses; ถ้ามี `:id` ให้สร้าง `idParamsSchema` ในไฟล์นี้ตามชนิด ID ของ courses
5. ใน `course-route.js` เปลี่ยน import service เป็น `../services/course-service.js` และ schema เป็น `../schemas/course-schema.js` หากใช้ ID schema ของ courses ให้ลบ import ID จาก `common-schema.js` แล้วเพิ่ม `idParamsSchema` ใน import จาก `course-schema.js` ดูตัวอย่างการเปลี่ยน import แบบเดียวกันในขั้น 6
6. เพิ่ม `import courseRoute from './routes/course-route.js';` ที่ต้น [ไฟล์ app](src/app-for-6812346789.js#L1) และเพิ่ม `app.use('/api/courses', courseRoute);` ก่อน `notFound` และ `errorHandler` โดยเก็บบรรทัด `/api/students` ไว้

แต่ละชุดต้องแก้ fields, validation และ routes เอง; อย่าใช้ binding เดียวเปลี่ยนไปมาเพราะทั้งสอง route จะชี้ตารางเดียวกัน ไฟล์กลางเช่น validate และ apiResponse ใช้ร่วมกันได้

## ตัวอย่างเพิ่มเติม

### ถ้าข้อสอบให้เพิ่ม filter `status`

1. เปิด schema ที่ก๊อปของตารางนั้น เช่น `student-schema.js` (ต้นแบบคือ [sample-zod-schema.js](src/schemas/sample-zod-schema.js#L39)) เพิ่มใน `listRecordsQuerySchema`:

```js
status: z.string().trim().min(1).max(30).optional(),
```

2. เปิด service ที่ก๊อปของตารางนั้น เช่น `student-service.js` (ต้นแบบคือ [example-service.js](src/services/example-service.js#L26)) เพิ่ม `status` ใน parameter/destructuring ของ `listRecords`
3. หลัง `const where = {};` เพิ่ม:

```js
if (status !== undefined) {
  where.status = status;
}
```

ต้องมี field `status` ใน model จริงด้วย `count` ต้องใช้ `where` เดียวกับ `findMany`

### ถ้าต้องส่งชื่อ relation

สมมติ `products` มี relation field ชื่อ `brand` และโจทย์ต้องการชื่อแบรนด์ ก๊อป service ของตารางนั้นจาก [example-service.js](src/services/example-service.js#L15) แล้วแก้ `listSelect` ในไฟล์ก๊อป:

```js
const listSelect = {
  name: true,
  brand: { select: { name: true } },
};
```

จะได้ `brand: { name: ... }`; หากโจทย์ต้องการ `brandName` เป็น string ต้อง map response เอง ชื่อ relation ต้องตรง schema จริง และห้ามใช้ `select` กับ `include` ที่ระดับเดียวกัน

### ถ้าให้ตรวจหลายค่าใน array ที่ field ไม่ unique

สมมติ array `categories` ผ่าน validation แล้ว และต้องตรวจทุกค่าจากตารางสินค้า:

```js
import { findMissingValues } from './model-helpers.js';

const missing = await findMissingValues(model, 'category', categories);
if (missing.length > 0) {
  throw new AppError(404, `Not found: ${missing.join(', ')}`);
}
```

ดู [model-helpers.js](src/services/model-helpers.js#L16) โดยกำหนดชื่อ field ในโค้ด ไม่รับชื่อ field ดิบจาก client; helper เทียบ string แบบตรงตัว ซึ่งอาจต่างจาก MySQL collation

## Datatype ที่พบบ่อย

| ถ้าโจทย์ให้ | วิธีคิด |
|---|---|
| ID เป็น Int ใน URL | ตรวจว่าเป็น integer string แล้วแปลง number ตามขั้น 6 |
| ID เป็น BigInt | ใช้ `idSchema` ตัวอย่างเมื่อเงื่อนไขตรง; ส่ง JSON เป็น string ไม่แปลงเป็น Number ถ้าเกิน safe integer |
| Decimal | ตัวอย่าง `priceSchema` รับ decimal string; ความยาวและตำแหน่งทศนิยมต้องตรง DB/โจทย์ |
| boolean ใน query | ใช้ `queryBoolean` จาก [datatype-examples.js](src/schemas/datatype-examples.js#L14); string `"false"` ไม่ควรใช้ `z.coerce.boolean()` |
| DateTime | `isoDateTime` รับ ISO ที่มี timezone แล้วแปลง Date; timezone/response ตามโจทย์ |
| bytes | ใช้ base64 helper ที่ [datatype-examples.js](src/schemas/datatype-examples.js#L37) และ [bytesToBase64](src/utils/json-response.js#L7) ตามรูปแบบที่โจทย์กำหนด |
| optional / nullable | optional = ไม่ส่งได้; nullable = ส่ง null ได้; nullish = ทั้งสองอย่าง |

## Error และ response

- Validation ในตัวอย่างตอบ `400`; หากโจทย์สั่ง 422 ให้ใช้ `validate({ body: schema }, { statusCode: 422 })`
- ไม่พบ record ตอบ `404`; conflict เช่น unique ซ้ำใช้ `409` ตามโจทย์; JSON ผิดรูปแบบ `400`; body เกินขนาด `413`; Content-Type ไม่รองรับ `415`; unexpected error `500`
- `401`/`403` ต้องมี authentication/authorization จริง template นี้ยังไม่มี auth
- [apiResponse](src/routes/api-response.js#L3) ใช้ `apiResponse(res, data)`, `apiResponse(res, data, null, 201)`, หรือ `apiResponse(res, data, { page, size: limit, totalItems })`; DELETE 204 ไม่มี body
- pagination ของ helper ใช้ `hasNextPage = page < totalPages`; ไม่มีข้อมูล `totalPages = 0` ถ้าโจทย์ต้องการรูปแบบอื่นต้องปรับ
- PUT ในตัวอย่างบังคับ field required แต่ optional field ที่ไม่ส่งยังคงค่าเดิม; ถ้าโจทย์ต้องการแทนที่ทั้งหมดต้องเพิ่ม policy ส่วน PATCH ส่งบาง field ได้และ body ว่างไม่ผ่าน

## ถ้าข้อสอบเป็นตารางอื่น ทำซ้ำอย่างไร?

1. `db pull` และเปิด `schema.prisma` จดชื่อ model, fields, ชนิด, unique และ relations
2. ก๊อป binding, schema, service, route ต้นแบบเป็นไฟล์ของตารางใหม่ตามขั้น 4
3. แก้ model ใน binding ที่ก๊อป และแก้ body/query/ID schema ใน schema ที่ก๊อป
4. แก้ where, select, relation และ CRUD ใน service ที่ก๊อป
5. แก้ import และ endpoints ใน route ที่ก๊อป แล้วต่อ route และ URL ใน [app](src/app-for-6812346789.js#L14)
6. ตรวจ response, status, การเช็กก่อนเขียน และทดสอบ request ถูก/ผิดตามโจทย์

ไฟล์ที่แจกเป็นตัวอย่าง สามารถเขียนโปรแกรมเองได้ แต่ให้ใช้โครงสร้างโปรเจกต์ตามที่อาจารย์กำหนด เทสต์ใน `test/` ใช้ schema products ตัวอย่าง/DB จำลอง; หากเปลี่ยนเป็นตารางอื่นต้องปรับ tests ด้วย และไม่ได้ยืนยันว่าสอบจริงผ่านทุกกรณี
