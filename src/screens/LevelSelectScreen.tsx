import React from 'react';
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useGame } from '../state/GameContext';
import { LEVELS } from '../game/levels';
import { CoinBadge, ScaleButton, ScreenHeader } from '../components/ui';

type Props = NativeStackScreenProps<RootStackParamList, 'Levels'>;

const COLUMNS = 3;

export default function LevelSelectScreen({ navigation }: Props) {
  const { themeObj, stars, coins, maxUnlockedLevel } = useGame();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const tile = Math.floor((width - 24 * 2 - 14 * (COLUMNS - 1)) / COLUMNS);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: themeObj.bg, paddingTop: insets.top + 6 },
      ]}
    >
      <ScreenHeader
        title="LEVELS"
        onBack={() => navigation.goBack()}
        right={<CoinBadge coins={coins} />}
      />
      <FlatList
        data={LEVELS}
        numColumns={COLUMNS}
        keyExtractor={l => String(l.id)}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 24 },
        ]}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => {
          const locked = item.id > maxUnlockedLevel;
          const levelStars = stars[item.id] ?? 0;
          return (
            <ScaleButton
              disabled={locked}
              onPress={() => navigation.navigate('Game', { levelId: item.id })}
              style={[
                styles.tile,
                {
                  width: tile,
                  height: tile,
                  backgroundColor: locked ? themeObj.bgAccent : themeObj.card,
                  borderColor: locked ? 'transparent' : themeObj.accent,
                  opacity: locked ? 0.55 : 1,
                },
              ]}
            >
              {locked ? (
                <Text style={styles.lock}>🔒</Text>
              ) : (
                <>
                  <Text style={[styles.num, { color: themeObj.text }]}>
                    {String(item.id).padStart(2, '0')}
                  </Text>
                  <View style={styles.tileStars}>
                    {[1, 2, 3].map(i => (
                      <Text
                        key={i}
                        style={[
                          styles.tileStar,
                          { opacity: i <= levelStars ? 1 : 0.25 },
                        ]}
                      >
                        ⭐
                      </Text>
                    ))}
                  </View>
                </>
              )}
            </ScaleButton>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  row: {
    gap: 14,
    marginBottom: 14,
  },
  tile: {
    borderRadius: 20,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  num: {
    fontSize: 30,
    fontWeight: '900',
  },
  lock: {
    fontSize: 32,
  },
  tileStars: {
    flexDirection: 'row',
    marginTop: 6,
  },
  tileStar: {
    fontSize: 13,
    marginHorizontal: 1,
  },
});
