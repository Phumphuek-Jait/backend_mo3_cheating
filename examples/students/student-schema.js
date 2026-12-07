// สมมติ schema ในข้อสอบ: students มี id Int, name String, joinedAt DateTime
// ไฟล์นี้ตรวจข้อมูลจากผู้ใช้ ก่อนส่งให้ Prisma
import { z } from 'zod';
// นำตัวแปลงวันเวลามาใช้: รับ ISO string → ส่งต่อเป็น Date
import { isoDateTime } from '../../src/schemas/datatype-examples.js';

// POST /students: body ต้องมี name และ joinedAt
export const createStudentSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  joinedAt: isoDateTime,
});

// GET /students/:id: params จาก URL เป็น string จึงแปลงเป็น number
export const studentIdSchema = z.strictObject({
  id: z.string().regex(/^[1-9]\d*$/).transform(Number)
    .pipe(z.number().int().max(2147483647)),
});

// GET /students?name=...&page=1&limit=10
const positiveQueryInt = (max) => z.string().regex(/^[1-9]\d*$/)
  .transform(Number).pipe(z.number().int().max(max));
export const studentQuerySchema = z.strictObject({
  name: z.string().trim().min(1).max(100).optional(),
  page: positiveQueryInt(10000).default(1),
  limit: positiveQueryInt(100).default(10),
});
