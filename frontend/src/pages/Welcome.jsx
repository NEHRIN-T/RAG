import React from 'react';
import { useNavigate } from 'react-router-dom';

const Welcome = () => {
    const navigate = useNavigate();

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            textAlign: 'center',
            padding: '2rem'
        }}>
            <h1 className="neon-text" style={{ fontSize: '4rem', marginBottom: '1rem' }}>
                RAG AI Dashboard
            </h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '3rem', maxWidth: '600px' }}>
                Unlock the power of Retrieval-Augmented Generation. Upload your knowledge base, chat with your data, summarize complex documents, and discover new insights powered by AI.
            </p>

            <button
                className="btn-neon"
                onClick={() => navigate('/dashboard')}
                style={{ padding: '15px 40px', fontSize: '1.2rem' }}
            >
                Enter Dashboard
            </button>

            <div style={{
                marginTop: '4rem',
                display: 'flex',
                gap: '2rem',
                flexWrap: 'wrap',
                justifyContent: 'center'
            }}>
                {[
                    { label: "Vector Search", desc: "FAISS Powered" },
                    { label: "Smart context", desc: "Intelligent embeddings" },
                    { label: "NLP Topics", desc: "SpaCy extraction" }
                ].map((feat, i) => (
                    <div key={i} className="surface-panel neon-border" style={{ minWidth: '200px' }}>
                        <h3 className="neon-text" style={{ margin: '0 0 10px 0' }}>{feat.label}</h3>
                        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{feat.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Welcome;
