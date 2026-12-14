export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({error: {code: 'REQUEST_TOO_LARGE', message: 'Nội dung yêu cầu vượt giới hạn cho phép.'}});
  }
  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({error: {code: 'INVALID_JSON', message: 'Nội dung JSON không hợp lệ.'}});
  }
  res.status(500).json({error: {code: 'INTERNAL_SERVER_ERROR', message: 'Máy chủ chưa thể xử lý yêu cầu.'}});
}
