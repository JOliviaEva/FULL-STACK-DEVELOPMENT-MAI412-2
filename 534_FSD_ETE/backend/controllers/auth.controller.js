const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { signToken } = require('../middleware/auth');
const { check, required, minLen, maxLen, EMAIL_RE } = require('../utils/validate');
const { TAG_COLORS } = require('../utils/colors');

// POST /api/auth/register
exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  check(req.body, {
    name: [[required, 'Name is required'], [minLen(2), 'Name must be at least 2 characters'], [maxLen(50), 'Name is too long']],
    email: [[required, 'Email is required'], [(v) => EMAIL_RE.test(v), 'Please enter a valid email']],
    password: [[required, 'Password is required'], [minLen(6), 'Password must be at least 6 characters']],
  });

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({
    name: name.trim(),
    email,
    password,
    avatarColor: TAG_COLORS[Math.floor(Math.random() * TAG_COLORS.length)],
  });

  res.status(201).json({
    success: true,
    message: `Welcome to Sonora, ${user.name.split(' ')[0]}!`,
    data: { token: signToken(user), user },
  });
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const { email, password } = req.body;
  check(req.body, {
    email: [[required, 'Email is required'], [(v) => EMAIL_RE.test(v), 'Please enter a valid email']],
    password: [[required, 'Password is required']],
  });

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }

  res.json({
    success: true,
    message: `Welcome back, ${user.name.split(' ')[0]}!`,
    data: { token: signToken(user), user },
  });
};

// GET /api/auth/me
exports.me = async (req, res) => {
  res.json({ success: true, data: req.user });
};

// PUT /api/auth/me
exports.updateMe = async (req, res) => {
  check(req.body, {
    name: [[required, 'Name is required'], [minLen(2), 'Name must be at least 2 characters'], [maxLen(50), 'Name is too long']],
  });
  req.user.name = req.body.name.trim();
  await req.user.save();
  res.json({ success: true, message: 'Profile updated', data: req.user });
};
