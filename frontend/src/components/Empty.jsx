import { Flower } from './Doodles.jsx';

export default function Empty({ children }) {
  return (
    <div className="empty">
      <Flower size={84} className="bob" />
      <p>{children}</p>
    </div>
  );
}
