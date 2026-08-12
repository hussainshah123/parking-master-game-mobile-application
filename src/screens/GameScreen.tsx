import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useGame } from '../state/GameContext';
import { getLevel, LEVELS } from '../game/levels';
import {
  applyMove,
  coinsForStars,
  computeMove,
  findHint,
  initialCarStates,
  isWin,
  starsForMoves,
} from '../game/engine';
import type { CarState, Direction, Hint } from '../game/types';
import { sfx } from '../audio/SoundManager';
import { CAR_COLORS, HINT_COST, OBSTACLE_EMOJI, SKINS } from '../theme';
import CarView from '../components/game/CarView';
import { FailModal, WinModal } from '../components/game/ResultModal';
import { CoinBadge, ScaleButton, ScreenHeader } from '../components/ui';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

type Phase = 'playing' | 'won' | 'failed';

export default function GameScreen({ navigation, route }: Props) {
  const { levelId } = route.params;
  const level = getLevel(levelId);
  const { themeObj, coins, skin, completeLevel, spendCoins } = useGame();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const [cars, setCars] = useState<CarState[]>(() => initialCarStates(level));
  const [moves, setMoves] = useState(0);
  const [phase, setPhase] = useState<Phase>('playing');
  const [shake, setShake] = useState({ index: -1, token: 0 });
  const [hint, setHint] = useState<Hint | null>(null);
  const [earned, setEarned] = useState({ stars: 0, coins: 0 });
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busy = useRef(false);

  const skinEmoji = useMemo(
    () => SKINS.find(s => s.id === skin)?.emoji ?? '🚗',
    [skin],
  );

  // Reset when navigating to another level via NEXT.
  useEffect(() => {
    setCars(initialCarStates(level));
    setMoves(0);
    setPhase('playing');
    setHint(null);
    busy.current = false;
  }, [level]);

  useEffect(
    () => () => {
      if (hintTimer.current) clearTimeout(hintTimer.current);
    },
    [],
  );

  const boardMaxW = width - 28;
  const boardMaxH = height - insets.top - insets.bottom - 240;
  const cell = Math.floor(
    Math.min(boardMaxW / level.gridW, boardMaxH / level.gridH),
  );
  const boardW = cell * level.gridW;
  const boardH = cell * level.gridH;

  const clearHint = useCallback(() => {
    if (hintTimer.current) clearTimeout(hintTimer.current);
    setHint(null);
  }, []);

  const handleSwipe = useCallback(
    (index: number, dir: Direction) => {
      if (phase !== 'playing' || busy.current) return;
      const move = computeMove(level, cars, index, dir);
      if (move.path.length === 0) {
        sfx.play('tap');
        setShake(prev => ({ index, token: prev.token + 1 }));
        return;
      }
      clearHint();
      sfx.play(move.parked ? 'park' : 'slide');
      const nextCars = applyMove(cars, index, move);
      const nextMoves = moves + 1;
      setCars(nextCars);
      setMoves(nextMoves);

      const animMs = Math.max(120, move.path.length * 62) + 120;
      if (isWin(nextCars)) {
        busy.current = true;
        const stars = starsForMoves(level, nextMoves);
        const reward = coinsForStars(stars);
        setEarned({ stars, coins: reward });
        completeLevel(level.id, stars, reward);
        setTimeout(() => {
          sfx.play('win');
          setPhase('won');
          busy.current = false;
        }, animMs + 260);
      } else if (level.moveLimit && nextMoves >= level.moveLimit) {
        busy.current = true;
        setTimeout(() => {
          sfx.play('lose');
          setPhase('failed');
          busy.current = false;
        }, animMs + 200);
      }
    },
    [phase, level, cars, moves, clearHint, completeLevel],
  );

  const handleRestart = useCallback(() => {
    clearHint();
    setCars(initialCarStates(level));
    setMoves(0);
    setPhase('playing');
    busy.current = false;
  }, [level, clearHint]);

  const handleHint = useCallback(() => {
    if (phase !== 'playing' || hint) return;
    const found = findHint(level, cars);
    if (!found) {
      Alert.alert('No way out! 🚧', 'No solution from here — try Restart.');
      return;
    }
    if (!spendCoins(HINT_COST)) return;
    sfx.play('hint');
    setHint(found);
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHint(null), 3000);
  }, [phase, hint, level, cars, spendCoins]);

  const hasNext = level.id < LEVELS.length;
  const movesLabel = level.moveLimit
    ? `${moves}/${level.moveLimit}`
    : String(moves);

  const gridCells = useMemo(() => {
    const cells = [];
    for (let r = 0; r < level.gridH; r++) {
      for (let c = 0; c < level.gridW; c++) {
        cells.push({ r, c });
      }
    }
    return cells;
  }, [level]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: themeObj.bg, paddingTop: insets.top + 6 },
      ]}
    >
      <ScreenHeader
        title={`LEVEL ${level.id}`}
        onBack={() => navigation.goBack()}
        right={<CoinBadge coins={coins} />}
      />

      <View style={styles.statsRow}>
        <View style={[styles.statPill, { backgroundColor: themeObj.card }]}>
          <Text style={[styles.statText, { color: themeObj.text }]}>
            🚗 Moves: {movesLabel}
          </Text>
        </View>
        <View style={[styles.statPill, { backgroundColor: themeObj.card }]}>
          <Text style={[styles.statText, { color: themeObj.textDim }]}>
            🎯 Target: {level.optimalMoves}
          </Text>
        </View>
      </View>

      <View style={styles.boardWrap}>
        <View
          style={[
            styles.board,
            {
              width: boardW,
              height: boardH,
              backgroundColor: themeObj.board,
              borderColor: themeObj.boardLine,
            },
          ]}
        >
          {gridCells.map(({ r, c }) => (
            <View
              key={`${r}-${c}`}
              style={[
                styles.cell,
                {
                  left: c * cell,
                  top: r * cell,
                  width: cell,
                  height: cell,
                  borderColor: themeObj.boardLine,
                },
              ]}
            />
          ))}

          {level.slots.map(slot => {
            const colors = CAR_COLORS[slot.color];
            const pad = Math.round(cell * 0.12);
            const size = cell - pad * 2;
            return (
              <View
                key={`slot-${slot.color}`}
                style={[
                  styles.slot,
                  {
                    left: slot.c * cell + pad,
                    top: slot.r * cell + pad,
                    width: size,
                    height: size,
                    borderColor: colors.body,
                    borderRadius: size * 0.24,
                  },
                ]}
              >
                <Text
                  style={{
                    color: colors.body,
                    fontSize: size * 0.42,
                    fontWeight: '900',
                  }}
                >
                  P
                </Text>
              </View>
            );
          })}

          {level.obstacles.map((o, i) => (
            <View
              key={`obs-${i}`}
              style={[
                styles.obstacle,
                {
                  left: o.c * cell,
                  top: o.r * cell,
                  width: cell,
                  height: cell,
                },
              ]}
            >
              <Text style={{ fontSize: cell * 0.58 }}>
                {OBSTACLE_EMOJI[o.type]}
              </Text>
            </View>
          ))}

          {cars.map((car, i) => (
            <CarView
              key={`car-${car.color}`}
              car={car}
              index={i}
              cell={cell}
              skinEmoji={skinEmoji}
              onSwipe={handleSwipe}
              shakeToken={shake.index === i ? shake.token : 0}
              hinted={hint?.carIndex === i}
              hintDir={hint?.carIndex === i ? hint.dir : null}
            />
          ))}
        </View>
      </View>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 18 }]}>
        <ScaleButton
          onPress={handleRestart}
          style={[styles.toolBtn, { backgroundColor: themeObj.card }]}
        >
          <Text style={styles.toolIcon}>🔄</Text>
          <Text style={[styles.toolLabel, { color: themeObj.textDim }]}>
            Restart
          </Text>
        </ScaleButton>
        <ScaleButton
          onPress={handleHint}
          disabled={coins < HINT_COST}
          style={[
            styles.toolBtn,
            {
              backgroundColor: themeObj.card,
              opacity: coins < HINT_COST ? 0.5 : 1,
            },
          ]}
        >
          <Text style={styles.toolIcon}>💡</Text>
          <Text style={[styles.toolLabel, { color: themeObj.textDim }]}>
            Hint · 🪙{HINT_COST}
          </Text>
        </ScaleButton>
      </View>

      {phase === 'won' ? (
        <WinModal
          stars={earned.stars}
          moves={moves}
          coins={earned.coins}
          hasNext={hasNext}
          onNext={() =>
            navigation.replace('Game', { levelId: level.id + 1 })
          }
          onRetry={handleRestart}
          onLevels={() => navigation.navigate('Levels')}
        />
      ) : null}
      {phase === 'failed' ? (
        <FailModal
          onRetry={handleRestart}
          onHome={() => navigation.navigate('Home')}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginTop: 2,
  },
  statPill: {
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 16,
  },
  statText: {
    fontSize: 15,
    fontWeight: '800',
  },
  boardWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  board: {
    borderRadius: 14,
    borderWidth: 3,
    overflow: 'hidden',
  },
  cell: {
    position: 'absolute',
    borderWidth: StyleSheet.hairlineWidth,
    opacity: 0.55,
  },
  slot: {
    position: 'absolute',
    borderWidth: 2.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.9,
  },
  obstacle: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
    paddingTop: 10,
  },
  toolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 20,
    gap: 8,
  },
  toolIcon: {
    fontSize: 20,
  },
  toolLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
});
