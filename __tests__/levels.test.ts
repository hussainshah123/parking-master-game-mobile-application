import {
  applyMove,
  computeMove,
  findHint,
  initialCarStates,
  isWin,
} from '../src/game/engine';
import { LEVELS } from '../src/game/levels';

describe('generated levels', () => {
  it('has sequential ids and matching car/slot colors', () => {
    LEVELS.forEach((level, i) => {
      expect(level.id).toBe(i + 1);
      const carColors = level.cars.map(c => c.color).sort();
      const slotColors = level.slots.map(s => s.color).sort();
      expect(slotColors).toEqual(carColors);
    });
  });

  it('every level is solvable at its optimal move count via the game engine', () => {
    for (const level of LEVELS) {
      let cars = initialCarStates(level);
      let moves = 0;
      while (!isWin(cars)) {
        const hint = findHint(level, cars);
        if (!hint) {
          throw new Error(`Level ${level.id}: no solution found at move ${moves}`);
        }
        const move = computeMove(level, cars, hint.carIndex, hint.dir);
        expect(move.path.length).toBeGreaterThan(0);
        cars = applyMove(cars, hint.carIndex, move);
        moves++;
        if (moves > level.optimalMoves) {
          throw new Error(`Level ${level.id}: exceeded optimal ${level.optimalMoves}`);
        }
      }
      // A BFS-guided playthrough must finish exactly at the optimal count.
      expect(moves).toBe(level.optimalMoves);
    }
  }, 120000);

  it('respects move limits with headroom', () => {
    for (const level of LEVELS) {
      if (level.moveLimit) {
        expect(level.moveLimit).toBeGreaterThanOrEqual(level.optimalMoves + 3);
      }
    }
  });
});
