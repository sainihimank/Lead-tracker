import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const PRIORITY_COLORS = { High: '#ef4444', Medium: '#f59e0b', Low: '#10b981' };
const CATEGORY_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

function StatCard({ icon, label, value, sub, color = '#6366f1', big = false }) {
  return (
    <div style={{
      background: 'rgba(30,27,75,0.7)',
      border: `1.5px solid ${color}33`,
      borderRadius: '16px',
      padding: big ? '28px 24px' : '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      backdropFilter: 'blur(10px)',
      transition: 'transform 0.2s, box-shadow 0.2s',
      boxShadow: `0 4px 20px ${color}22`,
    }}>
      <div style={{ fontSize: big ? '32px' : '24px' }}>{icon}</div>
      <div style={{ fontSize: big ? '40px' : '32px', fontWeight: '800', color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '13px', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
      {sub && <div style={{ fontSize: '12px', color: '#6b7280' }}>{sub}</div>}
    </div>
  );
}

function LeadRow({ lead }) {
  const priorityColor = PRIORITY_COLORS[lead.aiPriority] || '#6366f1';
  return (
    <tr style={{ borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
      <td style={{ padding: '12px 16px', color: '#e2e8f0', fontSize: '14px' }}>{lead.name}</td>
      <td style={{ padding: '12px 16px', color: '#9ca3af', fontSize: '13px' }}>{lead.email}</td>
      <td style={{ padding: '12px 16px', color: '#9ca3af', fontSize: '13px' }}>{lead.company || '—'}</td>
      <td style={{ padding: '12px 16px' }}>
        <span style={{
          background: `${priorityColor}22`,
          color: priorityColor,
          border: `1px solid ${priorityColor}55`,
          padding: '3px 10px',
          borderRadius: '20px',
          fontSize: '12px',
          fontWeight: '600',
        }}>{lead.aiPriority || '—'}</span>
      </td>
      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#9ca3af' }}>
        {lead.aiCategory || '—'}
      </td>
      <td style={{ padding: '12px 16px' }}>
        {lead.emailOpened
          ? <span style={{ color: '#34d399', fontSize: '12px' }}>✅ Opened</span>
          : lead.emailSent
            ? <span style={{ color: '#fbbf24', fontSize: '12px' }}>📤 Sent</span>
            : <span style={{ color: '#6b7280', fontSize: '12px' }}>⏳ Pending</span>}
      </td>
      <td style={{ padding: '12px 16px' }}>
        {lead.linkClicked
          ? <span style={{ color: '#34d399', fontSize: '12px' }}>🖱️ Clicked</span>
          : <span style={{ color: '#4b5563', fontSize: '12px' }}>—</span>}
      </td>
      <td style={{ padding: '12px 16px', color: '#6b7280', fontSize: '12px' }}>
        {new Date(lead.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
      </td>
    </tr>
  );
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [analyticsRes, leadsRes] = await Promise.all([
        axios.get(`${API}/api/leads/analytics`),
        axios.get(`${API}/api/leads`),
      ]);
      setStats(analyticsRes.data.data);
      setLeads(leadsRes.data.data);
      setError('');
    } catch (err) {
      setError('Failed to load analytics. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, [fetchData]);

  if (loading) return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
        <div style={{ color: '#a5b4fc', fontSize: '18px' }}>Loading analytics...</div>
      </div>
    </div>
  );

  if (error) return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{
        background: 'rgba(239,68,68,0.1)',
        border: '1px solid rgba(239,68,68,0.3)',
        borderRadius: '16px',
        padding: '32px',
        textAlign: 'center',
        maxWidth: '400px',
      }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>❌</div>
        <div style={{ color: '#fca5a5', fontSize: '16px', marginBottom: '16px' }}>{error}</div>
        <button onClick={fetchData} style={{
          background: '#6366f1', border: 'none', color: '#fff',
          padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px',
        }}>Retry</button>
      </div>
    </div>
  );

  const priorityData = stats?.priorityBreakdown?.map(p => ({ name: p._id, value: p.count })) || [];
  const categoryData = stats?.categoryBreakdown?.map(c => ({ name: c._id, count: c.count })) || [];
  const dailyData = stats?.dailyLeads?.map(d => ({ date: d._id.slice(5), leads: d.count })) || [];

  const funnelData = [
    { name: 'Leads', value: stats?.totalLeads || 0 },
    { name: 'Emails Sent', value: stats?.emailsSent || 0 },
    { name: 'Opened', value: stats?.emailsOpened || 0 },
    { name: 'Clicked', value: stats?.linksClicked || 0 },
  ];

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      background: 'linear-gradient(135deg, #0f0e1a 0%, #1a1540 50%, #0f0e1a 100%)',
      padding: '32px 24px',
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#c7d2fe' }}>Analytics Dashboard</h1>
            <p style={{ color: '#6b7280', fontSize: '14px', marginTop: '4px' }}>
              Real-time email engagement tracking • Auto-refreshes every 15s
            </p>
          </div>
          <button onClick={fetchData} style={{
            background: 'rgba(99,102,241,0.15)',
            border: '1px solid rgba(99,102,241,0.3)',
            color: '#a5b4fc',
            padding: '8px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '13px',
          }}>
            🔄 Refresh
          </button>
        </div>

        {/* Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
          <StatCard icon="👥" label="Total Leads" value={stats?.totalLeads || 0} color="#6366f1" />
          <StatCard icon="📤" label="Emails Sent" value={stats?.emailsSent || 0} color="#8b5cf6" />
          <StatCard icon="👁️" label="Emails Opened" value={stats?.emailsOpened || 0} color="#3b82f6" />
          <StatCard icon="📈" label="Open Rate" value={`${stats?.openRate || 0}%`} color="#10b981" />
          <StatCard icon="🖱️" label="Links Clicked" value={stats?.linksClicked || 0} color="#f59e0b" />
          <StatCard icon="🎯" label="Click Rate" value={`${stats?.clickRate || 0}%`} color="#ec4899" />
        </div>

        {/* Charts Row 1 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          {/* Funnel Chart */}
          <div style={{
            background: 'rgba(30,27,75,0.7)',
            border: '1.5px solid rgba(99,102,241,0.2)',
            borderRadius: '16px',
            padding: '24px',
          }}>
            <h3 style={{ color: '#c7d2fe', fontWeight: '700', marginBottom: '20px', fontSize: '16px' }}>
              📊 Engagement Funnel
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={funnelData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#1e1b4b', border: '1px solid #4338ca', borderRadius: '8px', color: '#e2e8f0' }} />
                <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Priority Pie */}
          <div style={{
            background: 'rgba(30,27,75,0.7)',
            border: '1.5px solid rgba(99,102,241,0.2)',
            borderRadius: '16px',
            padding: '24px',
          }}>
            <h3 style={{ color: '#c7d2fe', fontWeight: '700', marginBottom: '20px', fontSize: '16px' }}>
              ⚡ Lead Priority Breakdown
            </h3>
            {priorityData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={priorityData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {priorityData.map((entry) => (
                      <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name] || '#6366f1'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e1b4b', border: '1px solid #4338ca', borderRadius: '8px', color: '#e2e8f0' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4b5563' }}>
                No data yet
              </div>
            )}
          </div>
        </div>

        {/* Charts Row 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '28px' }}>
          {/* Category Bar */}
          <div style={{
            background: 'rgba(30,27,75,0.7)',
            border: '1.5px solid rgba(99,102,241,0.2)',
            borderRadius: '16px',
            padding: '24px',
          }}>
            <h3 style={{ color: '#c7d2fe', fontWeight: '700', marginBottom: '20px', fontSize: '16px' }}>
              📂 Category Distribution
            </h3>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={categoryData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                  <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" tick={{ fill: '#9ca3af', fontSize: 11 }} width={110} />
                  <Tooltip contentStyle={{ background: '#1e1b4b', border: '1px solid #4338ca', borderRadius: '8px', color: '#e2e8f0' }} />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4b5563' }}>
                No data yet
              </div>
            )}
          </div>

          {/* Daily Line */}
          <div style={{
            background: 'rgba(30,27,75,0.7)',
            border: '1.5px solid rgba(99,102,241,0.2)',
            borderRadius: '16px',
            padding: '24px',
          }}>
            <h3 style={{ color: '#c7d2fe', fontWeight: '700', marginBottom: '20px', fontSize: '16px' }}>
              📅 Leads Last 7 Days
            </h3>
            {dailyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                  <XAxis dataKey="date" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: '#1e1b4b', border: '1px solid #4338ca', borderRadius: '8px', color: '#e2e8f0' }} />
                  <Line type="monotone" dataKey="leads" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4b5563' }}>
                No data in last 7 days
              </div>
            )}
          </div>
        </div>

        {/* Leads Table */}
        <div style={{
          background: 'rgba(30,27,75,0.7)',
          border: '1.5px solid rgba(99,102,241,0.2)',
          borderRadius: '16px',
          overflow: 'hidden',
        }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(99,102,241,0.2)' }}>
            <h3 style={{ color: '#c7d2fe', fontWeight: '700', fontSize: '16px' }}>
              📋 Recent Leads ({leads.length})
            </h3>
          </div>
          <div style={{ overflowX: 'auto' }}>
            {leads.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#4b5563' }}>
                No leads yet. Submit the form to see data here!
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'rgba(99,102,241,0.1)' }}>
                    {['Name', 'Email', 'Company', 'Priority', 'Category', 'Email Status', 'Link Click', 'Submitted'].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {leads.map(lead => <LeadRow key={lead._id} lead={lead} />)}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
