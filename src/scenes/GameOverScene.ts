import Phaser from 'phaser';
import { SceneKeys } from '@/core/SceneKeys';
import { DESIGN } from '@/config/GameConfig';
import { GameOverFaults } from '@/config/Content';
import { toCss } from '@/config/Palette';
import { Button, drawPanel, heading, FONT } from '@/ui/UiKit';
import type { GameMode, RunStats } from '@/core/types';
import { BaseScene } from './BaseScene';

interface GameOverData {
  stats: RunStats;
  newHighScore: boolean;
  mode: GameMode;
}

/** End-of-run summary styled as a broadcast fault report. */
export class GameOverScene extends BaseScene {
  private result!: GameOverData;

  constructor() {
    super(SceneKeys.GameOver);
  }

  init(data: GameOverData): void {
    this.result = data;
  }

  create(): void {
    const p = this.palette;
    const cx = DESIGN.width / 2;
    const { stats, newHighScore, mode } = this.result;

    this.add
      .rectangle(0, 0, DESIGN.width, DESIGN.height, 0x0a0e14, 0.82)
      .setOrigin(0);

    const fault = Phaser.Utils.Array.GetRandom(GameOverFaults);
    heading(this, cx, 150, fault, p.danger, 40);
    this.add
      .text(cx, 200, mode.label, {
        fontFamily: FONT.family,
        fontSize: '22px',
        color: p.hudText,
      })
      .setOrigin(0.5)
      .setAlpha(0.6);

    drawPanel(this, cx, 470, 500, 420);

    this.add
      .text(cx, 300, stats.score.toLocaleString(), {
        fontFamily: FONT.family,
        fontSize: '84px',
        color: p.hudText,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(cx, 360, 'FINAL SCORE', {
        fontFamily: FONT.family,
        fontSize: '20px',
        color: toCss(p.score),
      })
      .setOrigin(0.5);

    if (newHighScore) {
      const badge = this.add
        .text(cx, 400, '★ NEW PERSONAL BEST ★', {
          fontFamily: FONT.family,
          fontSize: '24px',
          color: toCss(p.warn),
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      this.tweens.add({
        targets: badge,
        scale: { from: 1, to: 1.08 },
        duration: 600,
        yoyo: true,
        repeat: -1,
      });
    }

    const rows: Array<[string, string]> = [
      ['Distance', `${stats.distance} m`],
      ['Collectables', `${stats.collectables}`],
      ['Best Combo', `x${stats.maxCombo}`],
      ['Perfect Dodges', `${stats.perfectDodges}`],
      ['Power-ups Used', `${stats.powerUpsUsed}`],
      ['Time', `${(stats.durationMs / 1000).toFixed(1)} s`],
    ];
    rows.forEach(([label, value], i) => {
      const y = 450 + i * 40;
      this.add.text(cx - 210, y, label, {
        fontFamily: FONT.family,
        fontSize: '22px',
        color: p.hudText,
      });
      this.add
        .text(cx + 210, y, value, {
          fontFamily: FONT.family,
          fontSize: '22px',
          color: toCss(p.good),
          fontStyle: 'bold',
        })
        .setOrigin(1, 0);
    });

    new Button(this, cx, 830, 'RUN AGAIN', {
      fill: p.good,
      onClick: () => this.retry(),
      onHoverSound: () => this.services.audio.play('menu'),
    });
    new Button(this, cx, 920, 'MAIN MENU', {
      fill: 0x415a77,
      textColor: '#e6f1ff',
      onClick: () => this.menu(),
      onHoverSound: () => this.services.audio.play('menu'),
    });

    this.input.keyboard?.once('keydown-SPACE', () => this.retry());
    this.input.keyboard?.once('keydown-ENTER', () => this.retry());
  }

  private retry(): void {
    this.services.audio.play('select');
    this.scene.start(SceneKeys.Game, { mode: this.result.mode });
  }

  private menu(): void {
    this.services.audio.play('select');
    this.scene.start(SceneKeys.Menu);
  }
}
