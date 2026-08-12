import {
  applyMove,
  computeMove,
  findHint,
  initialCarStates,
  isWin,
  starsForMoves,
} from '../src/game/engine';
import type { Level } from '../src/game/types';

const level: Level = {
  id: 1,
  gridW: 4,
  gridH: 4,
  optimalMoves: 2,
  // ·  ·  ·  🅑    (slot blue at 0,3)
  // ·  🚧 ·  ·
  // 🚗 ·  ·  ·    (blue car at 2,0)
  // ·  ·  ·  ·
  cars: [{ color: 'blue', r: 2, c: 0 }],
  slots: [{ color: 'blue', r: 0, c: 3 }],
  obstacles: [{ type: 'barrier', r: 1, c: 1 }],
};

describe('computeMove', () => {
  it('slides until the wall', () => {
    const cars = initialCarStates(level);
    const move = computeMove(level, cars, 0, 'right');
    expect(move.path[move.path.length - 1]).toEqual({ r: 2, c: 3 });
    expect(move.parked).toBe(false);
  });

  it('stops before obstacles', () => {
    const cars = [{ color: 'blue' as const, r: 1, c: 3, parked: false }];
    const move = computeMove(level, cars, 0, 'left');
    expect(move.path[move.path.length - 1]).toEqual({ r: 1, c: 2 });
  });

  it('returns an empty path when blocked immediately', () => {
    const cars = initialCarStates(level);
    const move = computeMove(level, cars, 0, 'left');
    expect(move.path).toHaveLength(0);
  });

  it('parks when entering its own slot', () => {
    const cars = [{ color: 'blue' as const, r: 2, c: 3, parked: false }];
    const move = computeMove(level, cars, 0, 'up');
    expect(move.parked).toBe(true);
    expect(move.path[move.path.length - 1]).toEqual({ r: 0, c: 3 });
  });

  it('refuses to move parked cars', () => {
    const cars = [{ color: 'blue' as const, r: 0, c: 3, parked: true }];
    expect(computeMove(level, cars, 0, 'down').path).toHaveLength(0);
  });
});

describe('win + stars', () => {
  it('detects the win and scores stars', () => {
    let cars = initialCarStates(level);
    cars = applyMove(cars, 0, computeMove(level, cars, 0, 'right'));
    cars = applyMove(cars, 0, computeMove(level, cars, 0, 'up'));
    expect(isWin(cars)).toBe(true);
    expect(starsForMoves(level, 2)).toBe(3);
    expect(starsForMoves(level, 5)).toBe(2);
    expect(starsForMoves(level, 6)).toBe(1);
  });
});

describe('findHint', () => {
  it('finds an optimal first move', () => {
    // Two optimal 2-move solutions exist: up-then-right and right-then-up.
    const cars = initialCarStates(level);
    const hint = findHint(level, cars);
    expect(hint?.carIndex).toBe(0);
    expect(['up', 'right']).toContain(hint?.dir);
  });

  it('returns null when already won', () => {
    const cars = [{ color: 'blue' as const, r: 0, c: 3, parked: true }];
    expect(findHint(level, cars)).toBeNull();
  });
});
