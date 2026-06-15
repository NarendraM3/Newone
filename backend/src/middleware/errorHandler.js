export function errorHandler(err, req, res, next) {
  const timestamp = new Date().toISOString();
  console.error('========================================');
  console.error(`[${timestamp}] ERROR:`, err.message);
  console.error('URL:', req.method, req.originalUrl);
  console.error('BODY:', JSON.stringify(req.body, null, 2));
  if (err.stack) console.error('STACK:', err.stack);
  if (err.statusCode) console.error('STATUS:', err.statusCode);
  if (err.code) console.error('CODE:', err.code);
  if (err.response) console.error('SMTP RESPONSE:', err.response);
  if (err.responseCode) console.error('SMTP RESPONSE CODE:', err.responseCode);
  if (err.command) console.error('SMTP COMMAND:', err.command);
  console.error('========================================');

  if (err.code === '23505') {
    const match = err.detail?.match(/Key \((.*?)\)=/) || [];
    const field = match[1] || 'field';
    return res.status(409).json({ message: `${field} already exists` });
  }

  if (err.code === '23503') {
    return res.status(400).json({ message: 'Referenced record not found' });
  }

  if (err.code === '22P02') {
    return res.status(400).json({ message: 'Invalid ID format' });
  }

  const status = err.statusCode || 500;
  const message = err.message || err.msg || 'Internal server error';
  res.status(status).json({
    success: false,
    message,
  });
}
