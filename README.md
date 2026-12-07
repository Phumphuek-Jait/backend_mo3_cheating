# คู่มือปรับ Template ตามโจทย์สอบจริง

**โจทย์ยังไม่ออก** จึงยังไม่รู้ชื่อตาราง, fields, URL หรือเงื่อนไขที่จะสอบ คู่มือนี้ใช้ `products`, `students` และ `courses` เป็นตัวอย่างสมมติเท่านั้น เวลาใช้งานให้เอา **ชื่อและกติกาจากโจทย์และ schema ที่ `db pull` ได้จริง** มาแทน

เป้าหมายคือรักษาไฟล์ต้นแบบไว้: **ก๊อปไฟล์ต้นแบบไปตั้งชื่อของตาราง แล้วแก้เฉพาะจุดในไฟล์ที่ก๊อป** ไม่ต้องลบโค้ดทั้งไฟล์เพื่อวางใหม่

## คู่มือรายละเอียดตามหัวข้อ

- [Zod: string, number, date และวิธีใช้ helpers](docs/validation.md)
- [Prisma: CRUD, filtering, pagination, relations และ existence checks](docs/prisma.md)
- [Express: route, API response, status และวิธีทดสอบ](docs/express-errors.md)

README ด้านล่างเป็นทางเดินหลัก ส่วนคู่มือแยกใช้เปิดหากเจอโจทย์เฉพาะ ตัวอย่างเป็นแนวทาง ไม่สามารถรับประกันข้อสอบที่ยังไม่ออกได้

## เส้นทางสั้น ๆ

1. ตั้ง database → `npm run db:pull` → `npm run generate`
2. อ่านโจทย์และ schema → จดชื่อ model, fields, ชนิด ID, relation และ URL
3. ก๊อป route, schema, service, binding → เปลี่ยนชื่อไฟล์ตามตาราง
4. เปลี่ยน **import → model → validation → query → URL** ทีละจุด
5. ทดสอบผลและ error ตามโจทย์

### ตารางนี้ใช้ยังไง?

ตารางนี้คือ **แผนที่ไฟล์** ไม่ใช่รายการที่ต้องแก้ทุกไฟล์ ในการทำ API หนึ่งตาราง ให้ก๊อปต้นแบบ 4 ไฟล์ในกลุ่มแรก แล้วแก้ไฟล์ก๊อป ส่วนไฟล์กลางใช้ร่วมกันได้ ขั้นตอนก๊อปและเปลี่ยน import อยู่ในข้อ 2–3

#### 1) ต้นแบบ: ก๊อปก่อน แล้วแก้ไฟล์ก๊อป

| ไฟล์ต้นแบบ | หน้าที่ | แก้อะไรในไฟล์ที่ก๊อป |
|---|---|---|
| [example-model-binding.js](src/services/example-model-binding.js#L4) | เลือก model ที่จะ query | เปลี่ยน `db.products` เป็น model จาก schema จริง |
| [sample-zod-schema.js](src/schemas/sample-zod-schema.js#L22) | ตรวจ body และ query | เปลี่ยน field และกฎ เช่น ชื่อห้ามว่าง หรือค่าต้องมากกว่า 18 |
| [example-service.js](src/services/example-service.js#L15) | เขียนคำสั่ง Prisma | เปลี่ยน `where`, `select`, relation และเงื่อนไขก่อน create/update/delete |
| [sample-route.js](src/routes/sample-route.js#L22) | รับ request และเรียก schema/service | เปลี่ยน import ไปยังไฟล์ที่ก๊อป แล้วเก็บ endpoint ที่โจทย์สั่ง |

ตัวอย่างสมมติ: ถ้าตารางชื่อ `students` อาจก๊อป 4 ไฟล์เป็น `student-binding.js`, `student-schema.js`, `student-service.js`, `student-route.js` แต่ **ไม่ใช่ชื่อที่รู้แล้วว่าจะออกสอบ** ชื่อจริงให้ดูโจทย์และ schema

#### 2) ไฟล์กลาง: ใช้ร่วมกัน ไม่ต้องก๊อปซ้ำทุกตาราง

| ไฟล์ | ใช้ทำอะไร / ต้องแก้เมื่อไร |
|---|---|
| [common-schema.js](src/schemas/common-schema.js#L1) | ตัวตรวจ ID, ราคา และ pagination; ถ้ากฎแต่ละตารางต่างกันให้ทำ validator แยกใน schema ของตาราง |
| [datatype-examples.js](src/schemas/datatype-examples.js#L1), [string-date-examples.js](src/schemas/string-date-examples.js#L1) | ตัวช่วย Zod ตัวอย่าง; เลือกใช้ให้ตรงโจทย์ ตัวช่วยไม่ทำงานเอง |
| [validate.js](src/middlewares/validate.js#L3) | เรียก Zod ตรวจ request และเก็บค่าที่ผ่านใน `res.locals.input` |
| [error-handler.js](src/middlewares/error-handler.js#L18) | แปลง error เป็น response; เปลี่ยน status/message เมื่อโจทย์กำหนดต่างกัน |
| [api-response.js](src/routes/api-response.js#L3) | จัดรูปแบบ response สำเร็จ; ปรับตามโจทย์ |
| [model-helpers.js](src/services/model-helpers.js#L1), [example-model-existence-checks.js](src/services/example-model-existence-checks.js#L1) | ตัวอย่างตรวจว่ามีข้อมูล/ตรวจหลายค่า; helper ชื่อ `example-*` บางตัวผูกกับ field ตัวอย่าง ต้องอ่านก่อนใช้ |
| [json-response.js](src/utils/json-response.js#L1) | ตัวช่วย BigInt/bytes; app มี BigInt replacer แล้ว ส่วน bytes ต้องเลือกแปลงเอง |

#### 3) ไฟล์ตั้งค่าและตัวอย่างเพิ่มเติม

| ไฟล์ | ใช้ทำอะไร |
|---|---|
| [.env.example](.env.example#L1), [prisma7.config.ts](prisma7.config.ts#L1), [prisma-client.js](src/configs/prisma-client.js#L1) | ตั้ง DB และ Prisma client; `.env` ตัวจริงเป็นความลับ |
| [schema.prisma](prisma/schema.prisma#L1) | เปิดดู model หลัง `db pull` — starter เดิมยังไม่มี model |
| [app-for-6812346789.js](src/app-for-6812346789.js#L1) | ต่อ router กับ URL และตั้งรหัสนักศึกษา |
| [example-model-related-schema.js](src/schemas/example-model-related-schema.js#L1), [example-model-bulk-check-schema.js](src/schemas/example-model-bulk-check-schema.js#L1) | ตัวอย่างเพิ่มเติมสำหรับ relation และ array; เลือกใช้เมื่อโจทย์ต้องการ ไม่ใช่ไฟล์บังคับ |
| [package.json](package.json#L1), [examples/students](examples/students/), [test](test/) | คำสั่ง/แพ็กเกจ, ตัวอย่างสมมติ และเทสต์; อาจต้องปรับเทสต์หลังเปลี่ยน schema |

**การทำงานจากต้นจนจบ:** request เข้า `route` → `validate` ใช้ schema ตรวจ input → route ส่งข้อมูลที่ผ่านแล้วไป `service` → service ใช้ Prisma ติดต่อ DB → `apiResponse` ส่งผล หรือ error handler ส่ง error

> ตารางนี้รวมไฟล์ที่ใช้และตัวอย่างในโปรเจกต์ ไม่ใช่รายการรับประกันว่าครอบคลุมทุกโจทย์สอบ อาจต้องเขียนเพิ่มตาม schema และข้อกำหนดจริง

ลิงก์เป็น relative path; `#Lเลขบรรทัด` ใช้ชี้บรรทัดบน GitHub ส่วนโปรแกรมอื่นอาจเปิดได้เพียงไฟล์

## 1. ตั้งค่าและดึง schema จาก database

เปิด terminal ที่โฟลเดอร์โปรเจกต์ซึ่งมี `package.json` แล้วติดตั้ง dependencies หากยังไม่มี:

```bash
npm install
```

ถ้าอาจารย์ให้ `.env` มาแล้วให้ตรวจค่าก่อน **อย่าเขียนทับ** หากยังไม่มี ให้สร้างจากตัวอย่างใน PowerShell:

```powershell
Copy-Item .env.example .env
```

เปิด `.env` แล้วใส่ host, port, username, password และ database ที่อาจารย์ให้ `DATABASE_URL` สำหรับ Prisma CLI และ `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` สำหรับแอป ต้องชี้ฐานข้อมูลเดียวกัน อักขระพิเศษใน username/password ส่วน URL ต้อง URL-encode เช่น `@` เป็น `%40` และอย่าแชร์ `.env`

เมื่อได้รับสิทธิ์และตรวจว่าต่อ DB ที่ถูกต้อง ให้สำรอง schema ก่อนดึง เพราะ `db pull` อาจแก้ไฟล์ schema ในเครื่อง:

```powershell
Copy-Item prisma/schema.prisma prisma/schema.before-pull.prisma
npm run db:pull
npm run prisma:validate
npm run generate
```

ถ้าติดขัด ให้ตรวจ URL, credentials, host และสิทธิ์ที่ได้รับ `db pull` ไม่สร้าง API; `generate` ไม่สร้างตาราง ห้าม reset/migrate/db push กับ database สอบหากโจทย์ไม่ได้สั่ง

เปิด `prisma/schema.prisma` หลัง pull แล้วจด:

| ต้องดู | เพราะอะไร |
|---|---|
| ชื่อ model | ใช้เลือก Prisma Client เช่น `db.products` |
| ชื่อ field และชนิด | ใช้เขียน Zod, `where`, `select`, `data` |
| ID และ `@unique` | รู้ว่าใช้ `findUnique` ได้กับอะไร |
| `?`, default | รู้ว่า database รับ null และมีค่าเริ่มต้นหรือไม่; API ต้องดูโจทย์ด้วย |
| relation | รู้ชื่อที่ใช้ใน `select`/`include` และ foreign key |

ชื่อ model/field ใน Prisma อาจต่างจากชื่อ table/column จริงเมื่อมี `@map`/`@@map` ให้ใช้ชื่อจาก Prisma Client

## 2. ก๊อปไฟล์ต้นแบบสำหรับแต่ละตาราง

สมมติตารางในโจทย์ใช้ชื่อ **X** ให้เลือกชื่อไฟล์ของตารางนั้น ในคำสั่ง PowerShell ด้านล่าง `record` เป็นเพียงชื่อสมมติ เปลี่ยนเป็นชื่อที่คุณต้องการ และตรวจว่าไฟล์ปลายทางยังไม่มีอยู่ก่อน เพื่อไม่เขียนทับงานเดิม:

```powershell
Test-Path src/routes/record-route.js
Test-Path src/services/record-service.js
Test-Path src/services/record-binding.js
Test-Path src/schemas/record-schema.js
```

ถ้าทุกบรรทัดเป็น `False`:

```powershell
Copy-Item src/routes/sample-route.js src/routes/record-route.js
Copy-Item src/services/example-service.js src/services/record-service.js
Copy-Item src/services/example-model-binding.js src/services/record-binding.js
Copy-Item src/schemas/sample-zod-schema.js src/schemas/record-schema.js
```

ไฟล์ส่วนกลางอย่าง `validate.js`, `error-handler.js`, `api-response.js`, Prisma client, `common-schema.js` และ `datatype-examples.js` ใช้ร่วมกันได้ ไม่ต้องก๊อปสำหรับทุกตาราง ระวังการแก้ไฟล์ส่วนกลางอาจกระทบหลาย API

## 3. เชื่อมไฟล์ก๊อปให้ชี้หากัน

ใน `record-route.js` ที่ก๊อปมา:

- หา `import * as service from '../services/example-service.js';` เปลี่ยน path เป็น `../services/record-service.js`
- ใน import schema ที่ลงท้าย `from '../schemas/sample-zod-schema.js'` เปลี่ยน path เป็น `../schemas/record-schema.js` โดยเก็บชื่อ import ให้ตรงกับที่ schema export

ใน `record-service.js` หา import `./example-model-binding.js` เปลี่ยนเป็น `./record-binding.js`

หากแต่ละตารางใช้ ID คนละชนิด ให้สร้าง ID schema ใน `record-schema.js` ของแต่ละตาราง แล้วใน route ลบ import `idParamsSchema` จาก `common-schema.js` และเพิ่ม `idParamsSchema` ใน import จาก `record-schema.js` ชื่อเดียวกันได้เพราะแต่ละตารางมี schema คนละไฟล์

## 4. เปลี่ยน model ใน binding

เปิด `record-binding.js` ที่ก๊อปจาก [ต้นแบบ](src/services/example-model-binding.js#L4) ใน object ที่คืนค่า หา:

```js
model: db.products,
```

เปลี่ยน `products` เป็นชื่อ Prisma model ของโจทย์ เช่น **หาก** client มี `students` จริง:

```js
model: db.students,
```

`relatedModel: db.brands` ในต้นแบบเป็น relation **ของตัวอย่างสินค้า** ถ้าโจทย์ไม่มี relation ที่ต้องใช้ ให้ลบบรรทัดนี้ และลบการใช้ `relatedModel`/ตรวจ brand ใน service ที่ก๊อป ถ้าโจทย์มี relation ให้เปลี่ยนเป็น model และเงื่อนไขที่ตรงจริง เปลี่ยน model อย่างเดียวไม่เปลี่ยนชื่อ field หรือ validation

## 5. เปลี่ยน validation ทีละ field

เปิด `record-schema.js` ที่ก๊อปจาก [sample-zod-schema.js](src/schemas/sample-zod-schema.js#L22):

- `createRecordSchema` = body ของ POST และ PUT ตัวอย่าง
- `updateRecordSchema` = PATCH แบบส่งบาง field ห้าม object ว่าง
- `listRecordsQuerySchema` = query ของ GET list

### ตัวอย่างเปลี่ยน field ใน body

สมมติ schema จริงมี `age Int` และโจทย์ให้ `age` ต้องมากกว่า 18 แต่ไม่เกิน 60: ใน `createRecordSchema` ลบ field ตัวอย่าง `sku`, `brandId` ฯลฯ **เฉพาะที่ไม่มีในโจทย์** แล้วเพิ่ม:

```js
age: z.number().int().gt(18).lte(60),
```

`19` ผ่าน; `18`, `61` และ string `"19"` ไม่ผ่านในตัวอย่าง body นี้ ต้องมี field `age` ใน model จริง และถ้าไม่บังคับส่งให้ต่อ `.optional()`

| โจทย์สั่ง | เขียนใน Zod | ค่าขอบ |
|---|---|---|
| มากกว่า 18 | `z.number().gt(18)` | 18 ไม่ผ่าน |
| อย่างน้อย 18 | `z.number().gte(18)` หรือ `.min(18)` | 18 ผ่าน |
| น้อยกว่า 60 | `z.number().lt(60)` | 60 ไม่ผ่าน |
| ไม่เกิน 60 | `z.number().lte(60)` หรือ `.max(60)` | 60 ผ่าน |
| จำนวนเต็มตั้งแต่ 0 | `z.number().int().min(0)` | 0 ผ่าน; 1.5 ไม่ผ่าน |
| ชื่อ 2–100 ตัว | `z.string().trim().min(2).max(100)` | ตัดช่องว่างก่อนตรวจ |
| ไม่ส่งได้ / null ได้ | `.optional()` / `.nullable()` | คนละกรณีกัน |

`.min()` ของ string ตรวจความยาว ส่วน number ตรวจค่าตัวเลข ถ้าค่ามาจาก URL เช่น `?age=19` จะเป็น string ต้องตรวจและแปลงก่อน เช่น:

```js
age: z.string().regex(/^[0-9]+$/)
  .transform(Number)
  .pipe(z.number().int().gt(18).lte(60)).optional(),
```

**Validation ตรวจว่า input ถูกต้อง** ถ้าโจทย์ให้กรองข้อมูลจาก age ด้วย ต้องเพิ่ม `where` ใน service อีกขั้น ไม่ได้กรองให้อัตโนมัติ

### ชนิดที่ต้องแปลง

[datatype-examples.js](src/schemas/datatype-examples.js#L1) มี helpers สำหรับ query boolean, DateTime, decimal และ bytes ที่ import เตรียมไว้ใน schema ต้นแบบ แต่ต้องใส่ helper ใน field จึงทำงาน เช่นถ้าโจทย์กำหนด field วันที่ชื่อ `joined_at` และต้องการ ISO datetime:

```js
joined_at: isoDateTime,
```

เปลี่ยนชื่อ field และรูปแบบวันที่ตามโจทย์ BigInt ID ต้องระวัง safe integer และ response เป็น string; ตัวอย่าง decimal รับ string และมีขอบเขตเฉพาะ Decimal(10,2) ห้ามสมมติว่าใช้ได้กับทุก schema

### ตัวอย่าง string และ date: เพิ่มลง field ไหน?

เปิด [ตัวอย่าง string/date](src/schemas/string-date-examples.js#L1): เป็น **ตัวช่วยตัวอย่าง ไม่ได้บังคับใช้กับ API โดยอัตโนมัติ** ใน `record-schema.js` ที่ก๊อปจากต้นแบบ import เตรียมไว้แล้ว ให้เลือกใช้ใน `createRecordSchema` สำหรับ body หรือ `listRecordsQuerySchema` สำหรับ query และเปลี่ยนชื่อ field ให้ตรง schema/โจทย์

| ถ้าโจทย์กำหนด | ตัวอย่างที่ใส่ใน schema | ความหมาย |
|---|---|---|
| ชื่อตัดช่องว่างแล้ว 2–100 ตัว | `name: nameExample` | `trim`, `min`, `max` |
| อีเมล | `email: emailExample` | ตรวจรูปแบบ email และความยาว; ไม่ตรวจว่ามี email จริง |
| รหัสภาษาอังกฤษตัวใหญ่ 3 ตัว | `code: codeExample` | regex `^[A-Z]{3}$` |
| URL HTTP(S) | `website: urlExample` | ตรวจ URL และ protocol |
| ไม่ส่งได้ / รับ null | `note: optionalTextExample` / `note: nullableTextExample` | undefined กับ null ต่างกัน |
| วันที่เท่านั้น | `date: dateOnlyExample` | รับ `YYYY-MM-DD` แล้วแปลง Date เที่ยงคืน UTC |
| วันเวลา + timezone | `createdAt: dateTimeExample` | รับเช่น `2026-12-07T07:00:00+07:00` แปลงเป็น Date |

ตัวอย่างกฎวันที่หลาย field: หากโจทย์มี `start` และ `end` เป็นวันที่และกำหนด **end ต้องหลัง start** ให้ดู `dateRangeExample` ในไฟล์ตัวอย่าง ซึ่งใช้ `.refine(...)` และระบุ error ที่ `end` หากต้องรวมเข้ากับ schema ที่มี fields อื่น ให้ใส่ rule ที่ object schema ของตารางนั้นเอง; อย่าใช้ชื่อ field เหล่านี้ถ้า schema จริงไม่มี

**ถ้าอาจารย์ให้กฎไม่ตรงตัวอย่าง ให้แก้แบบนี้:** สมมติโจทย์บอกว่า field `name` ต้องยาว 3–50 ตัว ใน `record-schema.js` ที่ก๊อปมา ให้หา `name: nameExample` (หรือ `name` เดิมใน `createRecordSchema`) แล้วเปลี่ยนเฉพาะบรรทัดนั้นเป็น:

```js
name: z.string().trim().min(3).max(50),
```

`z` มาจาก `import { z } from 'zod';` ส่วน `nameExample` เป็นชื่อที่เราเขียนเอง **ไม่ใช่** `z.nameExample`. หากใช้ helper ต้องมี `import { nameExample } from './string-date-examples.js';` ต้นแบบใน repo นี้เตรียม import ไว้แล้ว แต่ไฟล์ schema ที่สร้างเองต้อง import ให้ตรง path และต้องมีไฟล์ helper อยู่จริง. หากใช้ starter ในห้องสอบที่ไม่มี helper ให้เขียน `z.string()...` ตรง ๆ หรือทำตามกติกาวัสดุที่อาจารย์อนุญาต

สมมติโจทย์บอกให้วันที่เริ่มและสิ้นสุดเท่ากันได้: `dateRangeExample` เดิมใช้ `>` จึง **ไม่ตรงโจทย์** ให้เขียน `.refine(...)` ใน schema ของตารางนั้นโดยเปรียบเทียบ `end >= start` และตรวจชนิดวันที่ให้ถูกก่อนเปรียบเทียบ อย่าแก้ helper ส่วนกลางถ้ามีตารางอื่นใช้กฎเดิมอยู่

ตัวอย่างวันที่เป็น policy UTC สำหรับฝึก ไม่ได้แปลว่าทุกข้อสอบใช้ timezone นี้; เปลี่ยนให้ตรงโจทย์ และอย่าใช้ `z.date()` รับ JSON string โดยตรงเพราะ `z.date()` ต้องการ JavaScript `Date` object

## 6. ปรับ query ใน service ทีละส่วน

เปิด `record-service.js` ที่ก๊อปจาก [example-service.js](src/services/example-service.js#L15):

1. **Fields ที่ส่งกลับ:** หา `const listSelect = { ... }` ลบ/เพิ่ม field ที่โจทย์สั่ง โดยชื่อ field ต้องมีใน Prisma model; relation เช่น `brand` ใช้ได้เมื่อ schema มี relation ชื่อนั้นจริง
2. **Filter:** ใน [listRecords](src/services/example-service.js#L26) เปลี่ยน destructuring ของ `query` ให้ตรง schema ใหม่ แล้วลบ `where.color`, `where.brandId` หรือ block ราคา ถ้าโจทย์ไม่มี field เหล่านั้น เพิ่มเงื่อนไขที่โจทย์สั่ง เช่น:

   ```js
   if (status !== undefined) where.status = status;
   ```

   ต้องประกาศ `status` ใน query schema และดึงจาก `query` ด้วย
3. **Sort:** ปรับ `orderBy` ตามโจทย์; ใช้ลำดับที่แน่นอน เช่น `{ id: 'asc' }` เมื่อ model มี id ที่เหมาะสม
4. **Pagination:** `skip = (page - 1) * limit`, `take = limit` และ `count` ต้องใช้ `where` เดียวกับรายการ ค่าเริ่มต้นใน [common-schema.js](src/schemas/common-schema.js#L15) เป็น page 1 / limit 10 / limit สูงสุด 50; เปลี่ยนหรือตั้งแยกตามโจทย์
5. **GET ตาม ID:** ใน [getRecord](src/services/example-service.js#L74) หาก model ไม่มี relation `brand` ให้ลบ `include` ของ brand ออกจาก `findUnique` และปรับข้อความไม่พบให้ตรงโจทย์
6. **Create/update/delete:** ใน [create/update/delete](src/services/example-service.js#L88) เปลี่ยนหรือลบการตรวจ `brandId`/`sku` ที่เป็นตัวอย่างสินค้า แล้วเพิ่มการตรวจที่โจทย์กำหนด ตัวอย่าง update/delete ใช้ [requireExampleRecord](src/services/example-model-existence-checks.js#L4) ซึ่งค้น field `id`; หาก ID field ต่างกันต้องแก้หรือเขียน helper แยก

**ตัวอย่างสมมติ: โจทย์สั่งตรวจชื่อซ้ำก่อน create** เพิ่มก่อน `model.create` หากมี field `name` จริง:

```js
const existing = await model.findFirst({ where: { name: data.name } });
if (existing) throw new AppError(409, 'Name already exists', 'NAME_CONFLICT');
```

อย่าเพิ่มกฎห้ามซ้ำหากโจทย์ไม่ได้สั่ง; การตรวจล่วงหน้าอย่างเดียวไม่รับประกันไม่ซ้ำเมื่อ request มาพร้อมกัน ต้องมี database constraint ที่โจทย์กำหนดและจัดการ Prisma error

**ตรวจหลายค่าใน field ไม่ unique:** [findMissingValues](src/services/model-helpers.js#L16) รับ `(model, field, values)` และคืนค่าที่ไม่พบ กำหนด field ในโค้ด/allowlist และ validate array ก่อนใช้ helper เทียบข้อความตรงตัวใน JavaScript ซึ่งอาจต่างจาก MySQL collation

## 7. Route, URL และ response

ใน `record-route.js` ที่ก๊อปจาก [sample-route.js](src/routes/sample-route.js#L22):

- เก็บเฉพาะ GET, POST, PUT, PATCH, DELETE ที่โจทย์ต้องการ
- ตรวจให้ route ใช้ schema/service ที่ก๊อปตามข้อ 3
- `validate` จะเก็บผลใน `res.locals.input` ให้ใช้ผลนี้ส่งต่อ service
- ปรับ status และ response ให้ตรงโจทย์

เปิด [app-for-6812346789.js](src/app-for-6812346789.js#L1) เพิ่ม import route ที่ก๊อป แล้วเปลี่ยน URL ที่ `app.use('/api/products', sampleRoute)` เป็น URL ที่โจทย์กำหนด ต้องอยู่ก่อน `notFound` และ `errorHandler` เปลี่ยนชื่อไฟล์ app และ `STUDENT_ID` เป็นรหัสนักศึกษาจริงตามคำสั่งสอบ รวมถึง scripts `start`/`dev` ใน package.json หากเปลี่ยนชื่อ

[apiResponse](src/routes/api-response.js#L3):

```js
return apiResponse(res, record);                     // 200
return apiResponse(res, record, null, 201);          // 201
return apiResponse(res, records, { page, size: limit, totalItems });
```

`size: limit` เพราะ starter ใช้ชื่อ `size` ใน response แต่ query ตัวอย่างใช้ `limit` `hasNextPage` ใช้ `page < totalPages` DELETE ตัวอย่างใช้ 204 และไม่มี body หากโจทย์กำหนด response อื่นให้แก้

## 8. ถ้าต้องทำสอง API

- **สอง endpoint ตารางเดียว** เช่น GET กับ POST ของ model เดียว: ใช้ชุด route/service/schema ที่ก๊อปชุดเดียวกัน แล้วเก็บเฉพาะ routes ที่โจทย์สั่ง
- **สองตาราง:** ก๊อป 4 ไฟล์ในข้อ 2 อีกชุดโดยตั้งชื่อใหม่ เช่น `course-route.js`, `course-service.js`, `course-binding.js`, `course-schema.js`; ทำข้อ 3–7 แยกสำหรับแต่ละตาราง แล้ว import และ `app.use` router ทั้งสองใน app ก่อน error handler อย่าสลับ binding เดียวกันไปมา และอย่าใช้ ID validator ตัวเดียวถ้าชนิด ID ต่างกัน

## 9. Error และตรวจงาน

| กรณี | ตัวอย่างสถานะ |
|---|---|
| JSON ผิด / validation ไม่ผ่าน | 400; หากโจทย์สั่งใช้ 422 ให้ `validate({ body: schema }, { statusCode: 422 })` |
| ไม่พบ record | 404 |
| unique หรือ relation conflict | 409 ตามบริบท |
| body ใหญ่ / content type ผิด | 413 / 415 |
| server error | 500 |

ดู [error-handler.js](src/middlewares/error-handler.js#L18); 401/403 ต้องมี auth จริง ซึ่งชุดนี้ยังไม่ได้ทำ ถ้าโจทย์กำหนด response/status ต่างจากตัวอย่างให้ยึดโจทย์

PUT ในตัวอย่างใช้ create schema สำหรับ required fields แต่ optional fields ที่ไม่ได้ส่งจะยังเก็บค่าเดิม ถ้าข้อสอบกำหนดให้แทนที่ทั้งหมดต้องเพิ่ม policy ส่วน PATCH รับบาง field และไม่รับ object ว่าง

ก่อนส่ง ลอง request ถูกต้องและผิด: ID ผิด/ไม่พบ, field หาย/ชนิดผิด/เกินขอบ, page 0, ผลลัพธ์ว่าง, filter ผสม, duplicate และ relation ที่ไม่มีตามโจทย์ การ POST/PUT/PATCH/DELETE เปลี่ยนข้อมูลจริง ให้ทดสอบกับข้อมูลที่ได้รับอนุญาตเท่านั้น

รันแอปด้วย `npm start` หลังตั้งค่าและ generate client; URL และรูปแบบ request ใช้ตามโจทย์ เทสต์ใน `test/` ใช้ schema products ตัวอย่างและ database จำลอง ต้องปรับหาก schema เปลี่ยน และไม่รับประกันผลสอบจริง
