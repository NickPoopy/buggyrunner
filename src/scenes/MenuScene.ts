import { SceneKeys } from '@/core/SceneKeys';
import { DESIGN } from '@/config/GameConfig';
import { toCss } from '@/config/Palette';
import { Button, FONT, heading } from '@/ui/UiKit';
import { TextureKeys } from '@/core/TextureFactory';
import { seedFromDateString, todayString } from '@/systems/Rng';
import type { GameMode } from '@/core/types';
import { BaseScene } from './BaseScene';

/** Title screen with mode selection and best-score readout. */
export class MenuScene extends BaseScene {
  constructor() {
    super(SceneKeys.Menu);
  }

  create(): void {
    const p = this.palette;
    const cx = DESIGN.width / 2;
    this.cameras.main.setBackgroundColor(p.bg);

    this.buildBackdrop();

    // Title.
    heading(this, cx, 210, 'BUGGY', p.good, 96);
    heading(this, cx, 300, 'RUNNER', p.playerAccent, 96);
    this.add
      .text(cx, 380, 'Broadcast tunnels · rig against the clock', {
        fontFamily: FONT.family,
        fontSize: '22px',
        color: p.hudText,
      })
      .setOrigin(0.5)
      .setAlpha(0.7);

    // Buggy sprite bobbing.
    const buggy = this.add.image(cx, 500, TextureKeys.player).setScale(1.6);
    this.tweens.add({
      targets: buggy,
      y: 520,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });

    // Best score readout.
    const save = this.services.save.get();
    this.add
      .text(cx, 610, `BEST  ${save.profile.bestScore.toLocaleString()}`, {
        fontFamily: FONT.family,
        fontSize: '30px',
        color: toCss(p.score),
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(
        cx,
        648,
        `${save.profile.totalRuns} runs · ${Math.round(save.profile.totalDistance)} m rigged · ${save.achievements.length} achievements`,
        {
          fontFamily: FONT.family,
          fontSize: '18px',
          color: p.hudText,
        },
      )
      .setOrigin(0.5)
      .setAlpha(0.6);

    // Mode buttons.
    new Button(this, cx, 740, '▶  PLAY', {
      fill: p.good,
      fontSize: 30,
      onClick: () => this.start({ id: 'endless', label: 'Endless Run' }),
      onHoverSound: () => this.services.audio.play('menu'),
    });
    new Button(this, cx, 826, '📅  DAILY CHALLENGE', {
      fill: p.playerAccent,
      fontSize: 24,
      onClick: () => this.startDaily(),
      onHoverSound: () => this.services.audio.play('menu'),
    });
    new Button(this, cx, 912, '🎯  PRACTICE', {
      fill: 0x415a77,
      textColor: '#e6f1ff',
      fontSize: 24,
      onClick: () =>
        this.start({
          id: 'practice',
          label: 'Practice',
          invulnerable: true,
        }),
      onHoverSound: () => this.services.audio.play('menu'),
    });
    new Button(this, cx, 998, '⚙  SETTINGS', {
      fill: 0x263238,
      textColor: '#e6f1ff',
      fontSize: 24,
      onClick: () => {
        this.services.audio.play('select');
        this.scene.start(SceneKeys.Settings);
      },
      onHoverSound: () => this.services.audio.play('menu'),
    });

    this.add
      .text(cx, DESIGN.height - 30, 'v0.1.0  ·  Find the Stagebox', {
        fontFamily: FONT.family,
        fontSize: '16px',
        color: p.hudText,
      })
      .setOrigin(0.5)
      .setAlpha(0.4);

    this.input.keyboard?.once('keydown-SPACE', () =>
      this.start({ id: 'endless', label: 'Endless Run' }),
    );
  }

  private buildBackdrop(): void {
    const g = this.add.graphics().setDepth(-1);
    g.fillStyle(this.palette.wall, 1);
    g.fillRect(0, 0, DESIGN.width, DESIGN.height);
    g.fillStyle(this.palette.laneLine, 0.4);
    for (let i = 0; i < 20; i++) {
      g.fillRect(0, i * 70, DESIGN.width, 2);
    }
  }

  private start(mode: GameMode): void {
    this.services.audio.play('select');
    this.scene.start(SceneKeys.Game, { mode });
  }

  private startDaily(): void {
    const date = todayString();
    const seed = seedFromDateString(date);
    this.start({
      id: 'daily',
      label: `Daily · ${date}`,
      seed,
    });
  }
}
