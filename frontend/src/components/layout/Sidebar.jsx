import React, { useRef, useEffect } from 'react';
import { MessageSquarePlus, MessageSquare, LogOut, Loader2 } from 'lucide-react';
import { auth } from '../../config/firebase';
import { signOut } from 'firebase/auth';
import DocumentWidget from './DocumentWidget';

const Sidebar = ({ user, refreshTrigger, chatSessions, sessionsLoading, activeSessionId, onSelectSession, onNewChat }) => {
  const historyListRef = useRef(null);
  const sidebarRef = useRef(null);

  const handleLogout = () => {
    signOut(auth);
  };

  // Create ripple effect on click
  const createRipple = (event) => {
    const button = event.currentTarget;
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    ripple.classList.add('history-item-ripple');

    button.appendChild(ripple);

    // Remove ripple after animation completes
    setTimeout(() => {
      ripple.remove();
    }, 600);
  };

  const handleHistoryItemClick = (sessionId, event) => {
    createRipple(event);
    onSelectSession(sessionId);
  };

  // Parallax scroll effect for background gradient
  useEffect(() => {
    const historyList = historyListRef.current;
    const sidebar = sidebarRef.current;
    
    if (!historyList || !sidebar) return;

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const handleScroll = () => {
      const scrollTop = historyList.scrollTop;
      const maxScroll = historyList.scrollHeight - historyList.clientHeight;
      
      if (maxScroll > 0) {
        // Move gradient at 0.5x speed (parallax effect)
        const parallaxOffset = (scrollTop / maxScroll) * 50;
        const beforeElement = sidebar.querySelector('::before');
        if (sidebar) {
          sidebar.style.setProperty('--parallax-offset', `${parallaxOffset}%`);
        }
      }
    };

    historyList.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      historyList.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div ref={sidebarRef} className="sidebar glass-panel" role="navigation" aria-label="Chat navigation">
      <button className="new-chat-btn primary" onClick={onNewChat} aria-label="Start new chat">
        <MessageSquarePlus size={20} aria-hidden="true" />
        <span>New Chat</span>
      </button>

      <div ref={historyListRef} className="history-list" role="list" aria-label="Chat history">
        {sessionsLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '16px' }} role="status" aria-label="Loading chat history" aria-live="polite">
            <Loader2 size={18} className="spin" aria-hidden="true" />
          </div>
        ) : chatSessions.length === 0 ? (
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', padding: '8px 12px' }} role="status">
            No past chats yet.
          </p>
        ) : (
          chatSessions.map((session) => (
            <div
              key={session.session_id}
              className={`history-item ${session.session_id === activeSessionId ? 'active' : ''}`}
              onClick={(e) => handleHistoryItemClick(session.session_id, e)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleHistoryItemClick(session.session_id, e);
                }
              }}
              role="listitem"
              tabIndex={0}
              aria-label={`Select chat: ${session.title}`}
              aria-current={session.session_id === activeSessionId ? 'true' : 'false'}
              title={session.title}
            >
              <MessageSquare size={16} style={{ flexShrink: 0 }} aria-hidden="true" />
              <span style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                flex: 1
              }}>
                {session.title}
              </span>
            </div>
          ))
        )}
      </div>

      <DocumentWidget refreshTrigger={refreshTrigger} />

      <div className="user-profile-block">
        <div className="user-info">
          <img
            src={user?.photoURL || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'}
            alt={`${user?.displayName || 'User'}'s profile picture`}
            className="profile-pic"
          />
          <div className="user-details">
            <span className="user-name">{user?.displayName || 'User'}</span>
            <span className="user-email">{user?.email}</span>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout} title="Sign Out" aria-label="Sign out">
          <LogOut size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
