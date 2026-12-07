import { AppError } from '../middlewares/error-handler.js';

// model คือ Prisma delegate เช่น prisma.students หรือ prisma.products
// field คือชื่อ field จาก Prisma schema ที่ผู้เขียนโค้ดกำหนดเอง
// อย่านำชื่อ model/field จาก request ที่ยังไม่ตรวจมาใช้โดยตรง
export async function requireRecord(model, where, message = 'Record not found') {
  // findFirst ใช้ได้แม้ field ไม่ใช่ @id หรือ @unique
  // หากต้องระบุแถวเดียวแน่นอน ต้องเลือกเงื่อนไขที่ unique
  const record = await model.findFirst({ where });
  if (!record) throw new AppError(404, message, 'NOT_FOUND');
  return record;
}

// ตรวจหลายค่าของ field เดียว โดยเปรียบเทียบแบบตรงตัวใน JavaScript
// values ต้องผ่าน validation และเป็น scalar type ที่เปรียบเทียบด้วย Set ได้
export async function findMissingValues(model, field, values) {
  const requested = [...new Set(values)];
  if (requested.length === 0) return [];

  const rows = await model.findMany({
    where: { [field]: { in: requested } },
    select: { [field]: true },
  });
  const found = new Set(rows.map(row => row[field]));
  return requested.filter(value => !found.has(value));
}

export async function requireValues(model, field, values) {
  const missing = await findMissingValues(model, field, values);
  if (missing.length > 0) {
    // แปลง BigInt เป็น string ก่อนนำไปสร้างข้อความ
    throw new AppError(404, `Values not found: ${missing.map(String).join(', ')}`, 'VALUES_NOT_FOUND');
  }
}

// รายการและ count ใช้ where เดียวกัน; model และ orderBy มาจากโค้ดที่เชื่อถือได้
export async function findPage(model, { where = {}, select, include, orderBy, page, limit }) {
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1) {
    throw new AppError(400, 'page and limit must be positive integers', 'INVALID_PAGINATION');
  }
  if (!Number.isSafeInteger((page - 1) * limit)) {
    throw new AppError(400, 'Pagination offset is too large', 'INVALID_PAGINATION');
  }
  if (select && include) throw new Error('Use select or include at the same level, not both');
  if (!orderBy) throw new Error('Specify a stable orderBy for pagination');

  const options = { where, orderBy, skip: (page - 1) * limit, take: limit };
  if (select) options.select = select;
  if (include) options.include = include;
  // เป็นสอง query ไม่รับประกัน snapshot เดียวกันเมื่อข้อมูลเปลี่ยนระหว่างอ่าน
  const [data, totalItems] = await Promise.all([
    model.findMany(options),
    model.count({ where }),
  ]);
  return { data, pagination: { page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) } };
}
