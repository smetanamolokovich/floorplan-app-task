import { useCallback } from 'react';
import Konva from 'konva';
import { Wall, Point } from '../types';

interface UseWallDrawingProps {
  tool: string;
  isDrawing: boolean;
  currentWall: Point | null;
  walls: Wall[];
  setWalls: (setter: (prev: Wall[]) => Wall[]) => void;
  setIsDrawing: (drawing: boolean) => void;
  setCurrentWall: (wall: Point | null) => void;
  generateId: () => string;
}

export const useWallDrawing = ({
  tool,
  isDrawing,
  currentWall,
  walls,
  setWalls,
  setIsDrawing,
  setCurrentWall,
  generateId,
}: UseWallDrawingProps) => {
  const handleStageMouseDown = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      if (tool !== 'wall') return;

      const stage = e.target.getStage();
      if (!stage) return;

      const pos = stage.getPointerPosition();
      if (!pos) return;

      if (!isDrawing) {
        // Start drawing a wall
        setCurrentWall(pos);
        setIsDrawing(true);
      } else {
        // Finish drawing a wall
        if (currentWall) {
          const newWall: Wall = {
            id: generateId(),
            start: currentWall,
            end: pos,
            thickness: 10,
          };
          setWalls((prev) => [...prev, newWall]);
        }
        setCurrentWall(null);
        setIsDrawing(false);
      }
    },
    [
      tool,
      isDrawing,
      currentWall,
      setIsDrawing,
      setCurrentWall,
      setWalls,
      generateId,
    ]
  );

  return {
    handleStageMouseDown,
  };
};
