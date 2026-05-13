import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

const CreateEvent = () => {
  const navigate = useNavigate();
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [file, setFile] = useState(null); // File state for banner upload
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    club: '',
    date: '',
    location: '',
    lat: '',
    lng: ''
  });

  // Fetch clubs for the dropdown
  useEffect(() => {
    API.get('/clubs')
      .then(res => setClubs(res.data.data))
      .catch(err => console.error("Error fetching clubs:", err));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Use FormData since we're uploading a file (multipart/form-data)
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('club', formData.club);
      submitData.append('date', formData.date);
      submitData.append('location', formData.location);
      
      // Only include coordinates if both are provided
      if (formData.lat && formData.lng) {
        submitData.append('lat', formData.lat);
        submitData.append('lng', formData.lng);
      }

      // Append the banner file if one was selected
      if (file) {
        submitData.append('banner', file);
      }

      // Axios requires specific headers for FormData, but our API instance usually handles it
      // Let's explicitly set the Content-Type just to be safe
      const { data } = await API.post('/events', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setSuccess(`Event "${data.data.title}" created successfully!`);
      
      // Reset form
      setFormData({ title: '', description: '', club: '', date: '', location: '', lat: '', lng: '' });
      setFile(null);
      
      // Redirect to home after 2 seconds
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create event. Are you logged in as a Club Admin?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', padding: '2rem' }}>
        <h2 style={{ color: 'var(--accent-primary)', marginBottom: '0.5rem', textAlign: 'center' }}>Create New Event</h2>
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '2rem' }}>Fill in the details below to publish a new event for your club.</p>

        {error && <p style={{ color: '#ff4d4d', marginBottom: '1rem', textAlign: 'center', padding: '0.75rem', background: 'rgba(255,77,77,0.1)', borderRadius: '8px' }}>{error}</p>}
        {success && <p style={{ color: '#4dff88', marginBottom: '1rem', textAlign: 'center', padding: '0.75rem', background: 'rgba(77,255,136,0.1)', borderRadius: '8px' }}>{success}</p>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          {/* Event Title */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Event Title *</label>
            <input
              type="text" name="title" className="input-field" required
              placeholder="e.g. Hackathon 2026"
              value={formData.title} onChange={handleChange}
            />
          </div>

          {/* Description */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Description *</label>
            <textarea
              name="description" className="input-field" required rows="3"
              placeholder="Describe what this event is about..."
              value={formData.description} onChange={handleChange}
              style={{ resize: 'vertical', fontFamily: 'inherit' }}
            />
          </div>

          {/* Club Selector */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Hosting Club *</label>
            <select
              name="club" className="input-field" required
              value={formData.club} onChange={handleChange}
              style={{ cursor: 'pointer' }}
            >
              <option value="">-- Select a Club --</option>
              {clubs.map(club => (
                <option key={club._id} value={club._id}>{club.name}</option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Event Date & Time *</label>
            <input
              type="datetime-local" name="date" className="input-field" required
              value={formData.date} onChange={handleChange}
            />
          </div>

          {/* Location */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Location *</label>
            <input
              type="text" name="location" className="input-field" required
              placeholder="e.g. Main Auditorium, Block A"
              value={formData.location} onChange={handleChange}
            />
          </div>

          {/* Banner Upload */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Event Banner (Optional)</label>
            <input
              type="file" accept="image/png, image/jpeg, image/webp"
              className="input-field"
              onChange={handleFileChange}
              style={{ padding: '0.6rem', background: 'rgba(255,255,255,0.05)' }}
            />
          </div>

          {/* Coordinates (Optional) */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Map Coordinates (Optional)</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <input
                type="number" step="any" name="lat" className="input-field"
                placeholder="Latitude (e.g. 28.6139)"
                value={formData.lat} onChange={handleChange}
              />
              <input
                type="number" step="any" name="lng" className="input-field"
                placeholder="Longitude (e.g. 77.2090)"
                value={formData.lng} onChange={handleChange}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ marginTop: '1rem', padding: '0.8rem' }} disabled={loading}>
            {loading ? 'Creating Event...' : 'Publish Event'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;
