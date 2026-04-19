import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';

// Placeholder Pages (we will build these in Phase 4/5)
const Login = () => <div className="glass-card" style={{margin: '5rem auto', maxWidth: '400px'}}><h2>Login / Register</h2><p>Coming soon...</p></div>;
const Dashboard = () => <div className="glass-card" style={{margin: '2rem'}}><h2>Analytics Dashboard</h2><p>Coming soon...</p></div>;
const Home = () => {
  return (
    <div style={{ padding: '0 2rem' }}>
      
      <section className="glass-panel" style={{ padding: '2rem', marginBottom: '3rem' }}>
        <h2 style={{ marginBottom: '1.5rem', color: 'var(--accent-secondary)' }}>Hi Student 👋</h2>
        
        <h3 style={{ marginBottom: '1rem' }}>List of all university clubs...</h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {/* THESE ARE HARDCODED JUST FOR THE WIREFRAME. WE WILL CONNECT TO MONGO DB IN PHASE 5! */}
          {['Srijan', 'Ananya', 'Mechnext', 'IEEE'].map(club => (
             <div key={club} className="glass-card" style={{ flex: '1 1 200px', textAlign: 'center', cursor: 'pointer' }}>
                <h4>{club}</h4>
             </div>
          ))}
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
         <div className="glass-card">
           <h3 style={{ color: 'var(--accent-primary)', marginBottom: '1rem' }}>Registered Events</h3>
           <p style={{ color: 'var(--text-secondary)' }}>Events student has registered for and are ongoing...</p>
         </div>
         <div className="glass-card">
           <h3 style={{ color: 'var(--accent-secondary)', marginBottom: '1rem' }}>Latest Open Registrations</h3>
           <p style={{ color: 'var(--text-secondary)' }}>Discover new events across the university.</p>
         </div>
         <div className="glass-card">
            <h3>GatherX AI Chatbot</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Ask recommendations on registrations and event-related doubts!</p>
            <input type="text" className="input-field" placeholder="Ask something..." style={{ marginTop: '1rem', marginBottom: 0 }} />
         </div>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  );
};

export default App;
