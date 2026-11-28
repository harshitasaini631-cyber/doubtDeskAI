const Answer = require('../models/Answer');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/answers?status=ai_generated|verified|corrected|all  (teacher/admin review queue)
exports.listAnswers = asyncHandler(async (req, res) => {
  const status = req.query.status || 'ai_generated';
  const filter = status === 'all' ? {} : { status };
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);

  const [answers, total] = await Promise.all([
    Answer.find(filter)
      .sort('-createdAt').skip((page - 1) * limit).limit(limit)
      .populate({ path: 'doubt', select: 'title description subject topic student', populate: { path: 'student', select: 'name' } })
      .populate('verifiedBy', 'name'),
    Answer.countDocuments(filter),
  ]);
  res.json({ success: true, data: { answers, page, limit, total } });
});

// PATCH /api/answers/:id/verify  (teacher/admin) - AI answer is correct
exports.verify = asyncHandler(async (req, res) => {
  const answer = await Answer.findById(req.params.id);
  if (!answer) throw new AppError(404, 'Answer not found');

  answer.status = 'verified';
  answer.correction = undefined;
  answer.verifiedBy = req.user._id;
  answer.verifiedAt = new Date();
  await answer.save();
  await answer.populate('verifiedBy', 'name');
  res.json({ success: true, data: { answer } });
});

// PATCH /api/answers/:id/correct  (teacher/admin) body: { correction }
exports.correct = asyncHandler(async (req, res) => {
  const { correction } = req.body;
  if (!correction || !correction.trim()) throw new AppError(400, 'correction text is required');

  const answer = await Answer.findById(req.params.id);
  if (!answer) throw new AppError(404, 'Answer not found');

  answer.status = 'corrected';
  answer.correction = correction;
  answer.verifiedBy = req.user._id;
  answer.verifiedAt = new Date();
  await answer.save();
  await answer.populate('verifiedBy', 'name');
  res.json({ success: true, data: { answer } });
});
