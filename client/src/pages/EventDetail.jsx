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

  const fetchEvent = async () => {
    try {
      const { data } = await API.get('/events');
      const found = data.data.find(e => e._id === id);
      setEvent(found || null);
    } catch (err) {
      console.error("Error fetching event:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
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
      // Refresh event data to unlock the chat immediately!
      await fetchEvent();
    } catch (err) {
      setRsvpMessage(err.response?.data?.error || 'Failed to RSVP.');
    } finally {
      setRsvpLoading(false);
    }
  };

  // Check if user has RSVPed (Super Admin bypasses)
  const isRSVPed = currentUser?.role === 'super_admin' || event?.attendees?.some(a => {
    const attendeeId = typeof a.user === 'string' ? a.user : a.user?._id;
    return attendeeId === currentUser?._id;
  });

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

      {/* Event Header with Poster-aware Layout */}
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          
          {/* Poster Section (Instagram Size) */}
          {event.bannerUrl && (
            <div style={{ 
              flex: '0 0 320px', 
              width: '320px', 
              aspectRatio: '1 / 1', 
              borderRadius: '16px', 
              overflow: 'hidden', 
              border: '1px solid var(--glass-border)',
              boxShadow: '0 10px 30px rgba(0,0,0,0.4)'
            }}>
              <img 
                src={event.bannerUrl} 
                alt={event.title} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { e.target.parentElement.style.display = 'none'; }}
              />
            </div>
          )}

          {/* Details Section */}
          <div style={{ flex: '1', minWidth: '300px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h1 style={{ color: 'var(--accent-primary)', fontSize: '2.5rem', marginBottom: '0.5rem' }}>{event.title}</h1>
                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                  <span style={{ color: 'var(--accent-secondary)', fontSize: '0.95rem' }}>
                    📅 {new Date(event.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </span>
                  <span style={{ color: 'var(--accent-secondary)', fontSize: '0.95rem' }}>
                    🕐 {new Date(event.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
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

            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>About this event</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '1rem' }}>{event.description}</p>
              
              <div style={{ marginTop: '1.5rem', display: 'flex', gap: '2rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Location</label>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>📍 {event.location}</span>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Attendance</label>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>👥 {event.attendees?.length || 0} Registered</span>
                </div>
              </div>
            </div>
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
          <Chat 
            roomId={id} 
            currentUserName={currentUserName} 
            isMember={isRSVPed} 
            lockedMessage="Only students who have RSVPed for this event can see and participate in the live conversation."
          />
        </div>
      </div>
    </div>
  );
};

export default EventDetail;
