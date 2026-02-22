import React, { useState, useRef, useEffect } from 'react';

export default function ChatPanel({ messages, onSendMessage, users }) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`chat-panel ${isOpen ? 'open' : ''}`}>
      {!isOpen ? (
        <button className="chat-toggle" onClick={() => setIsOpen(true)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
          {messages.length > 0 && <span className="chat-badge">{messages.length}</span>}
        </button>
      ) : (
        <div className="chat-container">
          <div className="chat-header">
            <span>Chat ({users.length + 1} online)</span>
            <button className="chat-close" onClick={() => setIsOpen(false)}>✕</button>
          </div>
          
          <div className="chat-users">
            {users.map(user => (
              <span key={user.id} className="chat-user" style={{ color: user.color }}>
                ● {user.name}
              </span>
            ))}
          </div>

          <div className="chat-messages">
            {messages.length === 0 ? (
              <div className="chat-empty">No messages yet</div>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className="chat-message">
                  <span className="chat-time">{formatTime(msg.timestamp)}</span>
                  <span className="chat-author" style={{ color: msg.userColor }}>
                    {msg.userName}
                  </span>
                  <span className="chat-text">{msg.message}</span>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-input" onSubmit={handleSubmit}>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type a message..."
              autoFocus
            />
            <button type="submit">Send</button>
          </form>
        </div>
      )}
    </div>
  );
}
