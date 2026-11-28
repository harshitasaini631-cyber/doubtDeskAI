import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { homeFor } from './constants.js';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import AskDoubt from './pages/AskDoubt.jsx';
import History from './pages/History.jsx';
import Bookmarks from './pages/Bookmarks.jsx';
import TeacherDashboard from './pages/TeacherDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

function Home() {
  const { user, loading } = useAuth();
  if (loading) return <p className="center muted">Loading…</p>;
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />;
}

export default function App() {
  return (
    <div className="shell">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/ask" element={<ProtectedRoute roles={['student']}><AskDoubt /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute roles={['student']}><History /></ProtectedRoute>} />
          <Route path="/bookmarks" element={<ProtectedRoute roles={['student']}><Bookmarks /></ProtectedRoute>} />
          <Route path="/teacher" element={<ProtectedRoute roles={['teacher', 'admin']}><TeacherDashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
