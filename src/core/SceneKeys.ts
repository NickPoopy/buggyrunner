/** Canonical scene identifiers. Central list prevents typo-driven bugs. */
export const SceneKeys = {
  Boot: 'BootScene',
  Preload: 'PreloadScene',
  Menu: 'MenuScene',
  Game: 'GameScene',
  Hud: 'HudScene',
  Pause: 'PauseScene',
  GameOver: 'GameOverScene',
  Settings: 'SettingsScene',
} as const;

export type SceneKey = (typeof SceneKeys)[keyof typeof SceneKeys];
