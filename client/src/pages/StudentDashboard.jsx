import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';

const StudentDashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const storedUser = localStorage.getItem('user');
  const currentUser = storedUser ? JSON.parse(storedUser) : null;

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data } = await API.get('/events');
        setEvents(data.data);
      } catch (err) {
        console.error("Error fetching events:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // Filter events: Registered vs Explore
  const registeredEvents = events.filter(e => 
    e.attendees?.some(a => a.user === currentUser?.id || a.user?._id === currentUser?.id)
  );
  
  const exploreEvents = events.filter(e => 
    !e.attendees?.some(a => a.user === currentUser?.id || a.user?._id === currentUser?.id)
  );

  return (
    <div style={{ padding: '0 2rem' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <h1 style={{ color: 'var(--accent-secondary)', marginBottom: '0.25rem' }}>Student Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome back, {currentUser?.name}. Discover and manage your registrations.</p>
      </div>

      {loading && <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>Loading your events...</p>}

      {!loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          
          {/* Registered Events Section */}
          <section>
            <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              🎟️ My Registered Events
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 400 }}>({registeredEvents.length})</span>
            </h2>
            {registeredEvents.length === 0 ? (
              <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
                <p style={{ color: 'var(--text-secondary)' }}>You haven't registered for any events yet.</p>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Explore the university events below to get started!</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {registeredEvents.map(event => (
                  <EventCard key={event._id} event={event} isRegistered={true} />
                ))}
              </div>
            )}
          </section>

          {/* Explore Section */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              🌟 Explore New Events
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 400 }}>({exploreEvents.length})</span>
            </h2>
            {exploreEvents.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>No new events to explore right now.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {exploreEvents.map(event => (
                  <EventCard key={event._id} event={event} isRegistered={false} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

const EventCard = ({ event, isRegistered }) => {
  return (
    <div className="glass-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {event.bannerUrl && (
        <div style={{ width: 'calc(100% + 3rem)', margin: '-1.5rem -1.5rem 1.5rem -1.5rem', height: '140px', overflow: 'hidden' }}>
          <img src={event.bannerUrl} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}
      <div style={{ flex: 1 }}>
        <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{event.title}</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {event.description}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <span>📅 {new Date(event.date).toLocaleDateString()}</span>
          <span>📍 {event.location}</span>
          {event.club && <span style={{ color: 'var(--accent-secondary)' }}>🏛️ {event.club.name}</span>}
        </div>
      </div>
      
      <div style={{ marginTop: '1.5rem' }}>
        <Link to={`/events/${event._id}`} style={{ textDecoration: 'none' }}>
          <button className={isRegistered ? "btn-outline" : "btn-primary"} style={{ width: '100%', padding: '0.7rem' }}>
            {isRegistered ? 'View Details' : 'Register Now'}
          </button>
        </Link>
      </div>
    </div>
  );
};

export default StudentDashboard;
