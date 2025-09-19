import { useCallback } from 'react';
import Konva from 'konva';
import { FloorplanObject, Point } from '../types';

interface UseObjectPlacementProps {
  tool: string;
  objects: FloorplanObject[];
  setObjects: (setter: (prev: FloorplanObject[]) => FloorplanObject[]) => void;
  generateId: () => string;
}

export const useObjectPlacement = ({
  tool,
  objects,
  setObjects,
  generateId,
}: UseObjectPlacementProps) => {
  // Handle adding doors
  const handleAddDoor = useCallback(
    (position: Point) => {
      const newDoor: FloorplanObject = {
        id: generateId(),
        type: 'door',
        position,
        rotation: 0,
        width: 80,
        height: 10,
        name: 'Door',
      };
      setObjects((prev) => [...prev, newDoor]);
    },
    [generateId, setObjects]
  );

  // Handle adding windows
  const handleAddWindow = useCallback(
    (position: Point) => {
      const newWindow: FloorplanObject = {
        id: generateId(),
        type: 'window',
        position,
        rotation: 0,
        width: 120,
        height: 10,
        name: 'Window',
      };
      setObjects((prev) => [...prev, newWindow]);
    },
    [generateId, setObjects]
  );

  // Handle adding furniture
  const handleAddFurniture = useCallback(
    (position: Point, furnitureType = 'Table') => {
      const newFurniture: FloorplanObject = {
        id: generateId(),
        type: 'furniture',
        position,
        rotation: 0,
        width: 100,
        height: 60,
        name: furnitureType,
      };
      setObjects((prev) => [...prev, newFurniture]);
    },
    [generateId, setObjects]
  );

  // Handle adding electrical objects (sockets, switches, lights, sensors)
  const handleAddObject = useCallback(
    (
      position: Point,
      type: string,
      name: string,
      width: number,
      height: number
    ) => {
      const newObject: FloorplanObject = {
        id: generateId(),
        type: type as 'socket' | 'switch' | 'light' | 'sensor',
        position,
        rotation: 0,
        width,
        height,
        name,
      };
      setObjects((prev) => [...prev, newObject]);
    },
    [generateId, setObjects]
  );

  // Handle tool click for object placement
  const handleToolClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      const stage = e.target.getStage();
      if (!stage) return;

      const pos = stage.getPointerPosition();
      if (!pos) return;

      switch (tool) {
        case 'door':
          handleAddDoor(pos);
          break;
        case 'window':
          handleAddWindow(pos);
          break;
        case 'furniture':
          handleAddFurniture(pos);
          break;
        case 'socket':
          handleAddObject(pos, 'socket', 'Socket', 20, 20);
          break;
        case 'switch':
          handleAddObject(pos, 'switch', 'Switch', 20, 20);
          break;
        case 'light':
          handleAddObject(pos, 'light', 'Light', 30, 30);
          break;
        case 'sensor':
          handleAddObject(pos, 'sensor', 'Sensor', 25, 25);
          break;
      }
    },
    [tool, handleAddDoor, handleAddWindow, handleAddFurniture, handleAddObject]
  );

  // Handle object drag end
  const handleObjectDragEnd = useCallback(
    (objectId: string, newPos: Point) => {
      setObjects((prev) =>
        prev.map((obj) =>
          obj.id === objectId ? { ...obj, position: newPos } : obj
        )
      );
    },
    [setObjects]
  );

  // Rotate selected object
  const rotateSelected = useCallback(
    (selectedId: string | null) => {
      if (!selectedId) return;

      setObjects((prev) =>
        prev.map((obj) =>
          obj.id === selectedId
            ? { ...obj, rotation: (obj.rotation + 90) % 360 }
            : obj
        )
      );
    },
    [setObjects]
  );

  return {
    handleAddDoor,
    handleAddWindow,
    handleAddFurniture,
    handleAddObject,
    handleToolClick,
    handleObjectDragEnd,
    rotateSelected,
  };
};
