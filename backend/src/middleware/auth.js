const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Verifies the access token and attaches req.user
exports.authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) throw new AppError(401, 'Access token missing');

  const payload = jwt.verify(header.split(' ')[1], process.env.JWT_ACCESS_SECRET);
  const user = await User.findById(payload.id);
  if (!user) throw new AppError(401, 'User no longer exists');

  req.user = user;
  next();
});

// RBAC: authorize('teacher', 'admin')
exports.authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError(403, `Access denied. Required role: ${roles.join(' or ')}`));
  }
  next();
};
