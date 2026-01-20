import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import Login from '@/pages/Login';
import StudentDashboard from '@/pages/student/Dashboard';
import CourseLearning from '@/pages/student/CourseLearning';
import QuizPage from '@/pages/student/QuizPage';
import AdminDashboard from '@/pages/admin/Dashboard';
import UserManagement from '@/pages/admin/UserManagement';
import ContentManagement from '@/pages/admin/ContentManagement';
import ChatBot from '@/components/ChatBot';
import '@/App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <div className="App">
        <Routes>
          <Route path="/login" element={
            user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} /> : <Login setUser={setUser} />
          } />
          <Route path="/dashboard" element={
            user && user.role === 'student' ? <StudentDashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" />
          } />
          <Route path="/course/:courseId" element={
            user && user.role === 'student' ? <CourseLearning user={user} onLogout={handleLogout} /> : <Navigate to="/login" />
          } />
          <Route path="/quiz/:quizId" element={
            user && user.role === 'student' ? <QuizPage user={user} onLogout={handleLogout} /> : <Navigate to="/login" />
          } />
          <Route path="/admin" element={
            user && user.role === 'admin' ? <AdminDashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" />
          } />
          <Route path="/admin/users" element={
            user && user.role === 'admin' ? <UserManagement user={user} onLogout={handleLogout} /> : <Navigate to="/login" />
          } />
          <Route path="/admin/content" element={
            user && user.role === 'admin' ? <ContentManagement user={user} onLogout={handleLogout} /> : <Navigate to="/login" />
          } />
          <Route path="/" element={<Navigate to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login'} />} />
        </Routes>
        {user && user.role === 'student' && <ChatBot />}
        <Toaster position="top-right" />
      </div>
    </BrowserRouter>
  );
}

export default App;