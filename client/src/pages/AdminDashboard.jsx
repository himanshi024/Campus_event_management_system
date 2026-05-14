import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import io from 'socket.io-client';
import API from '../api';

const socket = io('http://localhost:5000');

const AdminDashboard = () => {
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeAttendance, setActiveAttendance] = useState(null); // { eventId, token, eventTitle }

  const storedUser = localStorage.getItem('user');
  const currentUser = storedUser ? JSON.parse(storedUser) : null;

  // Security: Redirect students away from admin panel
  useEffect(() => {
    if (currentUser && currentUser.role === 'student') {
      window.location.href = '/student-dashboard';
    }
  }, [currentUser]);

  const fetchData = async () => {
    try {
      const [eventsRes, clubsRes] = await Promise.all([
        API.get('/events'),
        API.get('/clubs')
      ]);
      setEvents(eventsRes.data.data);
      setClubs(clubsRes.data.data);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (clubId, userId) => {
    try {
      await API.post(`/clubs/${clubId}/approve/${userId}`);
      // Refresh data
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || "Approval failed");
    }
  };

  const startAttendance = (event) => {
    // The server generates the token and broadcasts it.
    // We pass the clubId as the room so all students in that club's chat receive it.
    socket.emit("admin_start_attendance", {
      eventId: event._id,
      room: event._id // Use the event's specific room ID
    });

    // Listen once for the broadcast echo to get the token for QR display
    socket.once("receive_attendance_prompt", (data) => {
      setActiveAttendance({
        eventId: data.eventId,
        token: data.attendanceToken,
        eventTitle: event.title
      });
    });
  };

  const stopAttendance = () => {
    setActiveAttendance(null);
  };

  return (
    <div style={{ padding: '0 2rem' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ color: 'var(--accent-primary)', marginBottom: '0.25rem' }}>Admin Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Welcome, {currentUser?.name}. Manage your events below.</p>
        </div>
        <Link to="/create-event">
          <button className="btn-primary">+ Create New Event</button>
        </Link>
      </div>

      {/* QR Code Display Panel — appears when attendance is started */}
      {activeAttendance && (
        <div className="glass-panel" style={{
          padding: '2rem',
          marginBottom: '2rem',
          textAlign: 'center',
          border: '2px solid var(--accent-primary)',
          background: 'rgba(255,71,102,0.05)'
        }}>
          <p style={{ color: 'var(--accent-primary)', fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>
            🎯 ATTENDANCE LIVE — {activeAttendance.eventTitle}
          </p>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Project this QR on screen. Students can scan it OR tap the "Verify Attendance" button in their chat.
          </p>
          <div style={{ display: 'inline-block', padding: '1.5rem', background: 'white', borderRadius: '12px' }}>
            <QRCodeSVG
              value={JSON.stringify({ eventId: activeAttendance.eventId, token: activeAttendance.token })}
              size={220}
              level="H"
            />
          </div>
          <p style={{ marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem', wordBreak: 'break-all' }}>
            Token: {activeAttendance.token}
          </p>
          <button onClick={stopAttendance} className="btn-outline" style={{ marginTop: '1rem' }}>
            Stop Attendance
          </button>
        </div>
      )}

      {/* Pending Approvals Section */}
      <h2 style={{ marginBottom: '1.5rem', marginTop: '3rem' }}>Pending Membership Requests</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        {clubs.every(c => c.pendingMembers.length === 0) ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>No pending requests at the moment.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {clubs.map(club => club.pendingMembers.map(user => (
              <div key={`${club._id}-${user._id}`} style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                padding: '1rem', 
                background: 'rgba(255,255,255,0.03)', 
                borderRadius: '12px',
                border: '1px solid var(--glass-border)'
              }}>
                <div>
                  <strong style={{ color: 'var(--text-primary)', display: 'block' }}>{user.name}</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Wants to join <strong>{club.name}</strong></span>
                </div>
                <button 
                  onClick={() => handleApprove(club._id, user._id)}
                  className="btn-primary" 
                  style={{ padding: '0.5rem 1.5rem', fontSize: '0.85rem' }}
                >
                  Approve
                </button>
              </div>
            )))}
          </div>
        )}
      </div>

      {/* Events List */}
      <h2 style={{ marginBottom: '1.5rem' }}>Your Events</h2>
      {loading && <p style={{ color: 'var(--text-secondary)' }}>Loading events...</p>}
      {!loading && events.length === 0 && (
        <div className="glass-card">
          <p style={{ color: 'var(--text-secondary)' }}>No events yet. Create your first one!</p>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {events.map(event => (
          <div key={event._id} className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
              <h3 style={{ color: 'var(--text-primary)' }}>{event.title}</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.6rem', borderRadius: '20px' }}>
                {event.attendees?.length || 0} RSVP'd
              </span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
              📅 {new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              📍 {event.location}
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '1rem' }}>
              ✅ Present: {event.attendees?.filter(a => a.attended).length || 0}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className="btn-primary"
                onClick={() => startAttendance(event)}
                disabled={activeAttendance?.eventId === event._id}
                style={{ flex: 1, fontSize: '0.85rem', padding: '0.6rem' }}
              >
                {activeAttendance?.eventId === event._id ? '🟢 Live' : '🎯 Start Attendance'}
              </button>
              <Link to={`/events/${event._id}`} style={{ flex: 1 }}>
                <button className="btn-outline" style={{ width: '100%', fontSize: '0.85rem', padding: '0.6rem' }}>
                  View Event
                </button>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
