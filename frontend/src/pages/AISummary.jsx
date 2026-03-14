import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:5050';

const AISummary = () => {
    const navigate = useNavigate();
    const [documents, setDocuments] = useState([]);
    const [selectedDoc, setSelectedDoc] = useState('');
    const [summary, setSummary] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        console.log("Summarizer: Fetching documents...");
        axios.get(`${API_BASE}/documents`)
            .then(res => {
                console.log("Summarizer: Documents received:", res.data);
                setDocuments(Array.isArray(res.data) ? res.data : (res.data.documents || []));
            })
            .catch(err => console.error("Summarizer: Fetch docs error:", err));
    }, []);

    const handleSummarize = async () => {
        if (!selectedDoc) return;
        setLoading(true);
        setSummary('');

        try {
            console.log("Summarizing document:", selectedDoc);
            const res = await axios.get(`${API_BASE}/summarize/${selectedDoc}`);
            setSummary(res.data.summary);
        } catch (err) {
            console.error("Summarize error:", err);
            setSummary('Failed to generate summary. Please ensure the backend and AI connection are running.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="main-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="neon-text" style={{ margin: 0 }}>AI Summary</h1>
                <button className="btn-surface" onClick={() => navigate('/dashboard')}>Back</button>
            </div>

            <div className="surface-panel neon-border">
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', alignItems: 'center' }}>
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
                        onClick={handleSummarize}
                        disabled={!selectedDoc || loading}
                    >
                        {loading ? 'Summarizing...' : 'Generate 2-Paragraph Summary'}
                    </button>
                </div>

                <div style={{
                    minHeight: '200px',
                    background: 'rgba(0,0,0,0.3)',
                    padding: '2rem',
                    borderRadius: '8px',
                    border: '1px solid var(--surface-border)',
                    whiteSpace: 'pre-wrap',
                    lineHeight: '1.6'
                }}>
                    {loading ? (
                        <p style={{ color: 'var(--neon-purple-light)', textAlign: 'center', fontStyle: 'italic' }}>
                            Analyzing text and generating summary...
                        </p>
                    ) : summary ? (
                        <p>{summary}</p>
                    ) : (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>
                            Select a document and click "Generate" to see the summary here.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AISummary;
