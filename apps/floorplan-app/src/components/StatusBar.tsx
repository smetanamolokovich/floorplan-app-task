import React from 'react';
import { Tool, FloorplanObject } from '../types';

interface StatusBarProps {
  tool: Tool;
  isDrawing: boolean;
  wallsCount: number;
  objectsCount: number;
  roomsCount: number;
  selectedId: string | null;
  objects: FloorplanObject[];
  scale: number;
  layersCount: number;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  tool,
  isDrawing,
  wallsCount,
  objectsCount,
  roomsCount,
  selectedId,
  objects,
  scale,
  layersCount,
}) => {
  const getStatusMessage = () => {
    if (tool === 'wall' && isDrawing) return 'Click to finish wall';
    if (tool === 'wall' && !isDrawing) return 'Click to start drawing a wall';
    if (tool === 'door') return 'Click to place a door';
    if (tool === 'window') return 'Click to place a window';
    if (tool === 'socket') return 'Click to place an electrical socket';
    if (tool === 'switch') return 'Click to place a light switch';
    if (tool === 'light') return 'Click to place a light fixture';
    if (tool === 'sensor') return 'Click to place a sensor';
    if (tool === 'furniture') return 'Click to place furniture';
    if (tool === 'room') return 'Click to detect rooms automatically';
    if (tool === 'select')
      return 'Click and drag objects to move • Press R to rotate • Del to delete';
    return '';
  };

  const selectedObject = selectedId
    ? objects.find((obj) => obj.id === selectedId)
    : null;

  return (
    <div
      style={{
        padding: '5px 10px',
        backgroundColor: '#e9ecef',
        fontSize: '12px',
        color: '#666',
        borderBottom: '1px solid #ccc',
      }}
    >
      {getStatusMessage()}
      <span style={{ marginLeft: '20px' }}>
        Walls: {wallsCount} | Objects: {objectsCount} | Rooms: {roomsCount}
      </span>
      {selectedObject && (
        <span style={{ marginLeft: '20px', color: '#007acc' }}>
          Selected: {selectedObject.name} • Rotation: {selectedObject.rotation}°
        </span>
      )}
      {layersCount > 0 && (
        <span style={{ marginLeft: '20px' }}>
          Scale: 1:{Math.round(1 / scale)} | Units: mm
        </span>
      )}
    </div>
  );
};
