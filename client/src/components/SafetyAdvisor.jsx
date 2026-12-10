import React, { useContext, useState, useEffect, useRef } from 'react';
import { AppContext } from '../App';
import { ShieldIcon, CloseIcon, SendIcon } from './Icons';

const SafetyAdvisor = () => {
  const { setActivePanel, userLocation } = useContext(AppContext);
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Ask me about route safety, nearby hotspots, lighting conditions, or late-night travel tips for your area.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const quickQuestions = [
    'Is it safe here right now?',
    'Best time to walk home?',
    'Avoid hotspots near me',
    'Late-night travel tips',
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const question = text || input.trim();
    if (!question) return;

    setMessages(prev => [...prev, { role: 'user', text: question }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          area: question,
          lat: userLocation?.lat || 28.6139,
          lng: userLocation?.lng || 77.2090,
          time: new Date().toLocaleTimeString()
        })
      });
      const data = await res.json();
      const aiText = data.safety_assessment || data.recommendations?.join('\n') || data.message || JSON.stringify(data);
      setMessages(prev => [...prev, { role: 'ai', text: aiText }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', text: 'Unable to reach AI advisor right now. Stay in well-lit main roads, share your trip with trusted contacts, and dial 112 in an emergency.' }]);
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="surface-card side-drawer" style={{ padding: '0', overflow: 'hidden' }}>
      <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
          <ShieldIcon size={17} color="var(--primary-light)" />
          <div>
            <h3 style={{ margin: 0, color: 'var(--text-primary)', fontWeight: '600', fontSize: '0.95rem' }}>Safety Advisor</h3>
            <div style={{ fontSize: '11px', color: 'var(--safety-green)', marginTop: '1px' }}>Online</div>
          </div>
        </div>
        <button type="button" onClick={() => setActivePanel(null)} aria-label="Close Safety Advisor" style={{ color: 'var(--text-muted)', padding: '4px', display: 'inline-flex' }}>
          <CloseIcon size={18} />
        </button>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '85%',
            background: msg.role === 'user' ? 'var(--primary)' : 'var(--bg-elevated)',
            padding: '10px 13px',
            borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
            fontSize: '13px',
            color: '#FFFFFF',
            lineHeight: '1.45',
            border: msg.role === 'ai' ? '1px solid var(--border)' : 'none',
          }}>
            {msg.text}
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: 'flex-start', background: 'var(--bg-elevated)', padding: '10px 14px', borderRadius: '14px 14px 14px 4px', fontSize: '12.5px', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
            Analyzing area safety...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', padding: '4px 14px 8px', scrollbarWidth: 'none', flexShrink: 0 }}>
        {quickQuestions.map((q, i) => (
          <button
            type="button"
            key={i}
            onClick={() => sendMessage(q)}
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
              padding: '6px 11px',
              borderRadius: '14px',
              whiteSpace: 'nowrap',
              fontSize: '11.5px',
              fontWeight: '500',
            }}
          >
            {q}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '8px', padding: '10px 14px 14px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
        <input
          type="text"
          placeholder="Ask about safety in your area..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          style={{ flex: 1, minWidth: 0, fontSize: '13px', padding: '10px 12px' }}
        />
        <button
          type="button"
          onClick={() => sendMessage()}
          disabled={loading}
          aria-label="Send message"
          style={{
            background: loading ? 'var(--bg-elevated)' : 'var(--primary)',
            borderRadius: '10px',
            color: '#FFFFFF',
            minWidth: '44px',
            minHeight: '42px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <SendIcon size={16} />
        </button>
      </div>
    </div>
  );
};

export default SafetyAdvisor;
