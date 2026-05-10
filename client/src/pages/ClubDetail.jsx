import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import API from '../api';
import EventMap from '../components/EventMap';
import Chat from '../components/Chat';

const ClubDetail = () => {
  const { id } = useParams();
  const [club, setClub] = useState(null);
  const [loading, setLoading] = useState(true);

  // In a real app, you would pull the logged-in user's name from context/Redux
  const currentUserName = "Charu"; 

  useEffect(() => {
    // In a real app, you'd fetch the specific club by ID here: API.get(`/clubs/${id}`)
    // We are mocking the data structure for the UI to show how it will look.
    setTimeout(() => {
      setClub({
        _id: id,
        name: 'Sample Tech Club',
        description: 'The best tech club on campus for building awesome projects.',
        contactEmail: 'tech@university.edu'
      });
      setLoading(false);
    }, 500);
  }, [id]);

  if (loading) return <div style={{ padding: '2rem' }}>Loading Club Info...</div>;

  return (
    <div style={{ padding: '0 2rem' }}>
      <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: 'var(--accent-primary)', fontSize: '2.5rem', marginBottom: '1rem' }}>{club.name}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>{club.description}</p>
        <p style={{ marginTop: '1rem', color: 'var(--accent-secondary)' }}>Contact: {club.contactEmail}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'start' }}>
        {/* Left Column: Events */}
        <div>
          <h2 style={{ marginBottom: '1.5rem' }}>Upcoming Club Events</h2>
          <div className="glass-card">
            <h3 style={{ marginBottom: '1rem' }}>Hackathon 2026</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Join us for a 48-hour coding marathon!</p>
            {/* Phase 6 Map Integration */}
            <div style={{ marginTop: '1rem', borderRadius: '12px', overflow: 'hidden' }}>
              <EventMap lat={28.6139} lng={77.2090} popupText="Hackathon Location" />
            </div>
          </div>
        </div>

        {/* Right Column: WebSockets Chat */}
        <div>
           <Chat roomId={id} currentUserName={currentUserName} />
        </div>
      </div>
    </div>
  );
};

export default ClubDetail;
