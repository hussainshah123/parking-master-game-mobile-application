import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sfx } from '../audio/SoundManager';
import { THEMES, Theme, ThemeId } from '../theme';

interface Progress {
  /** levelId -> best stars (1..3) */
  stars: Record<number, number>;
  coins: number;
  ownedSkins: string[];
  skin: string;
  theme: ThemeId;
  soundOn: boolean;
}

interface GameContextValue extends Progress {
  ready: boolean;
  theme: ThemeId;
  themeObj: Theme;
  maxUnlockedLevel: number;
  completeLevel: (levelId: number, stars: number, coins: number) => void;
  spendCoins: (amount: number) => boolean;
  buySkin: (skinId: string, price: number) => boolean;
  setSkin: (skinId: string) => void;
  setTheme: (theme: ThemeId) => void;
  setSoundOn: (on: boolean) => void;
  resetProgress: () => void;
}

const DEFAULTS: Progress = {
  stars: {},
  coins: 0,
  ownedSkins: ['classic'],
  skin: 'classic',
  theme: 'city',
  soundOn: true,
};

const STORAGE_KEY = '@parkingmaster/progress';

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Progress>(DEFAULTS);
  const [ready, setReady] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    sfx.init();
    AsyncStorage.getItem(STORAGE_KEY)
      .then(raw => {
        if (raw) {
          const saved = JSON.parse(raw) as Partial<Progress>;
          setState(prev => ({ ...prev, ...saved }));
        }
      })
      .catch(() => {})
      .finally(() => {
        hydrated.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  useEffect(() => {
    sfx.setEnabled(state.soundOn);
  }, [state.soundOn]);

  const completeLevel = useCallback(
    (levelId: number, stars: number, coins: number) => {
      setState(prev => {
        const best = prev.stars[levelId] ?? 0;
        return {
          ...prev,
          stars: stars > best ? { ...prev.stars, [levelId]: stars } : prev.stars,
          coins: prev.coins + coins,
        };
      });
    },
    [],
  );

  const spendCoins = useCallback(
    (amount: number) => {
      if (state.coins < amount) return false;
      setState(prev => ({ ...prev, coins: prev.coins - amount }));
      return true;
    },
    [state.coins],
  );

  const buySkin = useCallback(
    (skinId: string, price: number) => {
      if (state.ownedSkins.includes(skinId)) return true;
      if (state.coins < price) return false;
      setState(prev => ({
        ...prev,
        coins: prev.coins - price,
        ownedSkins: [...prev.ownedSkins, skinId],
        skin: skinId,
      }));
      return true;
    },
    [state.coins, state.ownedSkins],
  );

  const setSkin = useCallback((skinId: string) => {
    setState(prev =>
      prev.ownedSkins.includes(skinId) ? { ...prev, skin: skinId } : prev,
    );
  }, []);

  const setTheme = useCallback((theme: ThemeId) => {
    setState(prev => ({ ...prev, theme }));
  }, []);

  const setSoundOn = useCallback((on: boolean) => {
    setState(prev => ({ ...prev, soundOn: on }));
  }, []);

  const resetProgress = useCallback(() => {
    setState(prev => ({ ...DEFAULTS, theme: prev.theme, soundOn: prev.soundOn }));
  }, []);

  const maxUnlockedLevel = useMemo(() => {
    const done = Object.keys(state.stars).map(Number);
    return done.length ? Math.max(...done) + 1 : 1;
  }, [state.stars]);

  const value = useMemo<GameContextValue>(
    () => ({
      ...state,
      ready,
      themeObj: THEMES[state.theme],
      maxUnlockedLevel,
      completeLevel,
      spendCoins,
      buySkin,
      setSkin,
      setTheme,
      setSoundOn,
      resetProgress,
    }),
    [
      state,
      ready,
      maxUnlockedLevel,
      completeLevel,
      spendCoins,
      buySkin,
      setSkin,
      setTheme,
      setSoundOn,
      resetProgress,
    ],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
