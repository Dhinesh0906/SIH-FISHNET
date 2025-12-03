import React, { useEffect, useRef, useState } from 'react';
import '../styles/ai-chat.css';
import { initEngine, complete, type InitProgressReport } from '../services/aiEngine';

// Minimal inline types
type ChatMessage = { id: string; role: 'user' | 'assistant'; content: string; timestamp: string };

export const AIChatSlim: React.FC = () => {
  const [engine, setEngine] = useState<any>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<{ text?: string; percent?: number }>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const eng = await initEngine((r: InitProgressReport) => {
          if (!mounted) return;
          const percent = r.total ? (r.progress! / r.total) * 100 : undefined;
          setProgress({ text: r.text, percent });
        });
        if (!mounted) return;
        setEngine(eng);
        setMessages([{ id: 'welcome', role: 'assistant', content: '🎣 Welcome! Ask about fish species, techniques, or weather.', timestamp: new Date().toISOString() }]);
      } catch {
        setProgress({ text: 'Initialization failed.' });
      }
    })();
    return () => { mounted = false; };
  }, []);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    if (!input.trim() || !engine || loading) return;
    const userMsg: ChatMessage = { id: 'user_' + Date.now(), role: 'user', content: input.trim(), timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const system = 'You are a concise fishing assistant. Respond in exactly two complete sentences.';
      const raw = await complete(engine, userMsg.content, system);
      const sentences = raw.split(/(?<=[.!?])\s+/).map((s: string) => s.trim()).filter(Boolean);
      const take = sentences.slice(0, 2).join(' ');
      const formatted = take ? (/[.!?]$/.test(take) ? take : take + '.') : 'Unable to generate response.';
      setMessages(prev => [...prev, { id: 'ai_' + Date.now(), role: 'assistant', content: formatted, timestamp: new Date().toISOString() }]);
    } catch {
      setMessages(prev => [...prev, { id: 'err_' + Date.now(), role: 'assistant', content: 'Error generating response. Try again.', timestamp: new Date().toISOString() }]);
    } finally { setLoading(false); }
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <div className="ai-chat-root">
      <div className="ai-chat-header">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <div style={{ fontWeight:600, fontSize:'0.9rem' }}>Offline AI Fishing Assistant</div>
            <div style={{ fontSize:'0.65rem', color:'#94a3b8' }}>Runs in your browser • Minimal UI + connector</div>
          </div>
          <button className="reset-btn" onClick={() => setMessages([])}>Reset</button>
        </div>
        {progress.percent !== undefined && progress.percent < 100 && (
          <div className="ai-chat-progress">
            <div className="ai-chat-bar"><div className="ai-chat-bar-inner" style={{ width: `${progress.percent.toFixed(2)}%` }} /></div>
            <div style={{ marginTop:4 }}>{progress.text || 'Downloading model...'} ({progress.percent.toFixed(0)}%)</div>
          </div>
        )}
        {progress.percent !== undefined && progress.percent >= 100 && (
          <div className="ai-chat-progress" style={{ color:'#10b981' }}>Model Ready</div>
        )}
        {progress.text === 'Initialization failed.' && (
          <div className="ai-chat-progress" style={{ color:'#ef4444' }}>Initialization failed</div>
        )}
      </div>

      <div className="ai-chat-messages">
        {messages.map(m => (
          <div key={m.id} className={`ai-chat-row ${m.role}`}>
            <div className={`ai-bubble ${m.role}`}>{m.content}</div>
          </div>
        ))}
        {loading && (<div className="ai-chat-row assistant"><div className="ai-bubble assistant">…</div></div>)}
        <div ref={messagesEndRef} />
      </div>

      <div className="ai-chat-input-area">
        <textarea className="ai-chat-textarea" value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKey} placeholder="Ask about fishing... (Enter to send)" />
        <button className="ai-chat-send" disabled={!input.trim() || loading || !engine} onClick={send}>Send</button>
      </div>
    </div>
  );
};

export default AIChatSlim;
