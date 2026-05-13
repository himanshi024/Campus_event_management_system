import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

const CreateClub = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    instagramHandle: '',
    contactEmail: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const { data } = await API.post('/clubs', formData);
      setSuccess(`Club "${data.data.name}" created successfully!`);
      
      // Reset form
      setFormData({ name: '', description: '', instagramHandle: '', contactEmail: '' });
      
      // Redirect to home after 2 seconds
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create club. Are you logged in as Super Admin?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
        <h2 style={{ color: 'var(--accent-primary)', marginBottom: '0.5rem', textAlign: 'center' }}>Create New Club</h2>
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '2rem' }}>Register a new university club on the GatherX platform.</p>

        {error && <p style={{ color: '#ff4d4d', marginBottom: '1rem', textAlign: 'center', padding: '0.75rem', background: 'rgba(255,77,77,0.1)', borderRadius: '8px' }}>{error}</p>}
        {success && <p style={{ color: '#4dff88', marginBottom: '1rem', textAlign: 'center', padding: '0.75rem', background: 'rgba(77,255,136,0.1)', borderRadius: '8px' }}>{success}</p>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Club Name *</label>
            <input
              type="text" name="name" className="input-field" required
              placeholder="e.g. IEEE Student Branch"
              value={formData.name} onChange={handleChange}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Description *</label>
            <textarea
              name="description" className="input-field" required rows="3"
              placeholder="What is this club about?"
              value={formData.description} onChange={handleChange}
              style={{ resize: 'vertical', fontFamily: 'inherit' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Instagram Handle</label>
            <input
              type="text" name="instagramHandle" className="input-field"
              placeholder="@ieee_club"
              value={formData.instagramHandle} onChange={handleChange}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Contact Email</label>
            <input
              type="email" name="contactEmail" className="input-field"
              placeholder="ieee@university.edu"
              value={formData.contactEmail} onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ marginTop: '1rem', padding: '0.8rem' }} disabled={loading}>
            {loading ? 'Creating Club...' : 'Register Club'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateClub;
