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

  const [joining, setJoining] = useState(false);
  const [joinStatus, setJoinStatus] = useState('');

  // Get current user ID to check membership (Handling populated objects)
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  
  const isMember = currentUser?.role === 'super_admin' || club?.members?.some(m => 
    (typeof m === 'string' ? m : m._id) === currentUser?._id
  );
  
  const isPending = club?.pendingMembers?.some(m => 
    (typeof m === 'string' ? m : m._id) === currentUser?._id
  ) && currentUser?.role !== 'super_admin';

  const handleJoinClub = async () => {
    setJoining(true);
    try {
      await API.post(`/clubs/${id}/join`);
      setJoinStatus('success');
      // Refresh club data to show "Pending" or "Member" status
      const { data } = await API.get(`/clubs/${id}`);
      setClub(data.data);
    } catch (err) {
      setJoinStatus(err.response?.data?.error || 'Failed to join');
    } finally {
      setJoining(false);
    }
  };

  if (loading) return <div style={{ padding: '2rem', color: 'var(--text-secondary)' }}>Loading Club Info...</div>;
  if (!club) return <div style={{ padding: '2rem', color: 'var(--accent-primary)' }}>Club not found.</div>;

  return (
    <div style={{ padding: '0 2rem' }}>
      {/* Club Header */}
      <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', marginBottom: '2rem', position: 'relative' }}>
        
        {/* Join Button (Floating Top Right) */}
        <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }}>
          {isMember ? (
            <span style={{ padding: '0.6rem 1.2rem', background: 'rgba(77,255,136,0.1)', color: '#4dff88', border: '1px solid #4dff88', borderRadius: '24px', fontSize: '0.9rem', fontWeight: 600 }}>
              ✓ Member
            </span>
          ) : isPending ? (
            <span style={{ padding: '0.6rem 1.2rem', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', border: '1px solid var(--glass-border)', borderRadius: '24px', fontSize: '0.9rem', fontWeight: 500 }}>
              ⌛ Pending Approval
            </span>
          ) : (
            <button 
              className="btn-primary" 
              onClick={handleJoinClub} 
              disabled={joining}
              style={{ borderRadius: '24px', padding: '0.6rem 1.5rem' }}
            >
              {joining ? 'Requesting...' : '+ Join Club'}
            </button>
          )}
          {joinStatus && joinStatus !== 'success' && <p style={{ color: '#ff4d4d', fontSize: '0.75rem', marginTop: '0.5rem' }}>{joinStatus}</p>}
        </div>

        {club.logoUrl && (
          <div style={{ width: '120px', height: '120px', margin: '0 auto 1.5rem', borderRadius: '50%', overflow: 'hidden', border: '3px solid var(--accent-primary)' }}>
            <img 
              src={club.logoUrl} 
              alt={club.name} 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </div>
        )}
        <h1 style={{ color: 'var(--accent-primary)', fontSize: '2.5rem', marginBottom: '1rem' }}>{club.name}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>{club.description}</p>
        {club.contactEmail && (
          <p style={{ marginTop: '1rem', color: 'var(--accent-secondary)' }}>Contact: {club.contactEmail}</p>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '2rem', alignItems: 'start' }}>
        {/* Left Column: Events Grid */}
        <div>
          <h2 style={{ marginBottom: '1.5rem' }}>Upcoming Club Events</h2>
          {events.length === 0 ? (
            <div className="glass-card">
              <p style={{ color: 'var(--text-secondary)' }}>No events scheduled yet. Check back soon!</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
              {events.map(event => (
                <Link key={event._id} to={`/events/${event._id}`} style={{ textDecoration: 'none' }}>
                  <div className="glass-card" style={{ cursor: 'pointer', padding: 0, overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
                    {event.bannerUrl && (
                      <div style={{ width: '100%', aspectRatio: '1 / 1', overflow: 'hidden' }}>
                        <img 
                          src={event.bannerUrl} 
                          alt={event.title} 
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.target.parentElement.style.display = 'none'; }}
                        />
                      </div>
                    )}
                    <div style={{ padding: '1.2rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <h3 className="card-title" style={{ marginBottom: '0.5rem', fontSize: '1.1rem' }}>{event.title}</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem', flex: 1 }}>
                        {event.description?.substring(0, 100)}...
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--accent-secondary)', borderTop: '1px solid var(--glass-border)', paddingTop: '0.8rem' }}>
                        <span>📅 {new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} • 📍 {event.location}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Club-Wide Chat */}
        <div>
          <Chat roomId={id} currentUserName={currentUserName} isMember={isMember} />
        </div>
      </div>
    </div>
  );
};

export default ClubDetail;
