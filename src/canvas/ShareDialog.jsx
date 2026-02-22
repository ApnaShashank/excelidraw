import React, { useState } from 'react';

export default function ShareDialog({ roomId, onClose }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}/canvas?room=${roomId}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="share-dialog-overlay" onClick={onClose}>
      <div className="share-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="share-header">
          <h3>Share Board</h3>
          <button className="share-close" onClick={onClose}>✕</button>
        </div>
        
        <div className="share-content">
          <p>Anyone with this link can join and collaborate:</p>
          
          <div className="share-link-box">
            <input 
              type="text" 
              value={shareUrl} 
              readOnly 
              onClick={(e) => e.target.select()}
            />
            <button onClick={handleCopy}>
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <div className="share-info">
            <div className="share-info-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <span>Real-time collaboration enabled</span>
            </div>
            <div className="share-info-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>Changes sync instantly</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
