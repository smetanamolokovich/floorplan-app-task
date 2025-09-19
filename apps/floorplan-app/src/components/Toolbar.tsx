import React from 'react';
import { Tool } from '../types';

interface ToolbarProps {
  tool: Tool;
  setTool: (tool: Tool) => void;
  showGrid: boolean;
  setShowGrid: (show: boolean) => void;
  selectedId: string | null;
  onImport: () => void;
  onExport: () => void;
  onRotateSelected: () => void;
  onDeleteSelected: () => void;
  onClearAll: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  tool,
  setTool,
  showGrid,
  setShowGrid,
  selectedId,
  onImport,
  onExport,
  onRotateSelected,
  onDeleteSelected,
  onClearAll,
}) => {
  const buttonStyle = (isActive: boolean) => ({
    padding: '8px 16px',
    backgroundColor: isActive ? '#007acc' : '#fff',
    color: isActive ? '#fff' : '#000',
    border: '1px solid #ccc',
    borderRadius: '4px',
    cursor: 'pointer',
  });

  return (
    <div
      className="toolbar"
      style={{
        padding: '10px',
        borderBottom: '1px solid #ccc',
        backgroundColor: '#f5f5f5',
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        alignItems: 'center',
      }}
    >
      {/* File Operations */}
      <div style={{ display: 'flex', gap: '5px', marginRight: '15px' }}>
        <button
          onClick={onImport}
          style={{
            ...buttonStyle(false),
            backgroundColor: '#007acc',
            color: '#fff',
          }}
        >
          📁 Import DXF/DWG
        </button>
        <button
          onClick={onExport}
          style={{
            ...buttonStyle(false),
            backgroundColor: '#28a745',
            color: '#fff',
          }}
        >
          💾 Export JSON
        </button>
      </div>

      {/* Drawing Tools */}
      <div style={{ display: 'flex', gap: '5px', marginRight: '15px' }}>
        <button
          onClick={() => setTool('select')}
          style={buttonStyle(tool === 'select')}
        >
          ↖️ Select
        </button>
        <button
          onClick={() => setTool('wall')}
          style={buttonStyle(tool === 'wall')}
        >
          🧱 Wall
        </button>
        <button
          onClick={() => setTool('room')}
          style={buttonStyle(tool === 'room')}
        >
          🏠 Room
        </button>
      </div>

      {/* Object Tools */}
      <div style={{ display: 'flex', gap: '5px', marginRight: '15px' }}>
        <button
          onClick={() => setTool('door')}
          style={buttonStyle(tool === 'door')}
        >
          🚪 Door
        </button>
        <button
          onClick={() => setTool('window')}
          style={buttonStyle(tool === 'window')}
        >
          🪟 Window
        </button>
        <button
          onClick={() => setTool('socket')}
          style={buttonStyle(tool === 'socket')}
        >
          🔌 Socket
        </button>
        <button
          onClick={() => setTool('switch')}
          style={buttonStyle(tool === 'switch')}
        >
          💡 Switch
        </button>
        <button
          onClick={() => setTool('light')}
          style={buttonStyle(tool === 'light')}
        >
          💡 Light
        </button>
        <button
          onClick={() => setTool('sensor')}
          style={buttonStyle(tool === 'sensor')}
        >
          📡 Sensor
        </button>
      </div>

      {/* View Controls */}
      <div style={{ display: 'flex', gap: '5px', marginRight: '15px' }}>
        <button
          onClick={() => setShowGrid(!showGrid)}
          style={buttonStyle(showGrid)}
        >
          ⊞ Grid
        </button>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '5px', marginLeft: 'auto' }}>
        {selectedId && (
          <>
            <button
              onClick={onRotateSelected}
              style={{
                ...buttonStyle(false),
                backgroundColor: '#17a2b8',
                color: '#fff',
              }}
            >
              ↻ Rotate
            </button>
            <button
              onClick={onDeleteSelected}
              style={{
                ...buttonStyle(false),
                backgroundColor: '#ffc107',
                color: '#000',
              }}
            >
              🗑️ Delete
            </button>
          </>
        )}
        <button
          onClick={onClearAll}
          style={{
            ...buttonStyle(false),
            backgroundColor: '#dc3545',
            color: '#fff',
          }}
        >
          🗑️ Clear All
        </button>
      </div>
    </div>
  );
};
