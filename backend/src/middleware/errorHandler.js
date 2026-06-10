export function errorHandler(err, req, res, next) {
  console.error('Error:', err.message);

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
  res.status(status).json({
    message: err.message || 'Internal server error',
  });
}
