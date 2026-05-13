import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';

const Home = () => {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { role: 'assistant', content: "Hello! I'm your GatherX assistant. Ask me about clubs or upcoming events!" }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    // Read logged-in user from localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
    
    // Fetch real clubs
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

    // Fetch latest events
    const fetchEvents = async () => {
      try {
        const { data } = await API.get('/events');
        setEvents(data.data.slice(0, 4)); // Show only latest 4
      } catch (err) {
        console.error("Error fetching events:", err);
      } finally {
        setEventsLoading(false);
      }
    };

    fetchClubs();
    fetchEvents();
  }, []);

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userMsg = chatMessage;
    setChatMessage('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    setChatLoading(true);

    try {
      const { data } = await API.post('/chatbot', { message: userMsg });
      setChatHistory(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div style={{ padding: '0 2rem' }}>
      
      <section className="glass-panel" style={{ padding: '2rem', marginBottom: '3rem' }}>
        <h2 style={{ marginBottom: '1.5rem', color: 'var(--accent-secondary)' }}>
          {user ? `Hi, ${user.name}` : 'Welcome to GatherX 👋'}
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
                   <div className="glass-card" style={{ textAlign: 'center', cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                      {club.logoUrl ? (
                        <img 
                          src={club.logoUrl} 
                          alt={club.name} 
                          style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover' }}
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      ) : (
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                          🏛️
                        </div>
                      )}
                      <h4 className="card-title">{club.name}</h4>
                   </div>
                 </Link>
               ))
            )}
          </div>
        )}
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
         <div className="glass-card home-feature-card">
           <h3 style={{ color: 'var(--accent-primary)', marginBottom: '1rem' }}>Registered Events</h3>
           <p style={{ color: 'var(--text-secondary)' }}>Events student has registered for and are ongoing...</p>
           {/* Future: Add list of registered events here */}
         </div>
         <div className="glass-card home-feature-card">
           <h3 style={{ color: 'var(--accent-secondary)', marginBottom: '1rem' }}>Latest Open Registrations</h3>
           {eventsLoading ? (
             <p style={{ color: 'var(--text-secondary)' }}>Loading events...</p>
           ) : events.length === 0 ? (
             <p style={{ color: 'var(--text-secondary)' }}>No upcoming events.</p>
           ) : (
             <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
               {events.map(event => (
                 <Link key={event._id} to={`/events/${event._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                   <div style={{ padding: '0.5rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)' }}>
                     <h4 style={{ fontSize: '0.9rem' }}>{event.title}</h4>
                     <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{event.location} • {new Date(event.date).toLocaleDateString()}</p>
                   </div>
                 </Link>
               ))}
             </div>
           )}
         </div>
         <div className="glass-card home-feature-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <h3>GatherX AI Assistant 🤖</h3>
            <div style={{ flex: 1, overflowY: 'auto', margin: '1rem 0', display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '200px', paddingRight: '0.5rem' }}>
              {chatHistory.map((msg, i) => (
                <div key={i} style={{ 
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  background: msg.role === 'user' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)',
                  padding: '0.6rem 0.9rem',
                  borderRadius: msg.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                  fontSize: '0.85rem',
                  maxWidth: '85%',
                  color: '#fff',
                  border: msg.role === 'assistant' ? '1px solid var(--glass-border)' : 'none'
                }}>
                  {msg.content}
                </div>
              ))}
              {chatLoading && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Assistant is thinking...</p>}
            </div>
            <form onSubmit={handleChatSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Ask a question..." 
                style={{ marginBottom: 0, fontSize: '0.85rem' }} 
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
              />
              <button type="submit" className="btn-primary" style={{ padding: '0 1rem' }} disabled={chatLoading}>
                Go
              </button>
            </form>
         </div>

      </div>
    </div>
  );
};

export default Home;
