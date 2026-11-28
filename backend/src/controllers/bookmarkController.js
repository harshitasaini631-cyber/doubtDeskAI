const User = require('../models/User');
const Answer = require('../models/Answer');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/bookmarks/:answerId
exports.add = asyncHandler(async (req, res) => {
  if (!(await Answer.exists({ _id: req.params.answerId }))) throw new AppError(404, 'Answer not found');
  await User.updateOne({ _id: req.user._id }, { $addToSet: { bookmarks: req.params.answerId } });
  res.status(201).json({ success: true, message: 'Bookmarked' });
});

// DELETE /api/bookmarks/:answerId
exports.remove = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $pull: { bookmarks: req.params.answerId } });
  res.json({ success: true, message: 'Bookmark removed' });
});

// GET /api/bookmarks
exports.list = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'bookmarks',
    populate: { path: 'doubt', select: 'title subject topic' },
  });
  res.json({ success: true, data: { bookmarks: user.bookmarks } });
});
