const Doubt = require('../models/Doubt');
const Answer = require('../models/Answer');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { generateAnswer } = require('../services/aiService');

// Calls AI, saves the Answer and links it to the doubt. On failure the doubt is kept with aiStatus=failed.
async function answerWithAI(doubt) {
  try {
    const { content, model } = await generateAnswer(doubt);
    const answer = await Answer.create({ doubt: doubt._id, content, aiModel: model });
    doubt.answer = answer._id;
    doubt.aiStatus = 'answered';
    await doubt.save();
  } catch (err) {
    doubt.aiStatus = 'failed';
    await doubt.save();
    err.extra = { ...(err.extra || {}), doubtId: doubt._id, hint: `Doubt saved. Retry with POST /api/doubts/${doubt._id}/retry` };
    throw err;
  }
}

// POST /api/doubts  (student)
exports.createDoubt = asyncHandler(async (req, res) => {
  const { subject, title, description, topic } = req.body;
  if (!subject || !title || !description) throw new AppError(400, 'subject, title and description are required');

  const doubt = await Doubt.create({ student: req.user._id, subject, title, description, topic });
  await answerWithAI(doubt);
  await doubt.populate('answer');
  res.status(201).json({ success: true, data: { doubt } });
});

// POST /api/doubts/:id/retry  (student, only if the AI call failed earlier)
exports.retryAI = asyncHandler(async (req, res) => {
  const doubt = await Doubt.findById(req.params.id);
  if (!doubt) throw new AppError(404, 'Doubt not found');
  if (!doubt.student.equals(req.user._id)) throw new AppError(403, 'Not your doubt');
  if (doubt.aiStatus !== 'failed') throw new AppError(400, 'Only doubts with a failed AI answer can be retried');

  await answerWithAI(doubt);
  await doubt.populate('answer');
  res.json({ success: true, data: { doubt } });
});

// GET /api/doubts/my?subject=Maths&page=1&limit=10  (student history)
exports.myDoubts = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);
  const filter = { student: req.user._id };
  if (req.query.subject) filter.subject = req.query.subject;

  const [doubts, total] = await Promise.all([
    Doubt.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(limit).populate('answer'),
    Doubt.countDocuments(filter),
  ]);
  res.json({ success: true, data: { doubts, page, limit, total, pages: Math.ceil(total / limit) } });
});

// GET /api/doubts/:id  (owner, teacher or admin)
exports.getDoubt = asyncHandler(async (req, res) => {
  const doubt = await Doubt.findById(req.params.id).populate('student', 'name email').populate('answer');
  if (!doubt) throw new AppError(404, 'Doubt not found');
  if (req.user.role === 'student' && !doubt.student._id.equals(req.user._id)) throw new AppError(403, 'Not your doubt');
  res.json({ success: true, data: { doubt } });
});
