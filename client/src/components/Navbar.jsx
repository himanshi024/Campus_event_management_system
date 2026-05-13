import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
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
         <Link to="/dashboard">
            <button className="btn-outline">My Dashboard</button>
         </Link>
         <Link to="/create-event" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
            + Create Event
         </Link>
         <Link to="/login" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
            Login
         </Link>
         <Link to="/register">
            <button className="btn-primary">Register</button>
         </Link>
      </div>
    </nav>
  );
};

export default Navbar;
