import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../store/index';
import '../App.css';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useStore();

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/personnel', label: 'Personnel' },
    { path: '/attendance', label: 'Attendance' },
    { path: '/projects', label: 'Projects' },
    { path: '/cash', label: 'Cash' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app">
      <div className="sidebar">
        <h1>Personnel Pro</h1>
        <nav className="sidebar-nav">
          {navLinks.map((link) => (
            <a
              key={link.path}
              href={link.path}
              className={`sidebar-link ${location.pathname === link.path ? 'active' : ''}`}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>

      <div className="main-content">
        <div className="header">
          <h1>Personnel Pro</h1>
          <div className="user-info">
            <span>{user?.full_name}</span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
