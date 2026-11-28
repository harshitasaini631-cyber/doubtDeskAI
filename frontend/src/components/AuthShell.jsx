import { Sun, Flower, Burst, Sparkle } from './Doodles.jsx';

// Two-column hero used on Login and Register
export default function AuthShell({ kicker, title, lead, children }) {
  return (
    <section className="split">
      <div className="hero-copy">
        <span className="note"><Sparkle size={14} color="var(--coral)" /> {kicker}</span>
        <h1 className="display xl">{title}</h1>
        <p className="lead">{lead}</p>
        <div className="tiles">
          <div className="tile sky"><Sun size={104} className="bob" /></div>
          <div className="tile pink"><Flower size={128} petal="#fff" center="#E4533A" className="bob d2" /></div>
          <div className="tile coral"><Burst size={104} className="bob d3" /></div>
        </div>
      </div>
      <div className="auth-side">{children}</div>
    </section>
  );
}
