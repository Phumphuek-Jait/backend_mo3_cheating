import { AppError } from '../middlewares/error-handler.js';

// รับ model ที่กำหนดใน example-model-binding.js; เปลี่ยน field ตาม schema จริง
export async function requireExampleRecord(model, id) {
  const product = await model.findUnique({ where: { id }, select: { id: true } });
  if (!product) throw new AppError(404, 'Product not found', 'NOT_FOUND');
  return product;
}

export async function requireExampleRelatedRecord(model, brandId) {
  const brand = await model.findUnique({ where: { id: brandId }, select: { id: true } });
  if (!brand) throw new AppError(404, 'Brand not found', 'BRAND_NOT_FOUND');
  return brand;
}

export async function requireExampleUniqueValue(model, sku, currentProductId) {
  const existing = await model.findUnique({ where: { sku }, select: { id: true } });
  // ตอน update อนุญาตให้เก็บ SKU เดิมของตัวเอง
  if (existing && existing.id !== currentProductId) {
    throw new AppError(409, 'SKU already exists', 'SKU_CONFLICT');
  }
}

// ตัวอย่างตรวจหลายค่าของ field ที่ไม่ unique (products.category)
// ควรส่ง categories ที่ผ่าน categoriesBodySchema มาแล้ว
export async function findMissingExampleValues(model, categories) {
  const requested = [...new Set(categories)];
  if (requested.length === 0) return [];

  const rows = await model.findMany({
    where: { category: { in: requested } },
    select: { category: true },
  });

  // เปรียบเทียบแบบตรงตัว (case-sensitive) ใน JavaScript
  const found = new Set(rows.map((row) => row.category));
  return requested.filter((category) => !found.has(category));
}

export async function requireExampleValues(model, categories) {
  const missing = await findMissingExampleValues(model, categories);
  if (missing.length > 0) {
    throw new AppError(404, `Categories not found: ${missing.join(', ')}`, 'CATEGORIES_NOT_FOUND');
  }
}
