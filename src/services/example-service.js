// อ่านก่อน: service ตัวอย่างนี้เรียก products/brands เท่านั้น
// ถ้าข้อสอบเป็น students ดู examples/students/student-service.js และ README.md
// เปลี่ยน model ใน example-model-binding.js; แก้ field, relation และเงื่อนไขในไฟล์นี้ด้วย
import { prisma } from '../configs/prisma-client.js';
import { AppError } from '../middlewares/error-handler.js';
import { getExampleModels } from './example-model-binding.js';
// เตรียม helper ทั่วไปไว้แล้ว เรียกใช้เฉพาะกรณีที่โจทย์ต้องการ
import { requireRecord, findMissingValues, requireValues, findPage } from './model-helpers.js';
import { requireExampleRecord, requireExampleRelatedRecord, requireExampleUniqueValue, findMissingExampleValues, requireExampleValues } from './example-model-existence-checks.js';

// กำหนด model ที่ example-model-binding.js จุดเดียว
const { model, relatedModel } = getExampleModels(prisma);

// แก้ตรงนี้เมื่อโจทย์กำหนด field ที่ต้องส่งกลับ
const listSelect = {
  id: true,
  sku: true,
  name: true,
  price: true,
  color: true,
  brand: {
    select: { id: true, name: true },
  },
};

export async function listRecords(query) {
  const { page, limit, name, color, category, brandId, minPrice, maxPrice, sortBy, sortOrder } = query;

  // 1. เพิ่มหรือลบ filter ตามโจทย์
  const where = {};
  if (name !== undefined) where.name = { contains: name };
  if (color !== undefined) where.color = { contains: color };
  if (category !== undefined) where.category = category;
  if (brandId !== undefined) where.brandId = brandId;

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }

  // 2. sortBy ผ่านการตรวจรายการที่อนุญาตใน listRecordsQuerySchema แล้ว
  const orderBy = sortBy === 'id'
    ? [{ id: sortOrder }]
    : [{ [sortBy]: sortOrder }, { id: 'asc' }];

  // 3. รายการและ count ต้องใช้ where เดียวกัน
  const skip = (page - 1) * limit;
  const [data, totalItems] = await prisma.$transaction([
    model.findMany({
      where,
      select: listSelect,
      orderBy,
      skip,
      take: limit,
    }),
    model.count({ where }),
  ]);

  // 4. ปรับรูปแบบ response ให้ตรงโจทย์
  return {
    data,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      hasNextPage: page * limit < totalItems,
      hasPrevPage: page > 1,
    },
  };
}

export async function getRecord(id) {
  const product = await model.findUnique({
    where: { id },
    include: {
      brand: { select: { id: true, name: true, countryOfOrigin: true } },
    },
  });

  if (!product) {
    throw new AppError(404, 'Product not found', 'NOT_FOUND');
  }
  return product;
}

export async function createRecord(data) {
  // ตรวจ relation และ unique field ก่อนสร้าง ตามเงื่อนไขที่โจทย์กำหนด
  await requireExampleRelatedRecord(relatedModel, data.brandId);
  await requireExampleUniqueValue(model, data.sku);
  return model.create({ data });
}

export async function updateRecord(id, data) {
  await requireExampleRecord(model, id);
  if (data.brandId !== undefined) await requireExampleRelatedRecord(relatedModel, data.brandId);
  if (data.sku !== undefined) await requireExampleUniqueValue(model, data.sku, id);
  return model.update({ where: { id }, data });
}

export async function deleteRecord(id) {
  await requireExampleRecord(model, id);
  return model.delete({ where: { id } });
}
