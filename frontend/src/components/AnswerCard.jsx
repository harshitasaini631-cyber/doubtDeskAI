
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import 'katex/dist/katex.min.css';

export default function AnswerCard({ answer, showBookmark = true }) {
  const { user, isBookmarked, toggleBookmark } = useAuth();
  const [busy, setBusy] = useState(false);

  if (!answer) return null;

  const onBookmark = async () => {
    setBusy(true);
    try {
      await toggleBookmark(answer._id);
    } catch (e) {
      alert(e.message);
    }
    setBusy(false);
  };

  return (
    <div className={`answer ${answer.status}`}>
      <div className="row">
        <span className="answer-label">AI answer</span>

        {answer.status === 'verified' && (
          <span className="badge ok">✔ Teacher verified</span>
        )}

        {answer.status === 'corrected' && (
          <span className="badge warn">✎ Corrected by teacher</span>
        )}

        {answer.status === 'ai_generated' && (
          <span className="badge wait">⏳ Awaiting teacher review</span>
        )}

        <div className="spacer" />

        {showBookmark && user?.role === 'student' && (
          <button
            className="btn ghost sm"
            disabled={busy}
            onClick={onBookmark}
          >
            {isBookmarked(answer._id) ? '★ Saved' : '☆ Save'}
          </button>
        )}
      </div>

      <div className="markdown-content">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
        >
          {answer.content}
        </ReactMarkdown>
      </div>

      {answer.status === 'corrected' && answer.correction && (
        <div className="correction">
          <b>Teacher's correction</b>

          <div className="markdown-content">
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeKatex]}
            >
              {answer.correction}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
