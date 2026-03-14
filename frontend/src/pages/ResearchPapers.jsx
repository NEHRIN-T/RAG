import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:5050';

const ResearchPapers = () => {
    const navigate = useNavigate();
    const [documents, setDocuments] = useState([]);
    const [selectedDoc, setSelectedDoc] = useState('');
    const [papers, setPapers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Track extracted keywords to show the user what we are querying ArXiv with
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        console.log("ResearchPapers: Fetching documents...");
        axios.get(`${API_BASE}/documents`)
            .then(res => {
                console.log("ResearchPapers: Documents received:", res.data);
                setDocuments(Array.isArray(res.data) ? res.data : (res.data.documents || []));
            })
            .catch(err => console.error("ResearchPapers: Fetch docs error:", err));
    }, []);

    const handleFindPapers = async () => {
        if (!selectedDoc) return;
        setLoading(true);
        setError('');
        setPapers([]);
        setSearchQuery('');

        try {
            // Step 1: Extract keywords from the document
            console.log("ResearchPapers: Extracting keywords for:", selectedDoc);
            const kwRes = await axios.get(`${API_BASE}/keywords/${selectedDoc}`);
            const keywords = kwRes.data.keywords || [];
            console.log("ResearchPapers: Keywords received:", keywords);

            if (keywords.length === 0) {
                setError('Could not extract keywords from this document to search.');
                setLoading(false);
                return;
            }

            const queryStr = keywords.slice(0, 3).join(" AND ");
            setSearchQuery(queryStr);

            // Step 2: Search Arxiv with these keywords
            console.log("ResearchPapers: Searching ArXiv with query:", queryStr);
            const rxRes = await axios.get(`${API_BASE}/research`, { params: { query: queryStr } });
            console.log("ResearchPapers: Results received:", rxRes.data.papers);
            setPapers(rxRes.data.papers || []);

        } catch (err) {
            console.error("Research discovery error:", err);
            setError('An error occurred during the research retrieval process.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="main-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="neon-text" style={{ margin: 0 }}>Research Papers Analyzer</h1>
                <button className="btn-surface" onClick={() => navigate('/dashboard')}>Back</button>
            </div>

            <div className="surface-panel neon-border">
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    Select a document to extract its core concepts and automatically search the ArXiv database for related academic publications.
                </p>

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
                        onClick={handleFindPapers}
                        disabled={!selectedDoc || loading}
                    >
                        {loading ? 'Consulting ArXiv...' : 'Discover Related Work'}
                    </button>
                </div>

                {searchQuery && (
                    <div style={{ marginBottom: '2rem', fontSize: '0.9rem', color: 'var(--neon-purple-light)' }}>
                        Search Query executing: <code>{searchQuery}</code>
                    </div>
                )}

                {error && <p style={{ color: 'var(--error-color)' }}>{error}</p>}

                <div style={{ display: 'grid', gap: '1.5rem' }}>
                    {loading ? (
                        <div className="neon-text" style={{ textAlign: 'center', padding: '2rem' }}>
                            Fetching metadata from ArXiv servers...
                        </div>
                    ) : papers.length > 0 ? (
                        papers.map((paper, idx) => (
                            <div key={idx} style={{
                                background: 'rgba(255,255,255,0.03)',
                                padding: '1.5rem',
                                borderRadius: '8px',
                                borderLeft: '4px solid var(--neon-purple)'
                            }}>
                                <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>
                                    <a href={paper.link} target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none' }}>
                                        {paper.title}
                                    </a>
                                </h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0 0 10px 0' }}>
                                    <strong>Authors:</strong> {paper.authors}
                                </p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--neon-purple-light)', fontSize: '0.85rem' }}>
                                        Published: {paper.year}
                                    </span>
                                    <a
                                        href={paper.link}
                                        target="_blank"
                                        rel="noreferrer"
                                        style={{
                                            background: 'var(--neon-purple)',
                                            color: '#fff',
                                            padding: '6px 12px',
                                            borderRadius: '4px',
                                            textDecoration: 'none',
                                            fontSize: '0.85rem',
                                            fontWeight: 'bold'
                                        }}
                                    >
                                        View Paper ↗
                                    </a>
                                </div>
                            </div>
                        ))
                    ) : searchQuery && !loading ? (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>No relevant papers found for these topics.</p>
                    ) : null}
                </div>
            </div>
        </div>
    );
};

export default ResearchPapers;
