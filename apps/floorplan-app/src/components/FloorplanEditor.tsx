import React, { useRef, useCallback } from 'react';
import { Stage, Layer } from 'react-konva';
import Konva from 'konva';

// Hooks
import { useFloorplanState } from '../hooks/useFloorplanState';
import { useWallDrawing } from '../hooks/useWallDrawing';
import { useObjectPlacement } from '../hooks/useObjectPlacement';
import { useRoomDetection } from '../hooks/useRoomDetection';

// Components
import { Toolbar } from './Toolbar';
import { StatusBar } from './StatusBar';
import { GridRenderer } from './GridRenderer';
import { WallRenderer } from './WallRenderer';
import { RoomRenderer } from './RoomRenderer';
import { ObjectRenderer } from './ObjectRenderer';

// Services
import { FileOperationsService } from '../services/FileOperations';

interface FloorplanEditorProps {
  width: number;
  height: number;
}

export const FloorplanEditor: React.FC<FloorplanEditorProps> = ({
  width,
  height,
}) => {
  const stageRef = useRef<Konva.Stage>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State management
  const {
    tool,
    walls,
    rooms,
    objects,
    layers,
    isDrawing,
    currentWall,
    selectedId,
    scale,
    showGrid,
    isLoading,
    setTool,
    setWalls,
    setRooms,
    setObjects,
    setLayers,
    setIsDrawing,
    setCurrentWall,
    setSelectedId,
    setShowGrid,
    setImportedData,
    setIsLoading,
    generateId,
    clearAll,
    deleteSelected,
  } = useFloorplanState();

  // Wall drawing logic
  const { handleStageMouseDown } = useWallDrawing({
    tool,
    isDrawing,
    currentWall,
    walls,
    setWalls,
    setIsDrawing,
    setCurrentWall,
    generateId,
  });

  // Object placement logic
  const {
    handleToolClick,
    handleObjectDragEnd,
    rotateSelected: rotateSelectedObject,
  } = useObjectPlacement({
    tool,
    objects,
    setObjects,
    generateId,
  });

  // Room detection logic
  const { handleRoomDetectionAtPosition } = useRoomDetection({
    walls,
    rooms,
    setRooms,
  });

  // Enhanced tool click handler that includes room detection
  const handleEnhancedToolClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      const stage = e.target.getStage();
      if (!stage) return;

      const pos = stage.getPointerPosition();
      if (!pos) return;

      if (tool === 'room') {
        handleRoomDetectionAtPosition(pos);
      } else {
        handleToolClick(e);
      }
    },
    [tool, handleRoomDetectionAtPosition, handleToolClick]
  );

  // File operations
  const handleFileImport = useCallback(
    async (file: File) => {
      setIsLoading(true);
      try {
        const {
          importedData,
          walls: importedWalls,
          layers: importedLayers,
        } = await FileOperationsService.handleFileImport(file);

        setImportedData(importedData);
        setLayers(importedLayers);
        setWalls(importedWalls);
      } catch (error) {
        console.error('Import failed:', error);
      } finally {
        setIsLoading(false);
      }
    },
    [setIsLoading, setImportedData, setLayers, setWalls]
  );

  const handleExport = useCallback(() => {
    FileOperationsService.exportFloorplan(
      walls,
      rooms,
      objects,
      layers,
      scale,
      width,
      height
    );
  }, [walls, rooms, objects, layers, scale, width, height]);

  // Selection and interaction handlers
  const handleWallClick = useCallback(
    (wallId: string) => {
      setSelectedId(wallId);
    },
    [setSelectedId]
  );

  const handleRoomClick = useCallback(
    (roomId: string) => {
      setSelectedId(roomId);
    },
    [setSelectedId]
  );

  const handleObjectClick = useCallback(
    (objectId: string) => {
      setSelectedId(objectId);
    },
    [setSelectedId]
  );

  const rotateSelected = useCallback(() => {
    rotateSelectedObject(selectedId);
  }, [rotateSelectedObject, selectedId]);

  // Keyboard shortcuts
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteSelected();
      }
      if (e.key === 'Escape') {
        setSelectedId(null);
        setCurrentWall(null);
        setIsDrawing(false);
      }
      if (e.key === 'r' || e.key === 'R') {
        rotateSelected();
      }
    },
    [
      deleteSelected,
      rotateSelected,
      setSelectedId,
      setCurrentWall,
      setIsDrawing,
    ]
  );

  return (
    <div className="floorplan-editor" onKeyDown={handleKeyDown} tabIndex={0}>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".dxf,.dwg,.png,.jpg,.jpeg"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileImport(file);
        }}
      />

      {/* Toolbar */}
      <Toolbar
        tool={tool}
        setTool={setTool}
        showGrid={showGrid}
        setShowGrid={setShowGrid}
        selectedId={selectedId}
        onImport={() => fileInputRef.current?.click()}
        onExport={handleExport}
        onRotateSelected={rotateSelected}
        onDeleteSelected={deleteSelected}
        onClearAll={clearAll}
      />

      {/* Status Bar */}
      <StatusBar
        tool={tool}
        isDrawing={isDrawing}
        wallsCount={walls.length}
        objectsCount={objects.length}
        roomsCount={rooms.length}
        selectedId={selectedId}
        objects={objects}
        scale={scale}
        layersCount={layers.length}
      />

      {/* Canvas */}
      <Stage
        width={width}
        height={height - 100} // Account for toolbar height
        ref={stageRef}
        onMouseDown={
          tool === 'wall' ? handleStageMouseDown : handleEnhancedToolClick
        }
        style={{
          border: '1px solid #ddd',
          cursor: tool === 'select' ? 'default' : 'crosshair',
        }}
      >
        <Layer>
          {/* Grid */}
          <GridRenderer width={width} height={height} showGrid={showGrid} />

          {/* Walls */}
          <WallRenderer
            walls={walls}
            selectedId={selectedId}
            currentWall={currentWall}
            isDrawing={isDrawing}
            onWallClick={handleWallClick}
          />

          {/* Rooms */}
          <RoomRenderer
            rooms={rooms}
            selectedId={selectedId}
            onRoomClick={handleRoomClick}
          />

          {/* Objects */}
          <ObjectRenderer
            objects={objects}
            selectedId={selectedId}
            tool={tool}
            onObjectClick={handleObjectClick}
            onObjectDragEnd={handleObjectDragEnd}
          />
        </Layer>
      </Stage>

      {/* Loading indicator */}
      {isLoading && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(0,0,0,0.8)',
            color: 'white',
            padding: '20px',
            borderRadius: '8px',
          }}
        >
          Loading...
        </div>
      )}
    </div>
  );
};
