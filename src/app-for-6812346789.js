import express from 'express';
import sampleRoute from './routes/sample-route.js';
import { errorHandler, notFound } from './middlewares/error-handler.js';

// TODO สอบ: เปลี่ยนเลขนี้และชื่อไฟล์ app ให้ตรงรหัสนักศึกษาของคุณ
const STUDENT_ID = '6812346789';
const app = express();
app.use(express.json({ limit: '1mb' }));

// BigInt ส่ง JSON เป็น string เพื่อไม่สูญเสียความแม่นยำ
app.set('json replacer', (_key, value) => typeof value === 'bigint' ? value.toString() : value);

// แก้ /api/products ให้ตรง URL ที่โจทย์กำหนด
app.use('/api/products', sampleRoute);
app.use(notFound);
app.use(errorHandler); // ต้องอยู่หลัง routes

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
    console.log(`Final Exam API for ${STUDENT_ID} listening on port 3000`)
    console.log('Server is already in use. ...');
    console.log('----------------------------------------------');
});
