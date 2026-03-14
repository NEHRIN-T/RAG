import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:5050';

const KeyTopicFinder = () => {
    const navigate = useNavigate();
    const [documents, setDocuments] = useState([]);
    const [selectedDoc, setSelectedDoc] = useState('');
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        console.log("TopicFinder: Fetching documents...");
        axios.get(`${API_BASE}/documents`)
            .then(res => {
                console.log("TopicFinder: Documents received:", res.data);
                setDocuments(Array.isArray(res.data) ? res.data : (res.data.documents || []));
            })
            .catch(err => console.error("TopicFinder: Fetch docs error:", err));
    }, []);

    const handleExtract = async () => {
        if (!selectedDoc) return;
        setLoading(true);
        setTopics([]);

        try {
            console.log("Extracting topics for:", selectedDoc);
            const res = await axios.get(`${API_BASE}/keywords/${selectedDoc}`);
            console.log("Topics received:", res.data.keywords);
            setTopics(res.data.keywords || []);
        } catch (err) {
            console.error("Extract topics error:", err);
            setTopics(['Error connecting to keyword inference endpoint']);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="main-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="neon-text" style={{ margin: 0 }}>Key Topic Finder</h1>
                <button className="btn-surface" onClick={() => navigate('/dashboard')}>Back</button>
            </div>

            <div className="surface-panel neon-border">
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    Select a document to extract its most prevalent and relevant topics using Natural Language Processing.
                </p>

                <div style={{ display: 'flex', gap: '1rem', marginBottom: '3rem', alignItems: 'center' }}>
                    <select
                        className="neon-input"
                        style={{ maxWidth: '400px' }}
                        value={selectedDoc}
                        onChange={(e) => setSelectedDoc(e.target.value)}
                    >
                        <option value="">Select a document...</option>
                        {documents.map((doc, i) => (
                            <option key={i} value={doc.filename}>{doc.filename}</option>
                        ))}
                    </select>

                    <button
                        className="btn-neon"
                        onClick={handleExtract}
                        disabled={!selectedDoc || loading}
                    >
                        {loading ? 'Extracting...' : 'Find Topics'}
                    </button>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
                    {loading ? (
                        <div className="neon-text">Analyzing text frequencies...</div>
                    ) : topics.length > 0 ? (
                        topics.map((topic, i) => (
                            <div
                                key={i}
                                className="btn-surface neon-border"
                                style={{
                                    padding: '15px 30px',
                                    fontSize: '1.2rem',
                                    borderRadius: '30px',
                                    animation: `fadeIn 0.5s ease forwards ${i * 0.1}s`,
                                    opacity: 0,
                                }}
                            >
                                {topic.charAt(0).toUpperCase() + topic.slice(1)}
                            </div>
                        ))
                    ) : (
                        <div style={{ color: 'var(--text-secondary)' }}>Nodes empty. Run extraction to populate.</div>
                    )}
                </div>

                {/* Simple animation injected for the pills */}
                <style dangerouslySetInnerHTML={{
                    __html: `
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}} />
            </div>
        </div>
    );
};

export default KeyTopicFinder;
