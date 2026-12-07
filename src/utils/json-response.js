// JSON.stringify / Express ไม่รองรับ BigInt โดยตรง: ส่งเป็น string ไม่เสียความแม่นยำ
export function jsonReplacer(_key, value) {
  return typeof value === 'bigint' ? value.toString() : value;
}

// Bytes ของ Prisma เป็น Uint8Array; ต้องเลือก format ส่งกลับตามโจทย์
export function bytesToBase64(bytes) {
  return Buffer.from(bytes).toString('base64');
}
