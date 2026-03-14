import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:5050';

const UploadDocs = () => {
    const navigate = useNavigate();
    const [file, setFile] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchDocuments = async () => {
        try {
            console.log("Fetching documents from:", `${API_BASE}/documents`);
            const res = await axios.get(`${API_BASE}/documents`);
            console.log("Documents received:", res.data);
            // The API now returns a flat array directly
            setDocuments(Array.isArray(res.data) ? res.data : (res.data.documents || []));
        } catch (err) {
            console.error("Fetch documents error:", err);
            setError('Failed to load documents. Check console for details.');
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('file', file);

        try {
            await axios.post(`${API_BASE}/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFile(null);
            fetchDocuments();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.detail || 'Failed to upload document');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (filename) => {
        if (!filename) {
            console.error("Delete failed: Filename is undefined");
            return;
        }
        try {
            console.log("Deleting document:", filename);
            await axios.delete(`${API_BASE}/documents/${filename}`);
            fetchDocuments();
        } catch (err) {
            console.error("Delete document error:", err);
            setError('Failed to delete document');
        }
    };

    return (
        <div className="main-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="neon-text" style={{ margin: 0 }}>Upload Documents</h1>
                <button className="btn-surface" onClick={() => navigate('/dashboard')}>Back</button>
            </div>

            <div className="grid-2">
                {/* Left Side: Document List */}
                <div className="surface-panel neon-border">
                    <h2 className="neon-text" style={{ marginTop: 0 }}>Uploaded Files</h2>
                    {error && <p style={{ color: 'var(--error-color)' }}>{error}</p>}

                    {documents.length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)' }}>No documents uploaded yet.</p>
                    ) : (
                        <ul style={{ listStyleType: 'none', padding: 0 }}>
                            {documents.map((doc, i) => (
                                <li key={i} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    background: 'rgba(255,255,255,0.05)',
                                    padding: '10px 15px',
                                    marginBottom: '10px',
                                    borderRadius: '6px'
                                }}>
                                    <span>{doc.filename}</span>
                                    <button
                                        onClick={() => handleDelete(doc.filename)}
                                        style={{
                                            background: 'transparent',
                                            color: 'var(--error-color)',
                                            border: '1px solid var(--error-color)',
                                            borderRadius: '4px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Delete
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Right Side: Upload File */}
                <div className="surface-panel neon-border" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <h2 className="neon-text" style={{ marginTop: 0 }}>Upload New File</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Supported formats: PDF, DOCX, TXT</p>

                    <input
                        type="file"
                        accept=".pdf,.docx,.txt"
                        onChange={handleFileChange}
                        className="neon-input"
                    />

                    <button
                        className="btn-neon"
                        onClick={handleUpload}
                        disabled={!file || loading}
                        style={{ opacity: (!file || loading) ? 0.5 : 1, marginTop: 'auto' }}
                    >
                        {loading ? 'Processing...' : 'Upload Document'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UploadDocs;
