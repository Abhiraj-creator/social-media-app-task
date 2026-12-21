export function errorHandler(error, _req, res, _next) {
  console.error(error);
  if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists' });
  if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid identifier' });
  res.status(error.status || 500).json({ message: error.status ? error.message : 'Something went wrong' });
}
