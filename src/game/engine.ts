import type { CarState, Direction, Hint, Level, MoveResult } from './types';

export const DIR_DELTAS: Record<Direction, { dr: number; dc: number }> = {
  up: { dr: -1, dc: 0 },
  down: { dr: 1, dc: 0 },
  left: { dr: 0, dc: -1 },
  right: { dr: 0, dc: 1 },
};

const ALL_DIRS: Direction[] = ['up', 'down', 'left', 'right'];

export function initialCarStates(level: Level): CarState[] {
  return level.cars.map(c => ({ ...c, parked: false }));
}

/**
 * Slide `carIndex` in `dir` until blocked by a wall, obstacle or another car.
 * The car parks (and stops) when it enters its own colored slot.
 */
export function computeMove(
  level: Level,
  cars: CarState[],
  carIndex: number,
  dir: Direction,
): MoveResult {
  const car = cars[carIndex];
  const result: MoveResult = { path: [], parked: false };
  if (!car || car.parked) return result;

  const { dr, dc } = DIR_DELTAS[dir];
  const blocked = new Set<string>();
  level.obstacles.forEach(o => blocked.add(`${o.r},${o.c}`));
  cars.forEach((c, i) => {
    if (i !== carIndex) blocked.add(`${c.r},${c.c}`);
  });
  const slot = level.slots.find(s => s.color === car.color);

  let r = car.r;
  let c = car.c;
  for (;;) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= level.gridH || nc < 0 || nc >= level.gridW) break;
    if (blocked.has(`${nr},${nc}`)) break;
    r = nr;
    c = nc;
    result.path.push({ r, c });
    if (slot && slot.r === r && slot.c === c) {
      result.parked = true;
      break;
    }
  }
  return result;
}

export function applyMove(
  cars: CarState[],
  carIndex: number,
  move: MoveResult,
): CarState[] {
  if (move.path.length === 0) return cars;
  const dest = move.path[move.path.length - 1];
  return cars.map((c, i) =>
    i === carIndex ? { ...c, r: dest.r, c: dest.c, parked: move.parked } : c,
  );
}

export function isWin(cars: CarState[]): boolean {
  return cars.every(c => c.parked);
}

function stateKey(cars: CarState[]): string {
  return cars.map(c => `${c.r},${c.c},${c.parked ? 1 : 0}`).join('|');
}

/**
 * Breadth-first search for the shortest solution from the given state.
 * Returns the first move of the optimal solution, or null if none is found
 * within the node budget (levels are small, so this is fast in practice).
 */
export function findHint(
  level: Level,
  cars: CarState[],
  maxNodes = 120000,
): Hint | null {
  if (isWin(cars)) return null;
  const startKey = stateKey(cars);
  const seen = new Set<string>([startKey]);
  let frontier: { cars: CarState[]; first: Hint | null }[] = [
    { cars, first: null },
  ];
  let nodes = 0;

  while (frontier.length > 0) {
    const next: { cars: CarState[]; first: Hint | null }[] = [];
    for (const state of frontier) {
      nodes++;
      if (nodes > maxNodes) return null;
      for (let i = 0; i < state.cars.length; i++) {
        if (state.cars[i].parked) continue;
        for (const dir of ALL_DIRS) {
          const move = computeMove(level, state.cars, i, dir);
          if (move.path.length === 0) continue;
          const cars2 = applyMove(state.cars, i, move);
          const first = state.first ?? { carIndex: i, dir };
          if (isWin(cars2)) return first;
          const k = stateKey(cars2);
          if (!seen.has(k)) {
            seen.add(k);
            next.push({ cars: cars2, first });
          }
        }
      }
    }
    frontier = next;
  }
  return null;
}

export function starsForMoves(level: Level, moves: number): number {
  if (moves <= level.optimalMoves) return 3;
  if (moves <= level.optimalMoves + 3) return 2;
  return 1;
}

export function coinsForStars(stars: number): number {
  return stars * 25;
}
