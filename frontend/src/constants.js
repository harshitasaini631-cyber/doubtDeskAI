export const SUBJECTS = ['Maths', 'Physics', 'Chemistry', 'Biology', 'English', 'Computer Science', 'History', 'Geography', 'Other'];

export const SUBJECT_META = {
  Maths: { emoji: '➗', color: 'var(--yellow)' },
  Physics: { emoji: '⚛️', color: 'var(--sky)' },
  Chemistry: { emoji: '🧪', color: 'var(--mint)' },
  Biology: { emoji: '🌱', color: 'var(--pink)' },
  English: { emoji: '📖', color: 'var(--lav)' },
  'Computer Science': { emoji: '💻', color: 'var(--coral-soft)' },
  History: { emoji: '🏛️', color: 'var(--sand)' },
  Geography: { emoji: '🌍', color: 'var(--sky)' },
  Other: { emoji: '✨', color: 'var(--lav)' },
};

export const subjectMeta = (s) => SUBJECT_META[s] || SUBJECT_META.Other;

export const homeFor = (role) => (role === 'admin' ? '/admin' : role === 'teacher' ? '/teacher' : '/ask');
