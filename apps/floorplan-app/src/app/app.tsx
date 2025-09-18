import React, { useState } from 'react';
import { FloorplanEditor } from '../components/FloorplanEditor';
import { FloorplanState } from '../types';

export function App() {
  const [state, setState] = useState<FloorplanState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleStateChange = (newState: FloorplanState) => {
    setState(newState);
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setTimeout(() => setError(null), 5000);
  };

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ 
        background: '#2c3e50', 
        color: 'white', 
        padding: '10px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 1000
      }}>
        <h1 style={{ margin: 0, fontSize: '18px' }}>
          <span role="img" aria-label="house">🏠</span> Floorplan Editor
        </h1>
        <div style={{ fontSize: '14px', display: 'flex', gap: '20px' }}>
          {state && (
            <>
              <span>Objects: {state.manifest?.objects.length || 0}</span>
              <span>Rooms: {state.manifest?.rooms.length || 0}</span>
              <span>Zoom: {state.viewport.zoom.toFixed(1)}x</span>
            </>
          )}
        </div>
      </div>

      {/* Main editor */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <FloorplanEditor
          width={window.innerWidth}
          height={window.innerHeight - 80}
          onStateChange={handleStateChange}
          onError={handleError}
        />
      </div>

      {/* Error display */}
      {error && (
        <div style={{
          position: 'absolute',
          top: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: '#e74c3c',
          color: 'white',
          padding: '10px 20px',
          borderRadius: '4px',
          zIndex: 1000
        }}>
          {error}
        </div>
      )}
    </div>
  );
}

export default App;
