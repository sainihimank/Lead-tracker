import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import FormPage from './pages/FormPage';
import AnalyticsPage from './pages/AnalyticsPage';

function Navbar() {
  const location = useLocation();
  return (
    <nav style={{
      background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
      padding: '0 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: '64px',
      boxShadow: '0 2px 20px rgba(99,102,241,0.3)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '24px' }}>🎯</span>
        <span style={{ fontWeight: '800', fontSize: '20px', color: '#c7d2fe' }}>LeadTracker</span>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <Link to="/form" style={{
          padding: '8px 20px',
          borderRadius: '8px',
          textDecoration: 'none',
          fontWeight: '600',
          fontSize: '14px',
          background: location.pathname === '/form' ? '#6366f1' : 'transparent',
          color: location.pathname === '/form' ? '#fff' : '#a5b4fc',
          border: '1px solid',
          borderColor: location.pathname === '/form' ? '#6366f1' : '#4338ca',
          transition: 'all 0.2s',
        }}>
          📋 Submit Lead
        </Link>
        <Link to="/analytics" style={{
          padding: '8px 20px',
          borderRadius: '8px',
          textDecoration: 'none',
          fontWeight: '600',
          fontSize: '14px',
          background: location.pathname === '/analytics' ? '#6366f1' : 'transparent',
          color: location.pathname === '/analytics' ? '#fff' : '#a5b4fc',
          border: '1px solid',
          borderColor: location.pathname === '/analytics' ? '#6366f1' : '#4338ca',
          transition: 'all 0.2s',
        }}>
          📊 Analytics
        </Link>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<FormPage />} />
        <Route path="/form" element={<FormPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
      </Routes>
    </Router>
  );
}

export default App;
