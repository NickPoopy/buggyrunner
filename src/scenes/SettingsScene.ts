import Phaser from 'phaser';
import { SceneKeys } from '@/core/SceneKeys';
import { DESIGN } from '@/config/GameConfig';
import { toCss } from '@/config/Palette';
import { Button, FONT, heading } from '@/ui/UiKit';
import type { GameSettings } from '@/systems/Settings';
import { BaseScene } from './BaseScene';

type RowControl =
  | { type: 'toggle'; get: () => boolean; set: (v: boolean) => void }
  | {
      type: 'cycle';
      options: string[];
      get: () => string;
      set: (v: string) => void;
    }
  | {
      type: 'range';
      get: () => number;
      set: (v: number) => void;
      step: number;
      min: number;
      max: number;
      fmt?: (v: number) => string;
    };

/** Accessibility, audio and control settings. */
export class SettingsScene extends BaseScene {
  constructor() {
    super(SceneKeys.Settings);
  }

  create(): void {
    const p = this.palette;
    const cx = DESIGN.width / 2;
    this.cameras.main.setBackgroundColor(p.bg);
    this.buildBackdrop();

    heading(this, cx, 90, 'SETTINGS', p.good, 48);

    const s = this.services.settings;
    const patch = (v: Partial<GameSettings>) => s.update(v);

    const rows: Array<[string, RowControl]> = [
      [
        'Master Volume',
        {
          type: 'range',
          min: 0,
          max: 1,
          step: 0.1,
          get: () => s.get().masterVolume,
          set: (v) => patch({ masterVolume: v }),
          fmt: pct,
        },
      ],
      [
        'Music Volume',
        {
          type: 'range',
          min: 0,
          max: 1,
          step: 0.1,
          get: () => s.get().musicVolume,
          set: (v) => patch({ musicVolume: v }),
          fmt: pct,
        },
      ],
      [
        'SFX Volume',
        {
          type: 'range',
          min: 0,
          max: 1,
          step: 0.1,
          get: () => s.get().sfxVolume,
          set: (v) => patch({ sfxVolume: v }),
          fmt: pct,
        },
      ],
      [
        'Mute',
        {
          type: 'toggle',
          get: () => s.get().muted,
          set: (v) => patch({ muted: v }),
        },
      ],
      [
        'Touch Controls',
        {
          type: 'cycle',
          options: ['auto', 'on', 'off'],
          get: () => s.get().touchControls,
          set: (v) =>
            patch({ touchControls: v as GameSettings['touchControls'] }),
        },
      ],
      [
        'Colour Palette',
        {
          type: 'cycle',
          options: ['broadcast', 'deuteranopia'],
          get: () => s.get().palette,
          set: (v) => patch({ palette: v as GameSettings['palette'] }),
        },
      ],
      [
        'High Contrast',
        {
          type: 'toggle',
          get: () => s.get().highContrast,
          set: (v) => patch({ highContrast: v }),
        },
      ],
      [
        'Reduced Motion',
        {
          type: 'toggle',
          get: () => s.get().reducedMotion,
          set: (v) => patch({ reducedMotion: v }),
        },
      ],
      [
        'Screen Shake',
        {
          type: 'toggle',
          get: () => s.get().screenShake,
          set: (v) => patch({ screenShake: v }),
        },
      ],
      [
        'System Chatter',
        {
          type: 'toggle',
          get: () => s.get().showHumour,
          set: (v) => patch({ showHumour: v }),
        },
      ],
      [
        'UI Scale',
        {
          type: 'range',
          min: 0.8,
          max: 1.4,
          step: 0.1,
          get: () => s.get().uiScale,
          set: (v) => patch({ uiScale: v }),
          fmt: (v) => `${v.toFixed(1)}x`,
        },
      ],
    ];

    rows.forEach(([label, control], i) =>
      this.buildRow(cx, 170 + i * 66, label, control),
    );

    new Button(this, cx - 130, DESIGN.height - 90, 'RESET SAVE', {
      width: 230,
      fill: p.danger,
      onClick: () => this.confirmReset(),
      onHoverSound: () => this.services.audio.play('menu'),
    });
    new Button(this, cx + 130, DESIGN.height - 90, 'BACK', {
      width: 230,
      fill: p.good,
      onClick: () => {
        this.services.audio.play('select');
        this.scene.start(SceneKeys.Menu);
      },
      onHoverSound: () => this.services.audio.play('menu'),
    });

    this.input.keyboard?.once('keydown-ESC', () =>
      this.scene.start(SceneKeys.Menu),
    );
  }

  private buildRow(
    cx: number,
    y: number,
    label: string,
    control: RowControl,
  ): void {
    const p = this.palette;
    this.add.text(cx - 300, y, label, {
      fontFamily: FONT.family,
      fontSize: '24px',
      color: p.hudText,
    });

    const render = (): string => {
      switch (control.type) {
        case 'toggle':
          return control.get() ? 'ON' : 'OFF';
        case 'cycle':
          return control.get().toUpperCase();
        case 'range':
          return control.fmt ? control.fmt(control.get()) : `${control.get()}`;
      }
    };

    const valueText = this.add
      .text(cx + 210, y, render(), {
        fontFamily: FONT.family,
        fontSize: '24px',
        color: toCss(p.good),
        fontStyle: 'bold',
      })
      .setOrigin(1, 0);

    const activate = (dir: number) => {
      this.services.audio.play('menu');
      if (control.type === 'toggle') {
        control.set(!control.get());
      } else if (control.type === 'cycle') {
        const idx = control.options.indexOf(control.get());
        const next =
          (idx + dir + control.options.length) % control.options.length;
        control.set(control.options[next]);
      } else {
        const v = Phaser.Math.Clamp(
          Math.round((control.get() + dir * control.step) * 100) / 100,
          control.min,
          control.max,
        );
        control.set(v);
      }
      valueText.setText(render());
      this.refreshPaletteIfNeeded(label);
    };

    // Left/right adjusters.
    this.makeArrow(cx + 240, y + 12, '◀', () => activate(-1));
    this.makeArrow(cx + 300, y + 12, '▶', () => activate(1));
  }

  private makeArrow(
    x: number,
    y: number,
    glyph: string,
    onClick: () => void,
  ): void {
    this.add
      .text(x, y, glyph, {
        fontFamily: FONT.family,
        fontSize: '28px',
        color: this.palette.hudText,
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', onClick);
  }

  private refreshPaletteIfNeeded(label: string): void {
    if (label === 'Colour Palette' || label === 'High Contrast') {
      // Re-render the scene so palette changes apply immediately.
      this.scene.restart();
    }
  }

  private buildBackdrop(): void {
    const g = this.add.graphics().setDepth(-1);
    g.fillStyle(this.palette.wall, 1);
    g.fillRect(0, 0, DESIGN.width, DESIGN.height);
  }

  private confirmReset(): void {
    this.services.audio.play('hit');
    this.services.save.reset();
    this.scene.restart();
  }
}

function pct(v: number): string {
  return `${Math.round(v * 100)}%`;
}
