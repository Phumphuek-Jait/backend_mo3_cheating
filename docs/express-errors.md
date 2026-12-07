# Express, response และ error: ใช้ยังไง

[กลับ README](../README.md) · [route ต้นแบบ](../src/routes/sample-route.js) · [app](../src/app-for-6812346789.js)

## Route และ validation

ใน route ของตารางที่ก๊อปมา import schema และ service ของตารางนั้น; หาก schema ID ของแต่ละตารางต่างกันให้ import ของตารางตัวเอง:

```js
router.post('/', requireJson, validate({ body: createRecordSchema }), async (req, res) => {
  const data = res.locals.input.body;
  const record = await service.createRecord(data);
  return apiResponse(res, record, null, 201);
});
```

`requireJson` ตอบ 415 ถ้า Content-Type ไม่ใช่ `application/json`; `validate` รองรับ `{body: bodySchema}`, `{query: querySchema}`, `{params: idSchema}` หรือหลายส่วนร่วมกัน. ค่า validation ที่ผ่านอยู่ใน `res.locals.input` ไม่ใช่ raw `req.body`; ตัวอย่าง schema error ใช้ 400 เปลี่ยนเป็น `validate({body: schema}, {statusCode: 422})` หากโจทย์กำหนด

Express 5 จัดการ rejected promise จาก async route ส่ง error ต่อไป error handler; ถ้าเวอร์ชัน template จริงต่างกันให้ตรวจว่าต้อง `try/catch` และ `next(err)` หรือไม่

## ต่อ route ใน app

```js
import recordRoute from './routes/record-route.js';
// หลัง express.json() และก่อน notFound/errorHandler
app.use('/api/records', recordRoute);
app.use(notFound);
app.use(errorHandler);
```

`/api/records` สมมติ: ใช้ URL ตามข้อสอบ. เปลี่ยนชื่อไฟล์ app, STUDENT_ID และ scripts start/dev ให้ตรงรหัสจริงตามคำสั่งอาจารย์. BigInt replacer ใน app แปลงเป็น string; bytes ต้องเรียก `bytesToBase64` กับ field ที่ต้องการเอง

## Success response

```js
return apiResponse(res, record);                      // 200
return apiResponse(res, record, null, 201);           // 201
return apiResponse(res, rows, { page, size: limit, totalItems });
return res.status(204).end();                        // DELETE ไม่มี body
```

list มี `pagination.page`, `size`, `total`, `totalPages`, `hasNextPage`, `hasPrevPage`, timestamp; success ปกติเป็น `{success:true,data}`. ตัวอย่าง total 0 → totalPages 0. ปรับ shape ตามโจทย์; helper นี้ไม่จัดการ error

## Error: เรียกใช้เมื่อไหร่

```js
import { AppError } from '../middlewares/error-handler.js';
if (!record) throw new AppError(404, 'Record not found', 'NOT_FOUND');
```

| สถานะ | กรณี | ต้นทาง |
|---|---|---|
| 400 / 422 | malformed JSON / ไม่ผ่าน input contract | parser / validate (ค่าเริ่มต้น 400) |
| 401 / 403 | token ไม่ผ่าน / ไม่มีสิทธิ์ | ต้องเพิ่ม auth middleware จริง |
| 404 | record/route ไม่พบ | AppError / notFound / P2025 ตามบริบท |
| 409 | unique หรือ relation conflict | P2002/P2003 หรือ AppError ตามบริบท |
| 413 / 415 | body เกิน 1 MB / ไม่ใช่ JSON | express.json limit / requireJson |
| 500 | ข้อผิดพลาดไม่คาดคิด | errorHandler ไม่ส่ง stack ออกไป |
| 503 | เช่น บริการตรวจ key ไม่พร้อม | ต้องมี logic ตรวจและส่ง AppError เอง |

JSON syntax ผิดถูกจับใน error handler; P2002/2003/2025 เป็น mapping ตัวอย่าง ปรับตามโจทย์และบริบท. AppError รับ `(statusCode, message, code?)`; `notFound` ต้องวางหลัง routes, `errorHandler` เป็น middleware สี่ argument อยู่ท้ายสุด

## ตรวจกรณีสำคัญก่อนส่ง

1. `db pull` ถูก DB, generate client หลังแก้ schema, model และ field ตรง schema
2. GET list: filter ไม่ส่ง/ส่งหลายตัว, 0, no results, page แรก/สุดท้าย/เกิน, sort ซ้ำ, count filter เดียวกัน
3. ID: ชนิดผิด, ไม่พบ; body: ขาด, เกิน, null, ช่วง/ความยาวผิด, date ผิด, PATCH ว่าง
4. Create/update/delete: ตรวจ record/unique/FK ตามโจทย์, response/status ถูกต้อง, 204 ไม่มี body
5. ตรวจ schema ทั้ง body/params/query, relation และ BigInt/Decimal serialization; ทดสอบจริงเฉพาะ DB/ข้อมูลที่อาจารย์อนุญาต

PUT ตัวอย่างใช้ create schema แต่ field ที่ optional แล้วไม่ส่งจะยังคงค่าเดิม; PATCH ส่งบาง field และไม่รับ object ว่าง. หากโจทย์ระบุ semantics อื่นต้องเปลี่ยน implementation
