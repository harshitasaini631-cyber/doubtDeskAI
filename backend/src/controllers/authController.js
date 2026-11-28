const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccessToken, signRefreshToken, hashToken } = require('../utils/tokens');

async function issueTokens(user) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });
  return { accessToken, refreshToken };
}

// POST /api/auth/register  (public self-registration always creates a STUDENT)
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw new AppError(400, 'name, email and password are required');
  if (password.length < 6) throw new AppError(400, 'Password must be at least 6 characters');
  if (await User.findOne({ email: email.toLowerCase() })) throw new AppError(409, 'Email already registered');

  const user = await User.create({ name, email, password, role: 'student' });
  const tokens = await issueTokens(user);
  res.status(201).json({ success: true, data: { user, ...tokens } });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError(400, 'email and password are required');

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new AppError(401, 'Invalid email or password');

  const tokens = await issueTokens(user);
  res.json({ success: true, data: { user, ...tokens } });
});

// POST /api/auth/refresh  (rotates the refresh token)
exports.refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new AppError(400, 'refreshToken is required');

  const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  const user = await User.findById(payload.id).select('+refreshTokenHash');
  if (!user || user.refreshTokenHash !== hashToken(refreshToken)) throw new AppError(401, 'Refresh token is invalid or already used');

  const tokens = await issueTokens(user);
  res.json({ success: true, data: tokens });
});

// POST /api/auth/logout  (invalidates the stored refresh token)
exports.logout = asyncHandler(async (req, res) => {
  req.user.refreshTokenHash = undefined;
  await req.user.save({ validateBeforeSave: false });
  res.json({ success: true, message: 'Logged out' });
});

// GET /api/auth/me
exports.me = (req, res) => res.json({ success: true, data: { user: req.user } });
