// อ่านก่อน: ไฟล์นี้เป็นตัวอย่าง products ไม่ใช่ schema ใช้ได้ทุกตาราง
// ถ้าข้อสอบเป็น students ให้ดู examples/students/student-schema.js และ README.md
// เปลี่ยน field ใน createRecordSchema และ listRecordsQuerySchema ให้ตรงโจทย์
// datatype helpers import ไว้แล้ว แต่ต้องใส่ชื่อ helper ใน field ที่ต้องการจึงทำงาน
import { z } from 'zod';
import { nameExample, emailExample, codeExample, urlExample, optionalTextExample, nullableTextExample, dateOnlyExample, dateTimeExample, dateRangeExample } from './string-date-examples.js';
// เตรียม datatype ที่พบบ่อยไว้แล้ว เลือกใช้ให้ตรง field/โจทย์
import { queryInteger, queryBoolean, bodyInteger, bodyBoolean, decimal10_2, isoDateTime, isoDateOnly, base64Bytes } from './datatype-examples.js';
import {
  idSchema,
  text,
  priceSchema,
  dateSchema,
  paginationFields,
  nonEmptyPatch,
  booleanQuery,
} from './common-schema.js';

const nonNegativeInt = z.number().int().min(0).max(2147483647);

// POST และ PUT: ปรับ field, ชนิด และ required ให้ตรง Prisma schema และโจทย์
export const createRecordSchema = z.strictObject({
  sku: text(50),
  name: text(150),
  brandId: idSchema,
  category: text(50),
  price: priceSchema,
  ramGb: nonNegativeInt,
  storageGb: nonNegativeInt,
  color: text(50),
  stockQuantity: nonNegativeInt.optional(),
  status: text(30).optional(),
  releaseDate: dateSchema.nullable().optional(),
});

// PATCH: ทุก field optional แต่ต้องส่งอย่างน้อยหนึ่ง field
export const updateRecordSchema = nonEmptyPatch(createRecordSchema);

// GET /products: เพิ่ม filter ตรงนี้ และเพิ่ม where ใน example-service.js
export const listRecordsQuerySchema = z.strictObject({
  ...paginationFields,
  name: text(150).optional(),
  color: text(50).optional(),
  category: text(50).optional(),
  brandId: idSchema.optional(),
  minPrice: priceSchema.optional(),
  maxPrice: priceSchema.optional(),
  sortBy: z.enum(['id', 'name', 'price']).default('id'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
}).refine(
  (query) => query.minPrice === undefined
    || query.maxPrice === undefined
    || Number(query.minPrice) <= Number(query.maxPrice),
  { path: ['maxPrice'], message: 'maxPrice must be at least minPrice' },
);
