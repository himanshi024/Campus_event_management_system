import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation(); // Re-render navbar when route changes
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check localStorage for logged-in user on every route change
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      setUser(null);
    }
  }, [location]); // Re-check whenever the user navigates

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  const isAdmin = user && (user.role === 'club_admin' || user.role === 'super_admin');
  const isSuperAdmin = user && user.role === 'super_admin';

  return (
    <nav className="glass-panel" style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      padding: '1rem 2rem', 
      marginBottom: '2rem',
      position: 'sticky',
      top: '1rem',
      zIndex: 1000
    }}>
      <Link to="/" style={{ textDecoration: 'none' }}>
        <h1 style={{ color: 'var(--accent-primary)', margin: 0, fontSize: '1.5rem' }}>GatherX</h1>
      </Link>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {user ? (
          <>
            {/* Logged-in user sees their name */}
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Hi, {user.name}
            </span>
            
            {/* If student, show single dashboard link */}
            {user.role === 'student' && (
              <Link to="/dashboard">
                <button className="btn-outline">My Dashboard</button>
              </Link>
            )}

            {/* If admin, show both dashboards as requested */}
            {isAdmin && (
              <>
                <Link to="/dashboard">
                  <button className="btn-outline">Admin Panel</button>
                </Link>
                <Link to="/student-dashboard">
                  <button className="btn-outline" style={{ borderColor: 'var(--accent-secondary)', color: 'var(--accent-secondary)' }}>Student View</button>
                </Link>
              </>
            )}

            {/* Only admins see Create Event */}
            {isAdmin && (
              <Link to="/create-event" style={{ color: 'var(--accent-secondary)', textDecoration: 'none', fontWeight: 500 }}>
                + Event
              </Link>
            )}
            
            {/* Only super_admin sees Create Club */}
            {isSuperAdmin && (
              <Link to="/create-club" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 500 }}>
                + Club
              </Link>
            )}
            <button onClick={handleLogout} className="btn-primary" style={{ background: 'transparent', border: '1px solid var(--accent-primary)', color: 'var(--accent-primary)' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            {/* Not logged in */}
            <Link to="/login" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
              Login
            </Link>
            <Link to="/register">
               <button className="btn-primary">Register</button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
