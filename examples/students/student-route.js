import { Router } from 'express';
import { validate, requireJson } from '../../src/middlewares/validate.js';
import { createStudentSchema, studentIdSchema, studentQuerySchema } from './student-schema.js';
import { listStudents, getStudent, createStudent } from './student-service.js';

// รับ prisma จาก app: createStudentRouter(prisma)
export function createStudentRouter(db) {
  const router = Router();

  router.get('/', validate({ query: studentQuerySchema }), async (req, res) => {
    const result = await listStudents(db, res.locals.input.query);
    return res.json(result);
  });

  router.get('/:id', validate({ params: studentIdSchema }), async (req, res) => {
    const student = await getStudent(db, res.locals.input.params.id);
    return res.json(student);
  });

  router.post('/', requireJson, validate({ body: createStudentSchema }), async (req, res) => {
    const student = await createStudent(db, res.locals.input.body);
    return res.status(201).json(student);
  });

  return router;
}
