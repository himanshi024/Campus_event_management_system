import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';

const Home = () => {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Read logged-in user from localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  useEffect(() => {
    // Fetch real clubs from MongoDB when the page loads!
    const fetchClubs = async () => {
      try {
        const { data } = await API.get('/clubs');
        setClubs(data.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Could not load clubs. Is the backend running?');
        setLoading(false);
      }
    };

    fetchClubs();
  }, []);

  return (
    <div style={{ padding: '0 2rem' }}>
      
      <section className="glass-panel" style={{ padding: '2rem', marginBottom: '3rem' }}>
        <h2 style={{ marginBottom: '1.5rem', color: 'var(--accent-secondary)' }}>
          {user ? `Hi, ${user.name} 👋` : 'Welcome to GatherX 👋'}
        </h2>
        
        <h3 style={{ marginBottom: '1rem' }}>List of all university clubs...</h3>
        
        {loading && <p style={{ color: 'var(--text-secondary)' }}>Loading clubs from database...</p>}
        {error && <p style={{ color: 'var(--accent-primary)' }}>{error}</p>}
        
        {!loading && !error && (
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {clubs.length === 0 ? (
               <p style={{ color: 'var(--text-secondary)' }}>No clubs found in the database yet!</p>
            ) : (
               clubs.map(club => (
                 <Link to={`/clubs/${club._id}`} key={club._id} style={{ textDecoration: 'none', flex: '1 1 200px' }}>
                   <div className="glass-card" style={{ textAlign: 'center', cursor: 'pointer', height: '100%' }}>
                      <h4>{club.name}</h4>
                   </div>
                 </Link>
               ))
            )}
          </div>
        )}
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
         <div className="glass-card">
           <h3 style={{ color: 'var(--accent-primary)', marginBottom: '1rem' }}>Registered Events</h3>
           <p style={{ color: 'var(--text-secondary)' }}>Events student has registered for and are ongoing...</p>
         </div>
         <div className="glass-card">
           <h3 style={{ color: 'var(--accent-secondary)', marginBottom: '1rem' }}>Latest Open Registrations</h3>
           <p style={{ color: 'var(--text-secondary)' }}>Discover new events across the university.</p>
         </div>
         <div className="glass-card">
            <h3>GatherX AI Chatbot</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Ask recommendations on registrations and event-related doubts!</p>
            <input type="text" className="input-field" placeholder="Ask something..." style={{ marginTop: '1rem', marginBottom: 0 }} />
         </div>
      </div>
    </div>
  );
};

export default Home;
