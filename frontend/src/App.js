import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import BlogList from './components/BlogList';
import BlogDetail from './components/BlogDetail';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import PostEditor from './components/PostEditor';
import ProfilePage from './components/ProfilePage';
import AdminPage from './components/AdminPage';
import Sidebar from './components/Sidebar';

function Home({ user }) {
  return (
    <main className="page-content">
      <section className="hero-section">
        <h1>TechVerse</h1>
        <p>Discover trending tech blogs, follow authors, and join the conversation.</p>
      </section>
      <div className="home-grid">
        <div className="main-column">
          <BlogList user={user} />
          {user && <p className="welcome-message">Welcome back, {user.name}! Create a new story in the editor.</p>}
        </div>
        <Sidebar />
      </div>
    </main>
  );
}

function Unauthorized() {
  return (
    <main>
      <section>
        <h1>Access denied</h1>
        <p>You do not have permission to view this page. Please log in with an admin account.</p>
      </section>
    </main>
  );
}

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = window.localStorage.getItem('techverseUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    window.localStorage.setItem('techverseUser', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    window.localStorage.removeItem('techverseUser');
  };

  return (
    <BrowserRouter>
      <header className="app-header">
        <nav className="app-nav">
          <Link to="/">Home</Link>
          <Link to="/editor">Write</Link>
          <Link to="/profile">Profile</Link>
          {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
          {user ? (
            <>
              <span className="user-role">{user.name} ({user.role})</span>
              <button type="button" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Home user={user} />} />
        <Route path="/login" element={<LoginForm onLogin={handleLogin} />} />
        <Route path="/register" element={<RegisterForm />} />
        <Route path="/editor" element={<PostEditor user={user} />} />
        <Route path="/editor/:id" element={<PostEditor user={user} />} />
        <Route path="/post/:id" element={<BlogDetail user={user} />} />
        <Route path="/profile" element={<ProfilePage user={user} />} />
        <Route path="/admin" element={user?.role === 'admin' ? <AdminPage user={user} /> : <Unauthorized />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
