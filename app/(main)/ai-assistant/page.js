'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Bot, Send, Sparkles, User } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import { dashboardPathForRole } from '@/lib/constants';

const SUGGESTIONS = [
  'I need 10 kg of good mango in Dhaka this month. What do you recommend?',
  'Which open batches are cheapest per kg right now?',
  'What fruit harvests are coming up soonest?',
  'How do I store raw honey, and is any available?',
];

export default function AiAssistantPage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Assalamu alaikum! I am the KrishiHaat Harvest Assistant. Tell me what produce you need, how many kg, and your district — I will recommend real open batches from our farmer groups.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const ask = async (question) => {
    const q = question.trim();
    if (!q || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);
    try {
      const res = await apiFetch('/api/ai/assistant', { method: 'POST', body: { question: q } });
      setMessages((prev) => [...prev, { role: 'assistant', text: res.data.answer }]);
    } catch (err) {
      toast.error(err.message);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `Sorry, I could not answer just now. ${err.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="kh-container" style={{ padding: '52px 0 80px', maxWidth: 880 }}>
      <span className="kh-eyebrow"><Sparkles size={14} style={{ verticalAlign: -2 }} /> Powered by Google Gemini</span>
      <h1 className="kh-heading">Harvest Assistant</h1>
      <p className="kh-subheading" style={{ marginBottom: 32 }}>
        Ask in English or Bangla. The assistant reads our live open batches before answering,
        so its recommendations are real harvests you can pre-order today.
      </p>

      {!isPending && !user && (
        <div className="kh-card" style={{ padding: 30, textAlign: 'center' }}>
          <Bot size={40} color="#2d6a4f" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ marginTop: 0 }}>Log in to chat with the assistant</h3>
          <p style={{ color: 'var(--kh-muted)', lineHeight: 1.65 }}>The Harvest Assistant is available to buyer accounts.</p>
          <Link href="/login?next=%2Fai-assistant" className="btn-kh">Login</Link>
        </div>
      )}

      {!isPending && user && user.role !== 'user' && (
        <div className="kh-card" style={{ padding: 30, textAlign: 'center' }}>
          <Bot size={40} color="#2d6a4f" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ marginTop: 0 }}>This assistant is for buyers</h3>
          <p style={{ color: 'var(--kh-muted)', lineHeight: 1.65 }}>
            {user.role === 'operator'
              ? 'Operators get their own AI tools — a batch description writer and price suggestion — on the Add Batch page.'
              : 'Admins can monitor platform analytics from the dashboard.'}
          </p>
          <Link href={dashboardPathForRole(user.role)} className="btn-kh">Go to my dashboard</Link>
        </div>
      )}

      {user?.role === 'user' && (
        <div className="kh-card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: 24, display: 'grid', gap: 18, maxHeight: 520, overflowY: 'auto' }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                <span
                  className="stat-icon"
                  style={{ width: 38, height: 38, borderRadius: 999, flexShrink: 0, ...(msg.role === 'user' ? { background: '#f4a259', color: '#3d2b12' } : {}) }}
                >
                  {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                </span>
                <div
                  style={{
                    maxWidth: '82%', padding: '13px 17px', borderRadius: 18, lineHeight: 1.7, whiteSpace: 'pre-wrap',
                    background: msg.role === 'user' ? 'var(--kh-green-700)' : 'var(--kh-green-100)',
                    color: msg.role === 'user' ? '#fff' : 'var(--kh-ink)',
                  }}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span className="stat-icon" style={{ width: 38, height: 38, borderRadius: 999 }}><Bot size={18} /></span>
                <div style={{ display: 'flex', gap: 6, padding: '14px 18px', background: 'var(--kh-green-100)', borderRadius: 18 }}>
                  <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
                </div>
                <small style={{ color: 'var(--kh-muted)', fontWeight: 650 }}>Checking live harvests…</small>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div style={{ padding: '0 24px 14px', display: 'flex', flexWrap: 'wrap', gap: 9 }}>
            {SUGGESTIONS.map((s) => (
              <button key={s} className="btn-kh-outline btn-sm" onClick={() => ask(s)} disabled={loading}>{s}</button>
            ))}
          </div>

          <form
            style={{ display: 'flex', gap: 12, padding: 20, borderTop: '1px solid var(--kh-border)' }}
            onSubmit={(e) => { e.preventDefault(); ask(input); }}
          >
            <input
              className="kh-input"
              placeholder="Ask about mangoes, prices, districts, storage…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button type="submit" className="btn-kh" disabled={loading || !input.trim()}>
              <Send size={17} /> Ask
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
