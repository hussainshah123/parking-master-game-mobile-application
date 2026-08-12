import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useGame } from '../state/GameContext';
import { THEMES, ThemeId } from '../theme';
import { PrimaryButton, ScaleButton, ScreenHeader } from '../components/ui';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export default function SettingsScreen({ navigation }: Props) {
  const {
    themeObj,
    theme,
    soundOn,
    setSoundOn,
    setTheme,
    resetProgress,
  } = useGame();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: themeObj.bg, paddingTop: insets.top + 6 },
      ]}
    >
      <ScreenHeader title="SETTINGS" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 30 },
        ]}
      >
        <View style={[styles.rowCard, { backgroundColor: themeObj.card }]}>
          <Text style={[styles.rowLabel, { color: themeObj.text }]}>
            🔊 Sound Effects
          </Text>
          <Switch
            value={soundOn}
            onValueChange={setSoundOn}
            trackColor={{ true: themeObj.accent, false: themeObj.bgAccent }}
            thumbColor="#fff"
          />
        </View>

        <Text style={[styles.section, { color: themeObj.textDim }]}>
          🌍 THEME
        </Text>
        <View style={styles.themeGrid}>
          {(Object.keys(THEMES) as ThemeId[]).map(id => {
            const t = THEMES[id];
            const selected = theme === id;
            return (
              <ScaleButton
                key={id}
                onPress={() => setTheme(id)}
                style={[
                  styles.themeTile,
                  {
                    backgroundColor: t.bg,
                    borderColor: selected ? themeObj.accent : t.bgAccent,
                  },
                ]}
              >
                <Text style={styles.themeEmoji}>{t.emoji}</Text>
                <Text style={[styles.themeName, { color: t.text }]}>
                  {t.name}
                </Text>
              </ScaleButton>
            );
          })}
        </View>

        <View style={styles.resetWrap}>
          <PrimaryButton
            label="RESET PROGRESS"
            color={themeObj.danger}
            colorDark="#992222"
            onPress={resetProgress}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  rowLabel: {
    fontSize: 17,
    fontWeight: '800',
  },
  section: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 28,
    marginBottom: 12,
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  themeTile: {
    width: '30%',
    aspectRatio: 0.95,
    borderRadius: 18,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeEmoji: {
    fontSize: 30,
    marginBottom: 6,
  },
  themeName: {
    fontSize: 13,
    fontWeight: '800',
  },
  resetWrap: {
    marginTop: 36,
  },
});
