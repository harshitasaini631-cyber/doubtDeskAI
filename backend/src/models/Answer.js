const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    doubt: { type: mongoose.Schema.Types.ObjectId, ref: 'Doubt', required: true, unique: true },
    content: { type: String, required: true },
    aiModel: { type: String },
    // ai_generated -> verified (teacher agrees) | corrected (teacher wrote a correction)
    status: { type: String, enum: ['ai_generated', 'verified', 'corrected'], default: 'ai_generated', index: true },
    correction: { type: String, trim: true },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: { type: Date },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Unique twist: the "Teacher verified" badge
answerSchema.virtual('teacherVerified').get(function () {
  return this.status === 'verified' || this.status === 'corrected';
});

module.exports = mongoose.model('Answer', answerSchema);
