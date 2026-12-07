import { z } from 'zod';
const MAX_BIGINT = 9223372036854775807n;
// MySQL signed BIGINT; use string for IDs beyond JS safe integer range.
export const idSchema = z.union([
  z.string().regex(/^[1-9]\d*$/).max(19),
  z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
]).transform(v => BigInt(v)).refine(v => v <= MAX_BIGINT, 'ID exceeds BIGINT range');
export const idParamsSchema = z.strictObject({ id: idSchema });
export const text = (max, min = 1) => z.string().trim().min(min).max(max);
// Same wire format as the example: decimal price is a string, not a JSON number.
// Keep a decimal string to avoid unnecessary floating point conversion.
export const priceSchema = z.string().regex(/^(0|[1-9]\d{0,7})(\.\d{1,2})?$/, 'Use 0–99999999.99 with at most 2 decimal places');
const queryInt = (max) => z.string().regex(/^[1-9]\d*$/).max(10)
  .transform(Number).pipe(z.number().int().min(1).max(max));
export const paginationFields = { page: queryInt(1000000).default(1), limit: queryInt(50).default(10) };
export const booleanQuery = z.enum(['true', 'false']).transform(v => v === 'true');
export const dateSchema = z.iso.date().transform(v => new Date(`${v}T00:00:00.000Z`));
export const nonEmptyPatch = schema => schema.partial().refine(
  data => Object.values(data).some(value => value !== undefined),
  { message: 'At least one field is required' },
);
