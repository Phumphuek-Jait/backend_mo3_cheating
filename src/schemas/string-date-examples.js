// ตัวอย่างเท่านั้น: เลือกใช้/ปรับตามโจทย์ ไม่ได้เพิ่ม field ลง API อัตโนมัติ
import { z } from 'zod';
import { isoDateOnly, isoDateTime } from './datatype-examples.js';

// STRING: ชื่อ, email, code และ URL (ขนาด/รูปแบบเป็นตัวอย่าง)
export const nameExample = z.string().trim().min(2).max(100);
export const emailExample = z.string().trim().max(254).email();
export const codeExample = z.string().regex(/^[A-Z]{3}$/, 'Use 3 uppercase English letters');
export const urlExample = z.string().trim().max(255).url().refine(value => {
  try { return ['http:', 'https:'].includes(new URL(value).protocol); }
  catch { return false; }
}, 'Use an HTTP or HTTPS URL');
export const optionalTextExample = z.string().trim().min(1).optional();
export const nullableTextExample = z.string().trim().min(1).nullable();

// DATE: ISO date-only กับ timestamp มี timezone ให้เลือกตามโจทย์
export const dateOnlyExample = isoDateOnly; // YYYY-MM-DD → Date ณ เที่ยงคืน UTC
export const dateTimeExample = isoDateTime; // ISO datetime พร้อม timezone → Date

// วันที่สอง field: end ต้องหลัง start อย่างเคร่งครัด
export const dateRangeExample = z.strictObject({
  start: isoDateOnly,
  end: isoDateOnly,
}).refine(value => {
  // Zod อาจเรียก refine แม้ field มี issue; ให้ field validator แจ้ง error เอง
  if (!(value.start instanceof Date) || !(value.end instanceof Date)) return true;
  return value.end.getTime() > value.start.getTime();
}, {
  path: ['end'], message: 'End date must be after start date',
});
