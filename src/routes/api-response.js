// รูปแบบตาม starter: apiResponse(res, data, pagination, status)
// เปลี่ยน shape/status ตามข้อสอบ; error ใช้ error-handler และ validation middleware
export function apiResponse(res, data, pagination = null, status = 200) {
  if (pagination === null) {
    return res.status(status).json({ success: true, data });
  }

  // Starter ใช้ size; service ตัวอย่างใช้ limit ให้แปลงก่อนเรียก helper
  const { page, size, totalItems } = pagination;
  const totalPages = Math.ceil(totalItems / size);
  return res.status(status).json({
    success: true,
    data,
    pagination: {
      page,
      size,
      total: totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    timestamp: new Date().toISOString(),
  });
}
