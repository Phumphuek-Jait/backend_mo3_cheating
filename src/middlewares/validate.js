import { z } from 'zod';
// สไลด์ใช้ 422; บางโจทย์กำหนด 400 ให้เปลี่ยน option ตาม contract
export function validate(locations, { statusCode = 400 } = {}) {
  const schema = z.object(locations);
  return async (req, res, next) => {
    try {
      const result = await schema.safeParseAsync({ body: req.body, params: req.params, query: req.query });
      if (!result.success) return res.status(statusCode).json({
        success: false, code: 'VALIDATION_FAILED',
        errors: result.error.issues.map(({ path, message }) => ({ field: path.join('.'), message })),
      });
      res.locals.input = result.data;
      return next();
    } catch (err) { return next(err); }
  };
}
export function requireJson(req, res, next) {
  // req.is() คืน null เมื่อไม่มี body; ตรวจ header เพื่อให้ body ว่างไปถึง validation
  const contentType = req.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') return res.status(415).json({ success: false, error: { code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Expected application/json' } });
  return next();
}
