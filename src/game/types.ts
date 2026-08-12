export type CarColor = 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'orange';
export type ObstacleType = 'barrier' | 'tree' | 'pole' | 'truck';
export type Direction = 'up' | 'down' | 'left' | 'right';

export interface CarSpec {
  color: CarColor;
  r: number;
  c: number;
}

export interface SlotSpec {
  color: CarColor;
  r: number;
  c: number;
}

export interface ObstacleSpec {
  type: ObstacleType;
  r: number;
  c: number;
}

export interface Level {
  id: number;
  gridW: number;
  gridH: number;
  cars: CarSpec[];
  slots: SlotSpec[];
  obstacles: ObstacleSpec[];
  optimalMoves: number;
  moveLimit?: number;
}

export interface CarState {
  color: CarColor;
  r: number;
  c: number;
  parked: boolean;
}

export interface MoveResult {
  /** Path of cells travelled, excluding start (empty = blocked, no move). */
  path: { r: number; c: number }[];
  parked: boolean;
}

export interface Hint {
  carIndex: number;
  dir: Direction;
}
