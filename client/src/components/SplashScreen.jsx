import React from 'react';

const SplashScreen = () => {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: '#0f1016',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 9999,
      transition: 'opacity 0.8s ease'
    }}>
      <div style={{
        textAlign: 'center',
        animation: 'fadeInUp 1s ease-out'
      }}>
        <h1 style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '4rem',
          fontWeight: 800,
          background: 'linear-gradient(135deg, #fff 0%, #ff4766 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '1rem',
          letterSpacing: '-2px'
        }}>
          GatherX
        </h1>
        <p style={{
          color: '#94a3b8',
          fontSize: '1.1rem',
          letterSpacing: '4px',
          textTransform: 'uppercase',
          fontWeight: 500,
          animation: 'pulseScale 2s infinite'
        }}>
          University Events Reimagined
        </p>
      </div>

      {/* Loading bar */}
      <div style={{
        position: 'absolute',
        bottom: '15%',
        width: '200px',
        height: '2px',
        background: 'rgba(255,255,255,0.1)',
        borderRadius: '2px',
        overflow: 'hidden'
      }}>
        <div style={{
          width: '100%',
          height: '100%',
          background: '#ff4766',
          animation: 'loadingProgress 2s ease-in-out forwards'
        }}></div>
      </div>

      <style>
        {`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes pulseScale {
            0%, 100% { opacity: 0.6; transform: scale(1); }
            50% { opacity: 1; transform: scale(1.05); }
          }
          @keyframes loadingProgress {
            from { width: 0%; }
            to { width: 100%; }
          }
        `}
      </style>
    </div>
  );
};

export default SplashScreen;
