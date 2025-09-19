// Core geometric types
export interface Point2D {
  x: number;
  y: number;
}

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Viewport and state
export interface ViewportState {
  bounds: Bounds;
  zoom: number;
  pan: Point2D;
  center: Point2D;
}

// Layer and entity types
export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  color: string;
  lineWeight: number;
  entities: Entity[];
  type:
    | 'walls'
    | 'electrical'
    | 'plumbing'
    | 'furniture'
    | 'annotations'
    | 'custom';
}

export interface Entity {
  id: string;
  type: 'LINE' | 'POLYLINE' | 'CIRCLE' | 'ARC' | 'TEXT';
  layer: string;
  color?: string;
  lineWeight?: number;
}

export interface LineEntity extends Entity {
  type: 'LINE';
  start: Point2D;
  end: Point2D;
}

// Object placement
export interface PlacedObject {
  id: string;
  definitionId: string;
  position: Point2D;
  rotation: number;
  scale: number;
  layer: string;
  room?: string;
  properties: Record<string, string | number | boolean>;
  type: string;
}

// Main floorplan state
export interface FloorplanManifest {
  version: string;
  metadata: {
    title: string;
    description?: string;
    scale: number;
    units: 'mm' | 'cm' | 'm' | 'in' | 'ft';
    createdAt: Date;
    modifiedAt: Date;
  };
  layers: Layer[];
  rooms: Room[];
  objects: PlacedObject[];
  settings: {
    showGrid: boolean;
    gridSize: number;
    snapToGrid: boolean;
    showRoomLabels: boolean;
    showDimensions: boolean;
  };
}

export interface FloorplanState {
  manifest: FloorplanManifest;
  viewport: ViewportState;
  selectedTool: 'select' | 'pan' | 'zoom' | 'measure' | 'place-object';
  selectedObjects: string[];
  visibleLayers: Set<string>;
  isLoading: boolean;
  loadingProgress: number;
  error: string | null;
}

export interface Point {
  x: number;
  y: number;
}

export interface Wall {
  id: string;
  start: Point;
  end: Point;
  thickness: number;
  layer?: string;
}

export interface FloorplanLayer {
  id: string;
  name: string;
  visible: boolean;
  color: string;
  entities: any[];
}

export interface Room {
  id: string;
  name: string;
  boundary: Point[];
  area: number;
  color: string;
  center: Point;
  detected: boolean;
}

export interface FloorplanObject {
  id: string;
  type:
    | 'door'
    | 'window'
    | 'furniture'
    | 'socket'
    | 'switch'
    | 'light'
    | 'sensor';
  position: Point;
  rotation: number;
  width: number;
  height: number;
  name: string;
  properties?: Record<string, any>;
}

export interface ImportedFloorplan {
  layers: FloorplanLayer[];
  entities: any[];
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
  scale: number;
  units: string;
}

export type Tool =
  | 'select'
  | 'wall'
  | 'door'
  | 'window'
  | 'room'
  | 'furniture'
  | 'socket'
  | 'switch'
  | 'light'
  | 'sensor'
  | 'pan';
