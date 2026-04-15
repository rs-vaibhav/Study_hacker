import { useState, useRef, useEffect } from 'react';
import { useAI } from '../hooks/useAI';
import { useApp } from '../contexts/AppContext';

export default function AIChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'model', text: "Hey! I'm Zero, your AI study coach. 🎓\n\nAsk me anything — study tips, time management, subject help, or just need some motivation!" },
  ]);
  const [input, setInput] = useState('');
  const { chatMessage, loading, hasKey } = useAI();
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: 'user', text };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');

    const response = await chatMessage(updatedMessages.map((m) => ({ role: m.role, text: m.text })));
    if (response) {
      setMessages((prev) => [...prev, { role: 'model', text: response }]);
    }
  }

  return (
    <>
      <button
        className="ai-chat-toggle"
        onClick={() => setOpen((o) => !o)}
        title="AI Study Coach"
      >
        {open ? '✕' : '🤖'}
      </button>

      {open && (
        <div className="ai-chat-panel glass">
          <div className="ai-chat-header">
            <div className="row" style={{ gap: '0.5rem' }}>
              <span style={{ fontSize: '1.2rem' }}>🤖</span>
              <div>
                <strong style={{ fontSize: '0.9rem' }}>Zero — AI Coach</strong>
                <p className="muted" style={{ fontSize: '0.75rem', margin: 0 }}>
                  {hasKey ? 'Powered by Gemini' : 'Set API key in Settings'}
                </p>
              </div>
            </div>
            <button
              className="btn-ghost btn-sm"
              onClick={() =>
                setMessages([
                  { role: 'model', text: "Chat cleared! What can I help you with? 🎓" },
                ])
              }
              style={{ fontSize: '0.75rem' }}
            >
              Clear
            </button>
          </div>

          <div className="ai-chat-messages" ref={scrollRef}>
            {messages.map((msg, i) => (
              <div key={i} className={`chat-msg ${msg.role === 'user' ? 'user' : 'ai'}`}>
                {msg.text}
              </div>
            ))}
            {loading && (
              <div className="chat-msg ai">
                <span className="loading-dots">Thinking</span>
              </div>
            )}
          </div>

          <form className="ai-chat-input" onSubmit={send}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={hasKey ? 'Ask Zero anything...' : 'Set API key first'}
              disabled={!hasKey || loading}
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={!hasKey || loading || !input.trim()}
            >
              ➤
            </button>
          </form>
        </div>
      )}
    </>
  );
}
