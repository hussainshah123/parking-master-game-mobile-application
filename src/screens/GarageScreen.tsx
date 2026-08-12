import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useGame } from '../state/GameContext';
import { SKINS } from '../theme';
import { sfx } from '../audio/SoundManager';
import { CoinBadge, ScaleButton, ScreenHeader } from '../components/ui';

type Props = NativeStackScreenProps<RootStackParamList, 'Garage'>;

const COLUMNS = 2;

export default function GarageScreen({ navigation }: Props) {
  const { themeObj, coins, ownedSkins, skin, buySkin, setSkin } = useGame();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const tile = Math.floor((width - 24 * 2 - 14) / COLUMNS);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: themeObj.bg, paddingTop: insets.top + 6 },
      ]}
    >
      <ScreenHeader
        title="GARAGE"
        onBack={() => navigation.goBack()}
        right={<CoinBadge coins={coins} />}
      />
      <FlatList
        data={SKINS}
        numColumns={COLUMNS}
        keyExtractor={s => s.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 24 },
        ]}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => {
          const owned = ownedSkins.includes(item.id);
          const selected = skin === item.id;
          const affordable = coins >= item.price;
          return (
            <ScaleButton
              onPress={() => {
                if (owned) {
                  setSkin(item.id);
                } else if (buySkin(item.id, item.price)) {
                  sfx.play('coin');
                }
              }}
              style={[
                styles.tile,
                {
                  width: tile,
                  backgroundColor: themeObj.card,
                  borderColor: selected ? themeObj.accent : 'transparent',
                },
              ]}
            >
              <Text style={styles.emoji}>{item.emoji}</Text>
              <Text style={[styles.name, { color: themeObj.text }]}>
                {item.name}
              </Text>
              {selected ? (
                <View
                  style={[styles.badge, { backgroundColor: themeObj.accent }]}
                >
                  <Text style={styles.badgeText}>SELECTED</Text>
                </View>
              ) : owned ? (
                <View
                  style={[styles.badge, { backgroundColor: themeObj.bgAccent }]}
                >
                  <Text style={[styles.badgeText, { color: themeObj.textDim }]}>
                    OWNED
                  </Text>
                </View>
              ) : (
                <View
                  style={[
                    styles.badge,
                    {
                      backgroundColor: affordable
                        ? themeObj.accentDark
                        : themeObj.bgAccent,
                      opacity: affordable ? 1 : 0.6,
                    },
                  ]}
                >
                  <Text style={styles.badgeText}>🪙 {item.price}</Text>
                </View>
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
    borderRadius: 22,
    borderWidth: 3,
    alignItems: 'center',
    paddingVertical: 20,
  },
  emoji: {
    fontSize: 54,
    marginBottom: 8,
  },
  name: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 10,
  },
  badge: {
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
