import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { sfx } from '../audio/SoundManager';
import { useGame } from '../state/GameContext';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ScaleButtonProps {
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  silent?: boolean;
}

/** Pressable with a springy scale-down animation and tap sound. */
export function ScaleButton({
  onPress,
  disabled,
  style,
  children,
  silent,
}: ScaleButtonProps) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      disabled={disabled}
      onPressIn={() => {
        scale.value = withTiming(0.94, { duration: 80 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 12, stiffness: 220 });
      }}
      onPress={() => {
        if (!silent) sfx.play('tap');
        onPress?.();
      }}
      style={[animStyle, style]}
    >
      {children}
    </AnimatedPressable>
  );
}

interface PrimaryButtonProps {
  label: string;
  icon?: string;
  onPress: () => void;
  color?: string;
  colorDark?: string;
  disabled?: boolean;
  style?: ViewStyle;
}

export function PrimaryButton({
  label,
  icon,
  onPress,
  color,
  colorDark,
  disabled,
  style,
}: PrimaryButtonProps) {
  const { themeObj } = useGame();
  const bg = color ?? themeObj.accent;
  const edge = colorDark ?? themeObj.accentDark;

  return (
    <ScaleButton
      onPress={onPress}
      disabled={disabled}
      style={[styles.btnOuter, { backgroundColor: edge, opacity: disabled ? 0.5 : 1 }, style]}
    >
      <View style={[styles.btnInner, { backgroundColor: bg }]}>
        <Text style={styles.btnLabel}>
          {icon ? `${icon}  ` : ''}
          {label}
        </Text>
      </View>
    </ScaleButton>
  );
}

export function StarRow({ stars, size = 30 }: { stars: number; size?: number }) {
  return (
    <View style={styles.starRow}>
      {[1, 2, 3].map(i => (
        <Text
          key={i}
          style={{
            fontSize: size,
            marginHorizontal: 3,
            opacity: i <= stars ? 1 : 0.28,
          }}
        >
          ⭐
        </Text>
      ))}
    </View>
  );
}

export function CoinBadge({ coins }: { coins: number }) {
  const { themeObj } = useGame();
  return (
    <View style={[styles.coinBadge, { backgroundColor: themeObj.card }]}>
      <Text style={styles.coinIcon}>🪙</Text>
      <Text style={[styles.coinText, { color: themeObj.gold }]}>{coins}</Text>
    </View>
  );
}

interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
}

export function ScreenHeader({ title, onBack, right }: ScreenHeaderProps) {
  const { themeObj } = useGame();
  return (
    <View style={styles.header}>
      <View style={styles.headerSide}>
        {onBack ? (
          <ScaleButton
            onPress={onBack}
            style={[styles.backBtn, { backgroundColor: themeObj.card }]}
          >
            <Text style={[styles.backIcon, { color: themeObj.text }]}>‹</Text>
          </ScaleButton>
        ) : null}
      </View>
      <Text style={[styles.headerTitle, { color: themeObj.text }]}>{title}</Text>
      <View style={[styles.headerSide, styles.headerRight]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  btnOuter: {
    borderRadius: 18,
    paddingBottom: 5,
  },
  btnInner: {
    borderRadius: 18,
    paddingVertical: 15,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  btnLabel: {
    color: '#fff',
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  starRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  coinIcon: {
    fontSize: 15,
    marginRight: 6,
  },
  coinText: {
    fontSize: 15,
    fontWeight: '800',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  headerSide: {
    width: 84,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 30,
    fontWeight: '700',
    marginTop: -4,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
});
