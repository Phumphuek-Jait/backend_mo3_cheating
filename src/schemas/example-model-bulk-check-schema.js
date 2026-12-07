import { z } from 'zod';
import { text } from './common-schema.js';

// ตัวอย่าง: รับชื่อ category 1–100 ค่า; ปรับตามโจทย์
export const categoriesBodySchema = z.strictObject({
  categories: z.array(text(50)).min(1).max(100),
});
