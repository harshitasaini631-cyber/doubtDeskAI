const User = require('../models/User');
const Doubt = require('../models/Doubt');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/reports/top-topics?limit=10&subject=Maths&days=30
// Aggregation: group doubts by topic, count them, and count how many answers are teacher verified.
exports.topTopics = asyncHandler(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);
  const match = {};
  if (req.query.subject) match.subject = req.query.subject;
  if (req.query.days) match.createdAt = { $gte: new Date(Date.now() - parseInt(req.query.days) * 86400000) };

  const topics = await Doubt.aggregate([
    { $match: match },
    { $lookup: { from: 'answers', localField: 'answer', foreignField: '_id', as: 'ans' } },
    {
      $group: {
        _id: '$topic',
        count: { $sum: 1 },
        subjects: { $addToSet: '$subject' },
        lastAsked: { $max: '$createdAt' },
        verifiedCount: {
          $sum: {
            $cond: [{ $in: [{ $ifNull: [{ $arrayElemAt: ['$ans.status', 0] }, 'none'] }, ['verified', 'corrected']] }, 1, 0],
          },
        },
      },
    },
    { $sort: { count: -1, lastAsked: -1 } },
    { $limit: limit },
    { $project: { _id: 0, topic: '$_id', count: 1, subjects: 1, verifiedCount: 1, lastAsked: 1 } },
  ]);

  res.json({ success: true, data: { topics } });
});

// GET /api/admin/users?role=teacher
exports.listUsers = asyncHandler(async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  const users = await User.find(filter).sort('-createdAt');
  res.json({ success: true, data: { users } });
});

// PATCH /api/admin/users/:id/role   body: { role }
exports.updateRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['student', 'teacher', 'admin'].includes(role)) throw new AppError(400, 'role must be student, teacher or admin');
  if (req.params.id === String(req.user._id)) throw new AppError(400, 'You cannot change your own role');

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true });
  if (!user) throw new AppError(404, 'User not found');
  res.json({ success: true, data: { user } });
});
