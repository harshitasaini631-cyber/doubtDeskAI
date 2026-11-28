import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Sun } from './Doodles.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="nav">
      <Link to="/" className="brand">
        <Sun size={36} />
        <span>Doubt<em>Desk</em></span>
      </Link>

      {user && (
        <nav className="nav-pill">
          {user.role === 'student' && (
            <>
              <NavLink to="/ask">Ask</NavLink>
              <NavLink to="/history">History</NavLink>
              <NavLink to="/bookmarks">Bookmarks</NavLink>
            </>
          )}
          {(user.role === 'teacher' || user.role === 'admin') && <NavLink to="/teacher">Review</NavLink>}
          {user.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        </nav>
      )}

      <div className="nav-right">
        {user ? (
          <>
            <span className="who"><b>{user.name}</b><small>{user.role}</small></span>
            <button className="btn dark" onClick={onLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link className="btn ghost" to="/login">Login</Link>
            <Link className="btn dark" to="/register">Register</Link>
          </>
        )}
      </div>
    </header>
  );
}
