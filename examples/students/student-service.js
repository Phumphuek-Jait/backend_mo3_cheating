// db เป็น Prisma Client ที่ส่งมาจาก app / route
// ในข้อสอบ: เปลี่ยน db.students และชื่อ fields ให้ตรง schema จริง
import { AppError } from '../../src/middlewares/error-handler.js';

export async function listStudents(db, { name, page, limit }) {
  const where = {};
  if (name !== undefined) where.name = { contains: name };

  const [data, totalItems] = await Promise.all([
    db.students.findMany({
      where,
      select: { id: true, name: true, joinedAt: true },
      orderBy: { id: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.students.count({ where }),
  ]);
  return { data, page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) };
}

export async function getStudent(db, id) {
  const student = await db.students.findUnique({ where: { id } });
  if (!student) throw new AppError(404, 'Student not found', 'NOT_FOUND');
  return student;
}

export async function createStudent(db, data) {
  // สมมติโจทย์บอกว่าห้ามชื่อซ้ำ แม้ name จะไม่ได้เป็น unique ใน schema
  const existing = await db.students.findFirst({ where: { name: data.name } });
  if (existing) throw new AppError(409, 'Name already exists', 'NAME_CONFLICT');
  return db.students.create({ data });
}
