import React, { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../../config/firebase';
import { Sparkles, LogIn, CheckCircle, AlertCircle } from 'lucide-react';

const Login = () => {
  const [authState, setAuthState] = useState('idle'); // 'idle', 'loading', 'success', 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const handleGoogleSignIn = async () => {
    setAuthState('loading');
    setErrorMessage('');
    
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthState('success');
      // Success state will be visible briefly before App.jsx detects auth change
    } catch (error) {
      console.error("Error signing in with Google:", error);
      setAuthState('error');
      setErrorMessage(error.code === 'auth/popup-closed-by-user' 
        ? 'Sign-in was cancelled. Please try again.'
        : 'Failed to sign in. Please check your connection and try again.');
      
      // Reset to idle after animation completes
      setTimeout(() => {
        setAuthState('idle');
      }, 3000);
    }
  };

  // Generate 12 particles with random positions and animation delays
  const particles = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    delay: `${Math.random() * 5}s`,
    duration: `${15 + Math.random() * 10}s`,
    size: `${4 + Math.random() * 8}px`
  }));

  // Generate success particles (burst effect)
  const successParticles = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2;
    const distance = 60 + Math.random() * 40;
    return {
      id: i,
      tx: `${Math.cos(angle) * distance}px`,
      ty: `${Math.sin(angle) * distance}px`,
      delay: `${i * 50}ms`,
      size: `${6 + Math.random() * 6}px`
    };
  });

  return (
    <div className="login-container">
      {/* Animated gradient background */}
      <div className="login-animated-bg" aria-hidden="true"></div>
      
      {/* Floating particles */}
      <div className="login-particles" aria-hidden="true">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="particle"
            style={{
              left: particle.left,
              top: particle.top,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
              width: particle.size,
              height: particle.size
            }}
          />
        ))}
      </div>

      {/* Login panel with glassmorphism and entrance animation */}
      <div 
        className={`login-box glass-panel login-panel-enter ${authState === 'error' ? 'login-error-shake' : ''}`} 
        role="main" 
        aria-labelledby="login-heading"
      >
        {/* Error message slide-down */}
        {authState === 'error' && (
          <div className="login-error-message" role="alert" aria-live="assertive">
            <AlertCircle size={20} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Success state overlay */}
        {authState === 'success' && (
          <div className="login-success-overlay" role="status" aria-live="polite">
            <div className="login-success-checkmark">
              <CheckCircle size={64} />
            </div>
            {/* Success particle burst */}
            <div className="login-success-particles" aria-hidden="true">
              {successParticles.map((particle) => (
                <div
                  key={particle.id}
                  className="success-particle"
                  style={{
                    '--tx': particle.tx,
                    '--ty': particle.ty,
                    animationDelay: particle.delay,
                    width: particle.size,
                    height: particle.size
                  }}
                />
              ))}
            </div>
          </div>
        )}

        <div className="login-header">
          <div className="logo-pulse login-logo-enter" aria-hidden="true">
            <Sparkles size={48} color="white" />
          </div>
          <h1 id="login-heading" className="login-title-enter">AI Research Assistant</h1>
          <p className="login-subtitle-enter">Login to explore your documents and start chatting with your AI assistant.</p>
        </div>
        
        <button 
          className="google-btn login-button-enter" 
          onClick={handleGoogleSignIn}
          disabled={authState === 'loading' || authState === 'success'}
          aria-label="Sign in with Google"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google logo" className="google-icon" />
          <span>
            {authState === 'loading' ? 'Signing in...' : 
             authState === 'success' ? 'Success!' : 
             'Sign in with Google'}
          </span>
          <LogIn size={20} className="login-icon" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default Login;
