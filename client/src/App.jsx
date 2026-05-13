import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ClubDetail from './pages/ClubDetail';
import QRScanner from './components/QRScanner';
import Register from './pages/Register';
import Login from './pages/Login';
import CreateEvent from './pages/CreateEvent';
import CreateClub from './pages/CreateClub';
import EventDetail from './pages/EventDetail';

// Placeholder Pages (we will build these in Phase 4/5)
const Dashboard = () => (
  <div style={{margin: '2rem'}}>
    <h2>Admin Dashboard</h2>
    <p style={{marginBottom: '2rem', color: 'var(--text-secondary)'}}>Welcome back. Manage your events below.</p>
    <QRScanner />
  </div>
);

const App = () => {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/clubs/:id" element={<ClubDetail />} />
        <Route path="/create-event" element={<CreateEvent />} />
        <Route path="/create-club" element={<CreateClub />} />
        <Route path="/events/:id" element={<EventDetail />} />
      </Routes>
    </Router>
  );
};

export default App;
