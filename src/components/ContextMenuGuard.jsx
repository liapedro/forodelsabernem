import React, { useEffect, useState } from 'react';

export default function ContextMenuGuard({ children }) {
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    const handleContextMenu = (e) => {
      e.preventDefault();
      setShowWarning(true);
      
      // Auto-hide the warning after 3 seconds
      const timer = setTimeout(() => setShowWarning(false), 3000);
      return () => clearTimeout(timer);
    };

    document.addEventListener('contextmenu', handleContextMenu);
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, []);

  return (
    <>
      {children}
      {showWarning && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.85)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          backdropFilter: 'blur(8px)'
        }}>
          <div style={{
            background: '#1a1a1a',
            border: '2px solid #ff3333',
            padding: '2rem 3rem',
            borderRadius: '1rem',
            textAlign: 'center',
            boxShadow: '0 0 40px rgba(255, 51, 51, 0.4)',
            color: 'white',
            maxWidth: '90%'
          }}>
            <h2 style={{ margin: '0 0 1rem 0', color: '#ff3333', fontSize: '1.8rem', fontWeight: 'bold' }}>
              ⚠️ Acción Bloqueada
            </h2>
            <p style={{ margin: 0, color: '#aaaaaa', fontSize: '1.2rem', lineHeight: '1.5' }}>
              El uso del clic derecho y la inspección<br/>
              están restringidos en esta plataforma.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
