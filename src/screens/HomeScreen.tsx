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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useGame } from '../state/GameContext';
import { CoinBadge, PrimaryButton } from '../components/ui';
import BannerAdComponent from '../components/BannerAd';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

function MenuItem({
  delay,
  children,
}: {
  delay: number;
  children: React.ReactNode;
}) {
  const y = useSharedValue(36);
  const opacity = useSharedValue(0);

  useEffect(() => {
    y.value = withDelay(
      delay,
      withTiming(0, { duration: 420, easing: Easing.out(Easing.back(1.4)) }),
    );
    opacity.value = withDelay(delay, withTiming(1, { duration: 320 }));
  }, [delay, y, opacity]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: y.value }],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
}

export default function HomeScreen({ navigation }: Props) {
  const { themeObj, coins, maxUnlockedLevel } = useGame();
  const insets = useSafeAreaInsets();
  const drift = useSharedValue(0);

  useEffect(() => {
    drift.value = withRepeat(
      withSequence(
        withTiming(10, { duration: 1600, easing: Easing.inOut(Easing.quad) }),
        withTiming(-10, { duration: 1600, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
    );
  }, [drift]);

  const carStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: drift.value }],
  }));

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: themeObj.bg,
          paddingTop: insets.top + 10,
          paddingBottom: insets.bottom + 20,
        },
      ]}
    >
      <View style={styles.topRow}>
        <CoinBadge coins={coins} />
      </View>

      <View style={styles.hero}>
        <Animated.Text style={[styles.heroCar, carStyle]}>🚗</Animated.Text>
        <Text style={[styles.title, { color: themeObj.text }]}>PARKING</Text>
        <Text style={[styles.title, { color: themeObj.accent }]}>MASTER</Text>
      </View>

      <View style={styles.menu}>
        <MenuItem delay={80}>
          <PrimaryButton
            label="PLAY"
            icon="▶"
            onPress={() =>
              navigation.navigate('Game', { levelId: maxUnlockedLevel })
            }
          />
        </MenuItem>
        <MenuItem delay={170}>
          <PrimaryButton
            label="LEVELS"
            icon="🗺"
            color={themeObj.card}
            colorDark={themeObj.bgAccent}
            onPress={() => navigation.navigate('Levels')}
          />
        </MenuItem>
        <MenuItem delay={260}>
          <PrimaryButton
            label="GARAGE"
            icon="🚗"
            color={themeObj.card}
            colorDark={themeObj.bgAccent}
            onPress={() => navigation.navigate('Garage')}
          />
        </MenuItem>
        <MenuItem delay={350}>
          <PrimaryButton
            label="SETTINGS"
            icon="⚙️"
            color={themeObj.card}
            colorDark={themeObj.bgAccent}
            onPress={() => navigation.navigate('Settings')}
          />
        </MenuItem>
      </View>

      <BannerAdComponent />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 28,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  hero: {
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 20,
  },
  heroCar: {
    fontSize: 64,
    marginBottom: 12,
  },
  title: {
    fontSize: 44,
    fontWeight: '900',
    letterSpacing: 5,
    lineHeight: 52,
    textAlign: 'center',
  },
  menu: {
    flex: 1,
    justifyContent: 'center',
    gap: 16,
  },
});
