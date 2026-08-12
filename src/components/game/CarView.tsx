import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import type { CarState, Direction } from '../../game/types';
import { CAR_COLORS } from '../../theme';

const CELL_MOVE_MS = 62;

interface CarViewProps {
  car: CarState;
  index: number;
  cell: number;
  skinEmoji: string;
  onSwipe: (index: number, dir: Direction) => void;
  /** Increment to trigger a "blocked" shake on this car. */
  shakeToken: number;
  hinted: boolean;
  hintDir: Direction | null;
}

const HINT_ARROWS: Record<Direction, string> = {
  up: '⬆️',
  down: '⬇️',
  left: '⬅️',
  right: '➡️',
};

export default function CarView({
  car,
  index,
  cell,
  skinEmoji,
  onSwipe,
  shakeToken,
  hinted,
  hintDir,
}: CarViewProps) {
  const x = useSharedValue(car.c * cell);
  const y = useSharedValue(car.r * cell);
  const scale = useSharedValue(1);
  const wiggle = useSharedValue(0);
  const hintPulse = useSharedValue(0);
  const prev = useRef({ r: car.r, c: car.c, parked: car.parked });

  // Slide to the new grid cell whenever the logical position changes.
  useEffect(() => {
    const dist =
      Math.abs(car.r - prev.current.r) + Math.abs(car.c - prev.current.c);
    const justParked = car.parked && !prev.current.parked;
    prev.current = { r: car.r, c: car.c, parked: car.parked };

    if (dist > 0) {
      const duration = Math.max(120, dist * CELL_MOVE_MS);
      const easing = Easing.out(Easing.cubic);
      x.value = withTiming(car.c * cell, { duration, easing });
      y.value = withTiming(car.r * cell, { duration, easing });
      if (justParked) {
        scale.value = withDelay(
          duration,
          withSequence(
            withTiming(1.18, { duration: 110 }),
            withSpring(1, { damping: 9, stiffness: 260 }),
          ),
        );
      }
    } else {
      x.value = car.c * cell;
      y.value = car.r * cell;
    }
  }, [car.r, car.c, car.parked, cell, x, y, scale]);

  // Blocked-move shake.
  useEffect(() => {
    if (shakeToken === 0) return;
    wiggle.value = withSequence(
      withTiming(5, { duration: 45 }),
      withTiming(-5, { duration: 45 }),
      withTiming(4, { duration: 40 }),
      withTiming(0, { duration: 40 }),
    );
  }, [shakeToken, wiggle]);

  // Hint pulse.
  useEffect(() => {
    if (hinted) {
      hintPulse.value = 0;
      hintPulse.value = withSequence(
        withTiming(1, { duration: 300 }),
        withTiming(0.35, { duration: 300 }),
        withTiming(1, { duration: 300 }),
        withTiming(0.35, { duration: 300 }),
        withTiming(1, { duration: 300 }),
      );
    } else {
      hintPulse.value = withTiming(0, { duration: 150 });
    }
  }, [hinted, hintPulse]);

  const pan = Gesture.Pan()
    .enabled(!car.parked)
    .minDistance(8)
    .onEnd(e => {
      const { translationX, translationY } = e;
      if (Math.abs(translationX) < 12 && Math.abs(translationY) < 12) return;
      let dir: Direction;
      if (Math.abs(translationX) > Math.abs(translationY)) {
        dir = translationX > 0 ? 'right' : 'left';
      } else {
        dir = translationY > 0 ? 'down' : 'up';
      }
      runOnJS(onSwipe)(index, dir);
    });

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value + wiggle.value },
      { translateY: y.value },
      { scale: scale.value },
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: hintPulse.value,
  }));

  const colors = CAR_COLORS[car.color];
  const pad = Math.round(cell * 0.08);
  const size = cell - pad * 2;

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[
          styles.car,
          bodyStyle,
          { width: cell, height: cell, padding: pad },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.hintGlow,
            glowStyle,
            {
              width: size + 8,
              height: size + 8,
              borderRadius: size * 0.32,
              left: pad - 4,
              top: pad - 4,
            },
          ]}
        />
        <Animated.View
          style={[
            styles.body,
            {
              width: size,
              height: size,
              borderRadius: size * 0.28,
              backgroundColor: colors.body,
              borderColor: colors.dark,
              opacity: car.parked ? 0.92 : 1,
            },
          ]}
        >
          <Text style={{ fontSize: size * 0.52 }}>{skinEmoji}</Text>
          {car.parked ? (
            <Text style={[styles.check, { fontSize: size * 0.3 }]}>✅</Text>
          ) : null}
        </Animated.View>
        {hinted && hintDir ? (
          <Animated.Text
            pointerEvents="none"
            style={[
              styles.hintArrow,
              glowStyle,
              { fontSize: size * 0.42, top: -size * 0.32 },
            ]}
          >
            {HINT_ARROWS[hintDir]}
          </Animated.Text>
        ) : null}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  car: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  body: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  check: {
    position: 'absolute',
    right: -4,
    top: -6,
  },
  hintGlow: {
    position: 'absolute',
    borderWidth: 3,
    borderColor: '#ffe066',
    backgroundColor: 'rgba(255,224,102,0.25)',
  },
  hintArrow: {
    position: 'absolute',
    alignSelf: 'center',
  },
});
