const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

const JWT_SECRET = () => process.env.JWT_SECRET || 'sonora-dev-secret';

function signToken(user) {
  return jwt.sign({ id: user._id }, JWT_SECRET(), { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

// Protects routes: expects "Authorization: Bearer <token>"
async function protect(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new ApiError(401, 'Please log in to continue');

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET());
  } catch {
    throw new ApiError(401, 'Your session has expired. Please log in again');
  }

  const user = await User.findById(payload.id);
  if (!user) throw new ApiError(401, 'Account no longer exists');
  req.user = user;
  next();
}

module.exports = { protect, signToken };
