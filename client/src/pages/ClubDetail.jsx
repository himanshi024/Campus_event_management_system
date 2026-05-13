import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api';
import Chat from '../components/Chat';

const ClubDetail = () => {
  const { id } = useParams();
  const [club, setClub] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Read the logged-in user's name from localStorage
  const storedUser = localStorage.getItem('user');
  const currentUserName = storedUser ? JSON.parse(storedUser).name : 'Anonymous';

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch actual club data from MongoDB
        const [clubRes, eventsRes] = await Promise.all([
          API.get(`/clubs/${id}`),
          API.get(`/events?clubId=${id}`)
        ]);
        setClub(clubRes.data.data);
        setEvents(eventsRes.data.data);
      } catch (err) {
        console.error("Error fetching club data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div style={{ padding: '2rem', color: 'var(--text-secondary)' }}>Loading Club Info...</div>;
  if (!club) return <div style={{ padding: '2rem', color: 'var(--accent-primary)' }}>Club not found.</div>;

  return (
    <div style={{ padding: '0 2rem' }}>
      {/* Club Header */}
      <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: 'var(--accent-primary)', fontSize: '2.5rem', marginBottom: '1rem' }}>{club.name}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>{club.description}</p>
        {club.contactEmail && (
          <p style={{ marginTop: '1rem', color: 'var(--accent-secondary)' }}>Contact: {club.contactEmail}</p>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'start' }}>
        {/* Left Column: Events */}
        <div>
          <h2 style={{ marginBottom: '1.5rem' }}>Upcoming Club Events</h2>
          {events.length === 0 ? (
            <div className="glass-card">
              <p style={{ color: 'var(--text-secondary)' }}>No events scheduled yet. Check back soon!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {events.map(event => (
                <Link key={event._id} to={`/events/${event._id}`} style={{ textDecoration: 'none' }}>
                  <div className="glass-card" style={{ cursor: 'pointer' }}>
                    <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{event.title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                      {event.description?.substring(0, 80)}...
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--accent-secondary)' }}>
                      <span>📅 {new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      <span>📍 {event.location}</span>
                    </div>
                    <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 500 }}>
                      View Details & Chat →
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Club-Wide Chat */}
        <div>
          <Chat roomId={id} currentUserName={currentUserName} />
        </div>
      </div>
    </div>
  );
};

export default ClubDetail;
