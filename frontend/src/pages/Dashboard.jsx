import React from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();

    const features = [
        { id: 'upload', title: 'Upload Documents', desc: 'Manage your knowledge base files', path: '/upload', icon: '📁' },
        { id: 'chat', title: 'Chat Assistant', desc: 'Talk to your documents', path: '/chat', icon: '💬' },
        { id: 'summary', title: 'AI Summary', desc: 'Generate 2-paragraph summaries', path: '/summary', icon: '📝' },
        { id: 'topics', title: 'Key Topic Finder', desc: 'Extract main topics from text', path: '/topics', icon: '🔑' },
        { id: 'research', title: 'Research Papers', desc: 'Find related ArXiv papers', path: '/research', icon: '🔬' }
    ];

    return (
        <div className="main-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <h1 className="neon-text" style={{ margin: 0 }}>Dashboard</h1>
                <button className="btn-surface" onClick={() => navigate('/')}>Back</button>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '2rem'
            }}>
                {features.map(feature => (
                    <div
                        key={feature.id}
                        className="surface-panel neon-border"
                        style={{
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            textAlign: 'center',
                            padding: '2rem'
                        }}
                        onClick={() => navigate(feature.path)}
                        onMouseOver={(e) => {
                            e.currentTarget.style.transform = 'translateY(-5px)';
                            e.currentTarget.style.boxShadow = '0 0 20px var(--neon-purple)';
                        }}
                        onMouseOut={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 0 10px var(--neon-purple-glow), inset 0 0 5px var(--neon-purple-glow)';
                        }}
                    >
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{feature.icon}</div>
                        <h2 className="neon-text" style={{ margin: '0 0 10px 0' }}>{feature.title}</h2>
                        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{feature.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
