import React, { useState } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const inputStyle = {
  width: '100%',
  padding: '12px 16px',
  background: 'rgba(255,255,255,0.07)',
  border: '1.5px solid rgba(99,102,241,0.3)',
  borderRadius: '10px',
  color: '#e2e8f0',
  fontSize: '15px',
  outline: 'none',
  transition: 'border-color 0.2s, box-shadow 0.2s',
};

const labelStyle = {
  display: 'block',
  marginBottom: '6px',
  fontSize: '13px',
  fontWeight: '600',
  color: '#a5b4fc',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

function FormField({ label, required, children }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={labelStyle}>{label}{required && <span style={{ color: '#f87171', marginLeft: '4px' }}>*</span>}</label>
      {children}
    </div>
  );
}

export default function FormPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', requirement: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [focusField, setFocusField] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await axios.post(`${API}/api/leads`, form);
      setResult(res.data);
      setForm({ name: '', email: '', phone: '', company: '', requirement: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getInputStyle = (field) => ({
    ...inputStyle,
    borderColor: focusField === field ? '#6366f1' : 'rgba(99,102,241,0.3)',
    boxShadow: focusField === field ? '0 0 0 3px rgba(99,102,241,0.15)' : 'none',
  });

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      background: 'linear-gradient(135deg, #0f0e1a 0%, #1a1540 50%, #0f0e1a 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
    }}>
      <div style={{ width: '100%', maxWidth: '560px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🚀</div>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#c7d2fe', marginBottom: '8px' }}>
            Get In Touch
          </h1>
          <p style={{ color: '#6b7280', fontSize: '15px' }}>
            Tell us about your requirements and we'll reach out within 24 hours.
          </p>
        </div>

        {/* Success State */}
        {result && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(5,150,105,0.1))',
            border: '1.5px solid rgba(16,185,129,0.4)',
            borderRadius: '16px',
            padding: '28px',
            marginBottom: '28px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>✅</div>
            <h3 style={{ color: '#34d399', fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
              Submission Successful!
            </h3>
            <p style={{ color: '#6ee7b7', marginBottom: '16px' }}>
              A personalized email has been sent to your inbox.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <span style={{
                background: 'rgba(99,102,241,0.2)',
                border: '1px solid rgba(99,102,241,0.4)',
                borderRadius: '20px',
                padding: '6px 16px',
                fontSize: '13px',
                color: '#a5b4fc',
              }}>
                📂 {result.data?.aiCategory}
              </span>
              <span style={{
                background: result.data?.aiPriority === 'High'
                  ? 'rgba(239,68,68,0.15)'
                  : result.data?.aiPriority === 'Low'
                    ? 'rgba(16,185,129,0.15)'
                    : 'rgba(251,191,36,0.15)',
                border: '1px solid',
                borderColor: result.data?.aiPriority === 'High' ? 'rgba(239,68,68,0.4)' : result.data?.aiPriority === 'Low' ? 'rgba(16,185,129,0.4)' : 'rgba(251,191,36,0.4)',
                borderRadius: '20px',
                padding: '6px 16px',
                fontSize: '13px',
                color: result.data?.aiPriority === 'High' ? '#fca5a5' : result.data?.aiPriority === 'Low' ? '#6ee7b7' : '#fde68a',
              }}>
                ⚡ Priority: {result.data?.aiPriority}
              </span>
            </div>
            <button
              onClick={() => setResult(null)}
              style={{
                marginTop: '16px',
                background: 'transparent',
                border: '1px solid rgba(99,102,241,0.4)',
                color: '#a5b4fc',
                padding: '8px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              Submit Another
            </button>
          </div>
        )}

        {/* Form Card */}
        {!result && (
          <div style={{
            background: 'rgba(30,27,75,0.6)',
            backdropFilter: 'blur(20px)',
            border: '1.5px solid rgba(99,102,241,0.2)',
            borderRadius: '20px',
            padding: '36px',
            boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
          }}>
            {error && (
              <div style={{
                background: 'rgba(239,68,68,0.15)',
                border: '1px solid rgba(239,68,68,0.4)',
                borderRadius: '10px',
                padding: '12px 16px',
                marginBottom: '20px',
                color: '#fca5a5',
                fontSize: '14px',
              }}>
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
                <div style={{ gridColumn: '1' }}>
                  <FormField label="Full Name" required>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      onFocus={() => setFocusField('name')}
                      onBlur={() => setFocusField('')}
                      placeholder="Rahul Sharma"
                      required
                      style={getInputStyle('name')}
                    />
                  </FormField>
                </div>
                <div style={{ gridColumn: '2' }}>
                  <FormField label="Phone Number" required>
                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      onFocus={() => setFocusField('phone')}
                      onBlur={() => setFocusField('')}
                      placeholder="9876543210"
                      required
                      style={getInputStyle('phone')}
                    />
                  </FormField>
                </div>
              </div>

              <FormField label="Email Address" required>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  onFocus={() => setFocusField('email')}
                  onBlur={() => setFocusField('')}
                  placeholder="rahul@example.com"
                  required
                  style={getInputStyle('email')}
                />
              </FormField>

              <FormField label="Company Name">
                <input
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  onFocus={() => setFocusField('company')}
                  onBlur={() => setFocusField('')}
                  placeholder="ABC Pvt Ltd (optional)"
                  style={getInputStyle('company')}
                />
              </FormField>

              <FormField label="Requirement / Message" required>
                <textarea
                  name="requirement"
                  value={form.requirement}
                  onChange={handleChange}
                  onFocus={() => setFocusField('requirement')}
                  onBlur={() => setFocusField('')}
                  placeholder="Describe what you need — e.g. 'I need an AI chatbot for my e-commerce website'"
                  required
                  rows={4}
                  style={{
                    ...getInputStyle('requirement'),
                    resize: 'vertical',
                    minHeight: '100px',
                  }}
                />
              </FormField>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: loading ? 'rgba(99,102,241,0.4)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '16px',
                  fontWeight: '700',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                  boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                {loading ? (
                  <>
                    <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⏳</span>
                    Submitting...
                  </>
                ) : (
                  <>🚀 Submit & Get Email</>
                )}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '12px', color: '#4b5563' }}>
              🔒 Your data is safe. We'll send a confirmation to your email.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
