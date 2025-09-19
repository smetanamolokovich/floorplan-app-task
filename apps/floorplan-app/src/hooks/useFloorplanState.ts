import { useState, useCallback } from 'react';
import {
  Tool,
  Wall,
  Room,
  FloorplanObject,
  FloorplanLayer,
  Point,
  ImportedFloorplan,
} from '../types';

export interface FloorplanState {
  // Core state
  tool: Tool;
  walls: Wall[];
  rooms: Room[];
  objects: FloorplanObject[];
  layers: FloorplanLayer[];

  // Drawing state
  isDrawing: boolean;
  currentWall: Point | null;
  selectedId: string | null;

  // View state
  scale: number;
  pan: { x: number; y: number };
  showGrid: boolean;

  // Import state
  importedData: ImportedFloorplan | null;
  isLoading: boolean;
}

export const useFloorplanState = () => {
  const [tool, setTool] = useState<Tool>('select');
  const [walls, setWalls] = useState<Wall[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [objects, setObjects] = useState<FloorplanObject[]>([]);
  const [layers, setLayers] = useState<FloorplanLayer[]>([]);

  const [isDrawing, setIsDrawing] = useState(false);
  const [currentWall, setCurrentWall] = useState<Point | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showGrid, setShowGrid] = useState(true);

  const [importedData, setImportedData] = useState<ImportedFloorplan | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);

  // Generate unique ID
  const generateId = useCallback(
    () => Math.random().toString(36).substr(2, 9),
    []
  );

  // Clear all data
  const clearAll = useCallback(() => {
    setWalls([]);
    setRooms([]);
    setObjects([]);
    setCurrentWall(null);
    setIsDrawing(false);
    setSelectedId(null);
  }, []);

  // Delete selected item
  const deleteSelected = useCallback(() => {
    if (!selectedId) return;

    setWalls((prev) => prev.filter((wall) => wall.id !== selectedId));
    setObjects((prev) => prev.filter((obj) => obj.id !== selectedId));
    setRooms((prev) => prev.filter((room) => room.id !== selectedId));
    setSelectedId(null);
  }, [selectedId]);

  // Layer management
  const toggleLayerVisibility = useCallback((layerId: string) => {
    setLayers((prev) =>
      prev.map((layer) =>
        layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
      )
    );
  }, []);

  return {
    // State
    tool,
    walls,
    rooms,
    objects,
    layers,
    isDrawing,
    currentWall,
    selectedId,
    scale,
    pan,
    showGrid,
    importedData,
    isLoading,

    // Setters
    setTool,
    setWalls,
    setRooms,
    setObjects,
    setLayers,
    setIsDrawing,
    setCurrentWall,
    setSelectedId,
    setScale,
    setPan,
    setShowGrid,
    setImportedData,
    setIsLoading,

    // Actions
    generateId,
    clearAll,
    deleteSelected,
    toggleLayerVisibility,
  };
};
