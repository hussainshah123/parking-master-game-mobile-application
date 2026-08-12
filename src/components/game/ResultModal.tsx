import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useGame } from '../../state/GameContext';
import { PrimaryButton } from '../ui';

function PopStar({ lit, index }: { lit: boolean; index: number }) {
  const scale = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(
      250 + index * 220,
      withSpring(1, { damping: 10, stiffness: 240 }),
    );
  }, [index, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.Text style={[styles.star, style, { opacity: lit ? 1 : 0.25 }]}>
      ⭐
    </Animated.Text>
  );
}

interface WinModalProps {
  stars: number;
  moves: number;
  coins: number;
  hasNext: boolean;
  onNext: () => void;
  onRetry: () => void;
  onLevels: () => void;
}

export function WinModal({
  stars,
  moves,
  coins,
  hasNext,
  onNext,
  onRetry,
  onLevels,
}: WinModalProps) {
  const { themeObj } = useGame();
  const scale = useSharedValue(0.7);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 220 });
    scale.value = withTiming(1, {
      duration: 380,
      easing: Easing.out(Easing.back(1.6)),
    });
  }, [scale, opacity]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.overlay}>
      <Animated.View
        style={[styles.card, cardStyle, { backgroundColor: themeObj.card }]}
      >
        <Text style={[styles.title, { color: themeObj.gold }]}>
          LEVEL COMPLETE
        </Text>
        <View style={styles.starsRow}>
          {[1, 2, 3].map(i => (
            <PopStar key={i} index={i - 1} lit={i <= stars} />
          ))}
        </View>
        <View style={styles.statsRow}>
          <Text style={[styles.stat, { color: themeObj.text }]}>
            Moves : {moves}
          </Text>
          <Text style={[styles.stat, { color: themeObj.gold }]}>
            🪙 +{coins}
          </Text>
        </View>
        {hasNext ? (
          <PrimaryButton label="NEXT" icon="▶" onPress={onNext} />
        ) : (
          <Text style={[styles.allDone, { color: themeObj.text }]}>
            🏆 All levels complete!
          </Text>
        )}
        <View style={styles.secondaryRow}>
          <PrimaryButton
            label="RETRY"
            color={themeObj.bgAccent}
            colorDark={themeObj.bg}
            onPress={onRetry}
            style={styles.secondaryBtn}
          />
          <PrimaryButton
            label="LEVELS"
            color={themeObj.bgAccent}
            colorDark={themeObj.bg}
            onPress={onLevels}
            style={styles.secondaryBtn}
          />
        </View>
      </Animated.View>
    </View>
  );
}

interface FailModalProps {
  onRetry: () => void;
  onHome: () => void;
}

export function FailModal({ onRetry, onHome }: FailModalProps) {
  const { themeObj } = useGame();
  const scale = useSharedValue(0.7);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 220 });
    scale.value = withTiming(1, {
      duration: 380,
      easing: Easing.out(Easing.back(1.6)),
    });
  }, [scale, opacity]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.overlay}>
      <Animated.View
        style={[styles.card, cardStyle, { backgroundColor: themeObj.card }]}
      >
        <Text style={styles.failEmoji}>💀</Text>
        <Text style={[styles.title, { color: themeObj.danger }]}>
          OUT OF MOVES
        </Text>
        <PrimaryButton label="RETRY" icon="🔄" onPress={onRetry} />
        <View style={styles.secondaryRow}>
          <PrimaryButton
            label="HOME"
            color={themeObj.bgAccent}
            colorDark={themeObj.bg}
            onPress={onHome}
            style={styles.secondaryBtn}
          />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
  },
  card: {
    width: '84%',
    borderRadius: 26,
    paddingVertical: 28,
    paddingHorizontal: 24,
    alignItems: 'stretch',
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 14,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  star: {
    fontSize: 44,
    marginHorizontal: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 22,
    paddingHorizontal: 8,
  },
  stat: {
    fontSize: 18,
    fontWeight: '800',
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  secondaryBtn: {
    flex: 1,
  },
  allDone: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    paddingVertical: 12,
  },
  failEmoji: {
    fontSize: 52,
    textAlign: 'center',
    marginBottom: 8,
  },
});
