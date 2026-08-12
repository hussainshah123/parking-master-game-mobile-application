import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useGame } from '../state/GameContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const CARS = ['🚗', '🚙', '🚕'];

function BouncingCar({ emoji, index }: { emoji: string; index: number }) {
  const y = useSharedValue(0);

  useEffect(() => {
    y.value = withDelay(
      index * 140,
      withRepeat(
        withSequence(
          withTiming(-14, { duration: 380, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 380, easing: Easing.in(Easing.quad) }),
        ),
        -1,
      ),
    );
  }, [index, y]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
  }));

  return <Animated.Text style={[styles.car, style]}>{emoji}</Animated.Text>;
}

export default function SplashScreen({ navigation }: Props) {
  const { themeObj, ready } = useGame();
  const titleScale = useSharedValue(0.6);
  const titleOpacity = useSharedValue(0);
  const dots = useSharedValue(0);

  useEffect(() => {
    titleOpacity.value = withTiming(1, { duration: 500 });
    titleScale.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.back(1.7)),
    });
    dots.value = withRepeat(withTiming(1, { duration: 900 }), -1);
  }, [titleOpacity, titleScale, dots]);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      navigation.replace('Home');
    }, 2100);
    return () => clearTimeout(t);
  }, [ready, navigation]);

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ scale: titleScale.value }],
  }));

  return (
    <View style={[styles.container, { backgroundColor: themeObj.bg }]}>
      <View style={styles.carsRow}>
        {CARS.map((c, i) => (
          <BouncingCar key={c} emoji={c} index={i} />
        ))}
      </View>
      <Animated.View style={titleStyle}>
        <Text style={[styles.title, { color: themeObj.text }]}>PARKING</Text>
        <Text style={[styles.title, { color: themeObj.accent }]}>MASTER</Text>
      </Animated.View>
      <Text style={[styles.loading, { color: themeObj.textDim }]}>
        Loading...
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carsRow: {
    flexDirection: 'row',
    marginBottom: 28,
  },
  car: {
    fontSize: 46,
    marginHorizontal: 8,
  },
  title: {
    fontSize: 52,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 6,
    lineHeight: 60,
  },
  loading: {
    position: 'absolute',
    bottom: 70,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 2,
  },
});
