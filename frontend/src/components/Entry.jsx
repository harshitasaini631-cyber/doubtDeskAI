import { subjectMeta } from '../constants.js';

// A doubt row: coloured subject tile + title, with any content below
export default function Entry({ subject, title, sub, children }) {
  const m = subjectMeta(subject);
  return (
    <article className="entry">
      <div className="entry-head">
        <div className="emoji-tile" style={{ background: m.color }}>{m.emoji}</div>
        <div>
          <h3 className="display sm">{title}</h3>
          <p className="muted small">{subject}{sub ? ` · ${sub}` : ''}</p>
        </div>
      </div>
      {children}
    </article>
  );
}
