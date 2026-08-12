# 🚗 Parking Master Puzzle

A grid-based parking puzzle game built with React Native. Swipe cars to slide
them across the parking lot — each car keeps sliding until it hits a wall, an
obstacle or another car, and parks when it lands on its matching colored slot.
Park every car to win.

## Gameplay

- **Swipe** a car up / down / left / right — it slides until blocked.
- A car **parks** when it enters the slot of its own color (`P` marker).
- Parked cars lock in place and block other cars, so **order matters**.
- 🚧 barriers, 🪴 trees, 🗿 poles and 🚛 trucks block the road.
- ⭐⭐⭐ rating: finish at the optimal move count for 3 stars.
- 🪙 Coins are earned per star and spent on 💡 hints and 🚗 garage skins.
- Levels 18+ have a **move limit** — run out and it's game over.

All 24 levels are machine-generated and **BFS-verified solvable**; the star
thresholds come from the true optimal solution length.

## Screens

Splash → Home → Level Select / Garage / Settings → Game
(React Navigation native stack).

- **Garage** — unlockable car skins (Classic, Taxi, SUV, Sports, Police, Ambulance).
- **Settings** — sound toggle, 5 board themes (City / Night / Rain / Snow / Beach), progress reset.
- **Hints** — a breadth-first solver finds the optimal next move (costs 15 coins).

## Tech

| Concern    | Library |
| ---------- | ------- |
| Navigation | @react-navigation/native-stack |
| Animation  | react-native-reanimated 4 (worklets) |
| Gestures   | react-native-gesture-handler 3 |
| Audio      | react-native-sound (no haptics) |
| Persistence| @react-native-async-storage/async-storage |

Game logic lives in `src/game/` (pure TypeScript, UI-free):
`engine.ts` (slide/park/win + BFS hint solver), `levels.ts` (generated data),
`types.ts`.

## Run

```sh
npm install

# iOS
cd ios && bundle install && bundle exec pod install && cd ..
npm run ios

# Android
npm run android
```

Sound effect WAVs are bundled at `android/app/src/main/res/raw/` and
`ios/sounds/` (already registered in the Xcode project).
