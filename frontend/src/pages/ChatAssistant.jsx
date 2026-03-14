import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:5050';

const ChatAssistant = () => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [chats, setChats] = useState([{ id: 1, title: 'Current Session' }]);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            // In a real app, history would be maintained on backend or passed cleanly
            console.log("Sending chat message:", userMsg.content);
            const res = await axios.post(`${API_BASE}/chat`, {
                message: userMsg.content,
                history: messages
            });
            console.log("AI response received:", res.data.response);
            setMessages(prev => [...prev, { role: 'ai', content: res.data.response, contextUsed: res.data.context_used }]);
        } catch (err) {
            console.error("Chat error:", err);
            setMessages(prev => [...prev, { role: 'ai', content: 'Connection error. Make sure the backend is running.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="main-content" style={{ display: 'flex', flexDirection: 'column', height: '100vh', padding: '1rem 2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h1 className="neon-text" style={{ margin: 0 }}>Chat Assistant</h1>
                <button className="btn-surface" onClick={() => navigate('/dashboard')}>Back</button>
            </div>

            <div style={{ display: 'flex', flex: 1, gap: '2rem', overflow: 'hidden' }}>
                {/* Left Side: Conversation History */}
                <div className="surface-panel neon-border" style={{ width: '250px', overflowY: 'auto' }}>
                    <h3 className="neon-text" style={{ marginTop: 0 }}>History</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {chats.map(chat => (
                            <li key={chat.id} style={{
                                padding: '10px',
                                background: 'rgba(176, 38, 255, 0.1)',
                                borderLeft: '3px solid var(--neon-purple)',
                                marginBottom: '10px',
                                cursor: 'pointer'
                            }}>
                                {chat.title}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Right Side: Chat Window */}
                <div className="surface-panel neon-border" style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
                    <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {messages.length === 0 && (
                            <div style={{ margin: 'auto', color: 'var(--text-secondary)', textAlign: 'center' }}>
                                <p>No messages yet.</p>
                                <p>Ask a question about your uploaded documents!</p>
                            </div>
                        )}

                        {messages.map((msg, i) => (
                            <div key={i} style={{
                                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                background: msg.role === 'user' ? 'var(--neon-purple)' : 'rgba(255,255,255,0.05)',
                                color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
                                padding: '12px 18px',
                                borderRadius: '16px',
                                borderBottomRightRadius: msg.role === 'user' ? '4px' : '16px',
                                borderBottomLeftRadius: msg.role === 'user' ? '16px' : '4px',
                                maxWidth: '80%',
                                border: msg.role === 'ai' ? '1px solid var(--surface-border)' : 'none',
                            }}>
                                {msg.content}
                                {msg.contextUsed && <div style={{ fontSize: '0.7rem', color: '#00e676', mt: '5px' }}>⚡ RAG Powered</div>}
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--surface-border)', display: 'flex', gap: '10px' }}>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Ask a question..."
                            className="neon-input"
                            style={{ flex: 1 }}
                            disabled={loading}
                        />
                        <button className="btn-neon" onClick={handleSend} disabled={loading || !input.trim()}>
                            {loading ? '...' : 'Send'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatAssistant;
