import { z } from 'zod';
import { text, paginationFields, booleanQuery, nonEmptyPatch } from './common-schema.js';
// เงื่อนไข URL เป็น policy ตัวอย่าง ปรับตามโจทย์
const website = z.string().trim().max(255).url().refine(value => {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}, 'Website must use HTTP or HTTPS');
export const createRelatedRecordSchema = z.strictObject({
  name: text(100),
  countryOfOrigin: text(100),
  website: website.nullable().optional(),
  isActive: z.boolean().optional(),
});
export const updateRelatedRecordSchema = nonEmptyPatch(createRelatedRecordSchema);
export const listRelatedRecordsQuerySchema = z.strictObject({
  ...paginationFields,
  name: text(100).optional(),
  countryOfOrigin: text(100).optional(),
  isActive: booleanQuery.optional(),
});
