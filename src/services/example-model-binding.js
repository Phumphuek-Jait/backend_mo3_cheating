// จุดที่ 1: เปลี่ยน products และ brands ให้ตรงชื่อ model ใน Prisma Client
// ตัวอย่าง: ถ้า schema เป็น students และ departments ให้ใช้ db.students / db.departments
// ถ้าไม่มี relation ไม่จำเป็นต้องใช้ relatedModel แต่ต้องลบการตรวจ relation ใน service ด้วย
export function getExampleModels(db) {
  return {
    model: db.products,
    relatedModel: db.brands,
  };
}
