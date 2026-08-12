import Sound from 'react-native-sound';

export type SfxName =
  | 'tap'
  | 'slide'
  | 'park'
  | 'win'
  | 'lose'
  | 'coin'
  | 'hint';

const FILES: Record<SfxName, string> = {
  tap: 'tap.wav',
  slide: 'slide.wav',
  park: 'park.wav',
  win: 'win.wav',
  lose: 'lose.wav',
  coin: 'coin.wav',
  hint: 'hint.wav',
};

class SoundManager {
  private sounds = new Map<SfxName, Sound>();
  private enabled = true;
  private loaded = false;

  init() {
    if (this.loaded) return;
    this.loaded = true;
    Sound.setCategory('Ambient', true);
    (Object.keys(FILES) as SfxName[]).forEach(name => {
      const s = new Sound(FILES[name], Sound.MAIN_BUNDLE, error => {
        if (!error) {
          this.sounds.set(name, s);
        }
        // Missing files fail silently — the game stays fully playable.
      });
    });
  }

  setEnabled(on: boolean) {
    this.enabled = on;
  }

  play(name: SfxName) {
    if (!this.enabled) return;
    const s = this.sounds.get(name);
    if (!s) return;
    s.stop(() => {
      s.play();
    });
  }
}

export const sfx = new SoundManager();
