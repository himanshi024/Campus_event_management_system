import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api';
import Chat from '../components/Chat';

const EventDetail = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpMessage, setRsvpMessage] = useState('');

  const storedUser = localStorage.getItem('user');
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const currentUserName = currentUser?.name || 'Anonymous';

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        // Fetch all events and filter by ID (we'll add a getEvent endpoint later)
        const { data } = await API.get('/events');
        const found = data.data.find(e => e._id === id);
        setEvent(found || null);
      } catch (err) {
        console.error("Error fetching event:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleRSVP = async () => {
    if (!currentUser) {
      setRsvpMessage('Please login to RSVP for this event.');
      return;
    }
    setRsvpLoading(true);
    try {
      await API.post(`/events/${id}/rsvp`);
      setRsvpMessage("You're registered! See you there 🎉");
    } catch (err) {
      setRsvpMessage(err.response?.data?.error || 'Failed to RSVP.');
    } finally {
      setRsvpLoading(false);
    }
  };

  if (loading) return <div style={{ padding: '2rem', color: 'var(--text-secondary)' }}>Loading Event...</div>;
  if (!event) return <div style={{ padding: '2rem', color: 'var(--accent-primary)' }}>Event not found.</div>;

  return (
    <div style={{ padding: '0 2rem' }}>
      {/* Back link */}
      {event.club && (
        <Link to={`/clubs/${event.club._id}`} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', display: 'inline-block', marginBottom: '1.5rem' }}>
          ← Back to {event.club.name || 'Club'}
        </Link>
      )}

      {/* Event Header */}
      <div className="glass-panel" style={{ padding: '2.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ color: 'var(--accent-primary)', fontSize: '2rem', marginBottom: '0.75rem' }}>{event.title}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '1rem', maxWidth: '600px' }}>{event.description}</p>
            <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--accent-secondary)' }}>
                📅 {new Date(event.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
              <span style={{ color: 'var(--accent-secondary)' }}>
                🕐 {new Date(event.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </span>
              <span style={{ color: 'var(--accent-secondary)' }}>
                📍 {event.location}
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                👥 {event.attendees?.length || 0} RSVP'd
              </span>
            </div>
          </div>

          {/* RSVP Button */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
            <button
              className="btn-primary"
              onClick={handleRSVP}
              disabled={rsvpLoading}
              style={{ padding: '0.8rem 2rem', fontSize: '1rem' }}
            >
              {rsvpLoading ? 'Registering...' : '✅ RSVP for Event'}
            </button>
            {rsvpMessage && (
              <p style={{ fontSize: '0.85rem', color: rsvpMessage.includes('registered') ? '#4dff88' : '#ff4d4d' }}>
                {rsvpMessage}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main Content: Map + Chat */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'start' }}>
        {/* Left: Attendees & Info */}
        <div>
          <h2 style={{ marginBottom: '1.5rem' }}>Event Info</h2>
          <div className="glass-card" style={{ marginBottom: '1rem' }}>
            <h3 style={{ color: 'var(--accent-secondary)', marginBottom: '1rem' }}>Attendance</h3>
            <p style={{ color: 'var(--text-secondary)' }}>
              Total RSVP'd: <strong style={{ color: 'var(--text-primary)' }}>{event.attendees?.length || 0}</strong>
            </p>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              Confirmed Present: <strong style={{ color: '#4dff88' }}>
                {event.attendees?.filter(a => a.attended).length || 0}
              </strong>
            </p>
          </div>
          <div className="glass-card">
            <h3 style={{ color: 'var(--accent-secondary)', marginBottom: '0.75rem' }}>Location</h3>
            <p style={{ color: 'var(--text-secondary)' }}>{event.location}</p>
            {event.locationCoordinates?.lat && (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                {event.locationCoordinates.lat}, {event.locationCoordinates.lng}
              </p>
            )}
          </div>
        </div>

        {/* Right: Event-Specific Chat */}
        <div>
          <Chat roomId={id} currentUserName={currentUserName} />
        </div>
      </div>
    </div>
  );
};

export default EventDetail;
