// ไฟล์นี้เป็นกล่องเครื่องมือ ไม่ได้แปลงทุก request อัตโนมัติ
// ต้อง import ตัวที่ต้องการเข้า schema ของตาราง ดู examples/students/student-schema.js
// ตัวอย่าง: joinedAt: isoDateTime รับ ISO string แล้วแปลงเป็น Date ก่อนเข้า service
import { z } from 'zod';

// ตัวอย่างเพิ่มเติม: เลือกใช้ให้ตรง type ของ field และ contract ในโจทย์
// query/params มักเป็น string; ไม่รับช่องว่าง, ทศนิยม หรือเลขเกิน safe integer
export const queryInteger = z.string()
  .regex(/^-?(0|[1-9]\d*)$/, 'Expected an integer string')
  .transform(Number)
  .pipe(z.number().int().min(Number.MIN_SAFE_INTEGER).max(Number.MAX_SAFE_INTEGER));

// boolean ใน query ต้องแปลงจากตัวอักษรอย่างชัดเจน: "false" → false
export const queryBoolean = z.enum(['true', 'false'])
  .transform(value => value === 'true');

// JSON body ควรส่งเลขและ boolean เป็นชนิดจริงตาม contract
export const bodyInteger = z.number().int().min(Number.MIN_SAFE_INTEGER).max(Number.MAX_SAFE_INTEGER);
export const bodyBoolean = z.boolean();

// Decimal ส่งเป็น string เพื่อไม่เสียความแม่นยำ; ปรับขนาดตาม @db.Decimal(p,s)
// ตัวอย่าง Decimal(10,2): 0 ถึง 99999999.99
export const decimal10_2 = z.string()
  .regex(/^(0|[1-9]\d{0,7})(\.\d{1,2})?$/, 'Expected a nonnegative Decimal(10,2) string');

// DateTime รับ ISO timestamp ที่มี timezone แล้วแปลงเป็น Date
// ตรวจ syntax/calendar ด้วย Zod ก่อนส่งให้ Date
export const isoDateTime = z.iso.datetime({ offset: true })
  .transform(value => new Date(value));

// Date-only เช่น 2026-12-06 กำหนด UTC เป็น policy ตัวอย่าง
export const isoDateOnly = z.iso.date()
  .transform(value => new Date(`${value}T00:00:00.000Z`));

// ตัวอย่าง bytes เป็น base64 ที่มี padding มาตรฐาน (ไม่รองรับ base64url)
// จำกัดขนาดสตริงก่อน decode; ปรับขนาดตามข้อสอบ
export const base64Bytes = z.string().max(4096)
  .regex(/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/, 'Expected padded base64')
  .refine(value => Buffer.from(value, 'base64').toString('base64') === value, 'Expected canonical base64')
  .transform(value => Buffer.from(value, 'base64'));
