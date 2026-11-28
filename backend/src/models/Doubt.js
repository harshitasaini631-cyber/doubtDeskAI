const mongoose = require('mongoose');

const SUBJECTS = ['Maths', 'Physics', 'Chemistry', 'Biology', 'English', 'Computer Science', 'History', 'Geography', 'Other'];

const doubtSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subject: { type: String, enum: SUBJECTS, required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    // used by the admin "most asked topics" report (falls back to the title)
    topic: { type: String, trim: true, lowercase: true, maxlength: 100 },
    aiStatus: { type: String, enum: ['pending', 'answered', 'failed'], default: 'pending' },
    answer: { type: mongoose.Schema.Types.ObjectId, ref: 'Answer' },
  },
  { timestamps: true }
);

doubtSchema.pre('validate', function (next) {
  this.topic = (this.topic || this.title || '').trim().toLowerCase();
  next();
});

doubtSchema.index({ topic: 1 });

module.exports = mongoose.model('Doubt', doubtSchema);
module.exports.SUBJECTS = SUBJECTS;
