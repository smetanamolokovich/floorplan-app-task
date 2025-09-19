import { FloorplanState, ViewportState, PlacedObject, Point2D } from '../types';

type EventCallback = (data: unknown) => void;

export class FloorplanEngine {
  private state: FloorplanState;
  private listeners: Map<string, EventCallback[]> = new Map();

  constructor() {
    this.state = this.createInitialState();
  }

  private createInitialState(): FloorplanState {
    return {
      manifest: {
        version: '1.0.0',
        metadata: {
          title: 'Untitled Floorplan',
          scale: 1,
          units: 'm',
          createdAt: new Date(),
          modifiedAt: new Date(),
        },
        layers: [],
        rooms: [],
        objects: [],
        settings: {
          showGrid: true,
          gridSize: 20,
          snapToGrid: false,
          showRoomLabels: true,
          showDimensions: false,
        },
      },
      viewport: {
        bounds: { x: 0, y: 0, width: 800, height: 600 },
        zoom: 1,
        pan: { x: 0, y: 0 },
        center: { x: 400, y: 300 },
      },
      selectedTool: 'select',
      selectedObjects: [],
      visibleLayers: new Set(),
      isLoading: false,
      loadingProgress: 0,
      error: null,
    };
  }

  on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.push(callback);
    }
  }

  off(event: string, callback: EventCallback): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: unknown): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => callback(data));
    }
  }

  getState(): FloorplanState {
    return { ...this.state };
  }

  private updateState(updates: Partial<FloorplanState>): void {
    this.state = { ...this.state, ...updates };
    this.emit('stateChanged', this.state);
  }

  async loadFile(file: File): Promise<void> {
    this.updateState({ isLoading: true, loadingProgress: 0, error: null });

    try {
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        this.updateState({ loadingProgress: i });
      }

      if (
        file.name.toLowerCase().endsWith('.dxf') ||
        file.name.toLowerCase().endsWith('.dwg')
      ) {
        await this.processDXFFile(file);
      } else if (file.name.toLowerCase().endsWith('.png')) {
        await this.processImageFile(file);
      }

      this.updateState({ isLoading: false, loadingProgress: 100 });
    } catch (error) {
      this.updateState({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to load file',
      });
    }
  }

  private async processDXFFile(file: File): Promise<void> {
    const mockLayers = [
      {
        id: 'walls',
        name: 'Walls',
        visible: true,
        locked: false,
        color: '#000000',
        lineWeight: 2,
        type: 'walls' as const,
        entities: [
          {
            id: 'line1',
            type: 'LINE' as const,
            layer: 'walls',
            start: { x: 50, y: 50 },
            end: { x: 300, y: 50 },
          },
          {
            id: 'line2',
            type: 'LINE' as const,
            layer: 'walls',
            start: { x: 300, y: 50 },
            end: { x: 300, y: 200 },
          },
        ],
      },
    ];

    const mockRooms = [
      {
        id: 'room1',
        name: 'Living Room',
        boundary: [
          { x: 50, y: 50 },
          { x: 300, y: 50 },
          { x: 300, y: 200 },
          { x: 50, y: 200 },
        ],
        center: { x: 175, y: 125 },
        area: 37500,
        perimeter: 1000,
        color: '#e0e0e0',
        detected: false,
      },
    ];

    this.updateState({
      manifest: {
        ...this.state.manifest,
        layers: mockLayers,
        rooms: mockRooms,
        metadata: {
          ...this.state.manifest.metadata,
          title: file.name,
          modifiedAt: new Date(),
        },
      },
      visibleLayers: new Set(['walls']),
    });
  }

  private async processImageFile(file: File): Promise<void> {
    const mockObjects = [
      {
        id: 'obj1',
        definitionId: 'door-standard',
        position: { x: 175, y: 50 },
        rotation: 0,
        scale: 1,
        layer: 'doors',
        type: 'door',
        properties: { width: '80', height: '200' },
      },
    ];

    this.updateState({
      manifest: {
        ...this.state.manifest,
        objects: mockObjects,
        metadata: {
          ...this.state.manifest.metadata,
          title: file.name,
          modifiedAt: new Date(),
        },
      },
    });
  }

  setViewport(viewport: Partial<ViewportState>): void {
    this.updateState({
      viewport: { ...this.state.viewport, ...viewport },
    });
  }

  zoom(factor: number, center?: Point2D): void {
    const newZoom = Math.max(
      0.1,
      Math.min(5, this.state.viewport.zoom * factor)
    );
    const viewport = { ...this.state.viewport, zoom: newZoom };

    if (center) {
      const zoomCenter = center;
      viewport.pan = {
        x:
          this.state.viewport.pan.x +
          (zoomCenter.x - this.state.viewport.pan.x) * (1 - factor),
        y:
          this.state.viewport.pan.y +
          (zoomCenter.y - this.state.viewport.pan.y) * (1 - factor),
      };
    }

    this.updateState({ viewport });
  }

  pan(delta: Point2D): void {
    this.updateState({
      viewport: {
        ...this.state.viewport,
        pan: {
          x: this.state.viewport.pan.x + delta.x,
          y: this.state.viewport.pan.y + delta.y,
        },
      },
    });
  }

  placeObject(objectDef: PlacedObject, position: Point2D): void {
    const newObject: PlacedObject = {
      ...objectDef,
      id: `obj_${Date.now()}`,
      position,
    };

    this.updateState({
      manifest: {
        ...this.state.manifest,
        objects: [...this.state.manifest.objects, newObject],
        metadata: {
          ...this.state.manifest.metadata,
          modifiedAt: new Date(),
        },
      },
    });
  }

  updateObject(objectId: string, updates: Partial<PlacedObject>): void {
    const objects = this.state.manifest.objects.map((obj) =>
      obj.id === objectId ? { ...obj, ...updates } : obj
    );

    this.updateState({
      manifest: {
        ...this.state.manifest,
        objects,
        metadata: {
          ...this.state.manifest.metadata,
          modifiedAt: new Date(),
        },
      },
    });
  }

  deleteObject(objectId: string): void {
    const objects = this.state.manifest.objects.filter(
      (obj) => obj.id !== objectId
    );

    this.updateState({
      manifest: {
        ...this.state.manifest,
        objects,
        metadata: {
          ...this.state.manifest.metadata,
          modifiedAt: new Date(),
        },
      },
      selectedObjects: this.state.selectedObjects.filter(
        (id) => id !== objectId
      ),
    });
  }

  selectObjects(objectIds: string[]): void {
    this.updateState({ selectedObjects: objectIds });
  }

  setTool(tool: FloorplanState['selectedTool']): void {
    this.updateState({ selectedTool: tool });
  }

  toggleLayerVisibility(layerId: string): void {
    const visibleLayers = new Set(this.state.visibleLayers);
    if (visibleLayers.has(layerId)) {
      visibleLayers.delete(layerId);
    } else {
      visibleLayers.add(layerId);
    }
    this.updateState({ visibleLayers });
  }

  async exportFloorplan(format: 'json' | 'dxf' | 'png'): Promise<Blob> {
    switch (format) {
      case 'json':
        return new Blob([JSON.stringify(this.state.manifest, null, 2)], {
          type: 'application/json',
        });

      case 'dxf':
        return new Blob(['Mock DXF content'], { type: 'application/dxf' });

      case 'png':
        return new Blob(['Mock PNG data'], { type: 'image/png' });

      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  async detectRooms(): Promise<void> {
    this.updateState({ isLoading: true });

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const detectedRooms = [
        {
          id: 'detected_room_1',
          name: 'Detected Room',
          boundary: [
            { x: 100, y: 100 },
            { x: 250, y: 100 },
            { x: 250, y: 180 },
            { x: 100, y: 180 },
          ],
          center: { x: 175, y: 140 },
          area: 12000,
          perimeter: 460,
          color: '#f0f0f0',
          detected: true,
        },
      ];

      this.updateState({
        manifest: {
          ...this.state.manifest,
          rooms: [...this.state.manifest.rooms, ...detectedRooms],
        },
        isLoading: false,
      });

      this.emit('roomDetected', detectedRooms);
    } catch {
      this.updateState({
        isLoading: false,
        error: 'Failed to detect rooms',
      });
    }
  }

  destroy(): void {
    this.listeners.clear();
  }
}
