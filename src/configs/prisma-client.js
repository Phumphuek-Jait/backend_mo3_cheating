import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.ts';

// ตาม starter: runtime ใช้ DB_* ส่วน Prisma CLI ใช้ DATABASE_URL
// ทั้งสองชุดใน .env ต้องชี้ฐานข้อมูลเดียวกัน
const { DB_HOST, DB_PORT = '3306', DB_USER, DB_PASSWORD, DB_NAME } = process.env;
if (!DB_HOST || !DB_USER || DB_PASSWORD === undefined || !DB_NAME) {
  throw new Error('Set DB_HOST, DB_USER, DB_PASSWORD and DB_NAME in .env');
}
const port = Number(DB_PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('DB_PORT must be a valid port');
const adapter = new PrismaMariaDb({
  host: DB_HOST,
  port,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  connectionLimit: 5,
});
export const prisma = new PrismaClient({ adapter });
