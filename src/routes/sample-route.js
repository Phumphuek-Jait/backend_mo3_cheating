// อ่านก่อน: route นี้ใช้ schema/service ตัวอย่าง products
// ถ้าเปลี่ยนตาราง ต้องเปลี่ยน import schema/service และตรวจ params ให้ตรงชนิด ID
// ดู examples/students/student-route.js และขั้นตอนต่อเข้ากับ app ใน README.md
import { Router } from 'express';
import { apiResponse } from './api-response.js';
import * as service from '../services/example-service.js';
import { validate, requireJson } from '../middlewares/validate.js';
// เตรียมเครื่องมือที่อาจใช้เมื่อโจทย์กำหนดเพิ่มเติม
import { AppError } from '../middlewares/error-handler.js';
import { prisma } from '../configs/prisma-client.js';
import { categoriesBodySchema } from '../schemas/example-model-bulk-check-schema.js';
import { idParamsSchema } from '../schemas/common-schema.js';
import {
  createRecordSchema,
  updateRecordSchema,
  listRecordsQuerySchema,
} from '../schemas/sample-zod-schema.js';

const router = Router();
// Express 5 ส่ง error จาก async handler ไปยัง errorHandler ได้

// GET /products: query → validation → service → response
router.get('/', validate({ query: listRecordsQuerySchema }), async (req, res) => {
  const query = res.locals.input.query;
  const result = await service.listRecords(query);
  const { page, limit, totalItems } = result.pagination;
  return apiResponse(res, result.data, { page, size: limit, totalItems });
});

// GET /products/:id
router.get('/:id', validate({ params: idParamsSchema }), async (req, res) => {
  const { id } = res.locals.input.params;
  const product = await service.getRecord(id);
  return apiResponse(res, product);
});

// POST /products
router.post('/', requireJson, validate({ body: createRecordSchema }), async (req, res) => {
  const data = res.locals.input.body;
  const product = await service.createRecord(data);
  return apiResponse(res, product, null, 201);
});

// PUT /products/:id: schema ตัวอย่างกำหนด required เหมือน create
router.put('/:id', requireJson, validate({ params: idParamsSchema, body: createRecordSchema }), async (req, res) => {
  const { id } = res.locals.input.params;
  const product = await service.updateRecord(id, res.locals.input.body);
  return apiResponse(res, product);
});

// PATCH /products/:id: แก้บาง field
router.patch('/:id', requireJson, validate({ params: idParamsSchema, body: updateRecordSchema }), async (req, res) => {
  const { id } = res.locals.input.params;
  const product = await service.updateRecord(id, res.locals.input.body);
  return apiResponse(res, product);
});

// DELETE /products/:id: 204 ไม่มี body
router.delete('/:id', validate({ params: idParamsSchema }), async (req, res) => {
  const { id } = res.locals.input.params;
  await service.deleteRecord(id);
  return res.status(204).end();
});

export default router;
