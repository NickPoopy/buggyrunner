import Phaser from 'phaser';
import { SceneKeys } from '@/core/SceneKeys';
import { DESIGN } from '@/config/GameConfig';
import { PowerUps } from '@/config/Content';
import { toCss } from '@/config/Palette';
import { FONT } from '@/ui/UiKit';
import type { ActionName, GameMode, PowerUpKind } from '@/core/types';
import type { GameScene } from './GameScene';
import { BaseScene } from './BaseScene';

/**
 * Overlay HUD: score, distance, combo, power-up meters, humour ticker,
 * achievement toasts and — on touch devices — the on-screen control pad.
 */
export class HudScene extends BaseScene {
  private scoreText!: Phaser.GameObjects.Text;
  private distanceText!: Phaser.GameObjects.Text;
  private comboText!: Phaser.GameObjects.Text;
  private themeText!: Phaser.GameObjects.Text;
  private humourText!: Phaser.GameObjects.Text;
  private powerBadges = new Map<PowerUpKind, Phaser.GameObjects.Container>();
  private unsubscribers: Array<() => void> = [];
  private mode!: GameMode;

  constructor() {
    super(SceneKeys.Hud);
  }

  init(data: { mode?: GameMode }): void {
    this.mode = data.mode ?? { id: 'endless', label: 'Endless' };
  }

  create(): void {
    const p = this.palette;
    const uiScale = this.services.settings.get().uiScale;

    this.scoreText = this.add
      .text(DESIGN.width / 2, 40, '0', {
        fontFamily: FONT.family,
        fontSize: `${Math.round(64 * uiScale)}px`,
        color: p.hudText,
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0)
      .setDepth(10);

    this.distanceText = this.add
      .text(DESIGN.width / 2, 112, '0 m', {
        fontFamily: FONT.family,
        fontSize: `${Math.round(28 * uiScale)}px`,
        color: toCss(p.score),
      })
      .setOrigin(0.5, 0)
      .setDepth(10);

    this.comboText = this.add
      .text(24, 40, '', {
        fontFamily: FONT.family,
        fontSize: `${Math.round(30 * uiScale)}px`,
        color: toCss(p.good),
        fontStyle: 'bold',
      })
      .setDepth(10);

    this.themeText = this.add
      .text(24, DESIGN.height - 150, '', {
        fontFamily: FONT.family,
        fontSize: '20px',
        color: p.hudText,
      })
      .setAlpha(0.6)
      .setDepth(10);

    this.humourText = this.add
      .text(DESIGN.width / 2, 160, '', {
        fontFamily: FONT.family,
        fontSize: '22px',
        color: toCss(p.warn),
        fontStyle: 'italic',
      })
      .setOrigin(0.5, 0)
      .setAlpha(0)
      .setDepth(10);

    // Pause button (always available).
    this.add
      .text(DESIGN.width - 24, 40, '❚❚', {
        fontFamily: FONT.family,
        fontSize: '34px',
        color: p.hudText,
      })
      .setOrigin(1, 0)
      .setDepth(10)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.press('pause'));

    if (this.mode.id === 'practice') {
      this.add
        .text(DESIGN.width / 2, DESIGN.height - 40, 'PRACTICE MODE', {
          fontFamily: FONT.family,
          fontSize: '20px',
          color: toCss(p.good),
        })
        .setOrigin(0.5, 1)
        .setAlpha(0.7)
        .setDepth(10);
    }

    this.buildTouchControls();
    this.subscribe();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());
  }

  private subscribe(): void {
    const bus = this.services.bus;
    this.unsubscribers.push(
      bus.on('score:changed', ({ score }) =>
        this.scoreText.setText(score.toLocaleString()),
      ),
      bus.on('distance:changed', ({ metres }) =>
        this.distanceText.setText(`${metres} m`),
      ),
      bus.on('combo:changed', ({ combo, multiplier }) => {
        this.comboText.setText(
          combo > 0 ? `x${multiplier.toFixed(1)}  (${combo})` : '',
        );
      }),
      bus.on('theme:changed', ({ name }) => {
        this.themeText.setText(`▶ ${name}`);
      }),
      bus.on('humour:line', ({ text }) => this.flashHumour(text)),
      bus.on('powerup:activated', ({ kind, duration }) =>
        this.showPowerBadge(kind, duration),
      ),
      bus.on('powerup:expired', ({ kind }) => this.hidePowerBadge(kind)),
      bus.on('achievement:unlocked', ({ name }) => this.toastAchievement(name)),
      bus.on('perfect:dodge', () => this.pulse(this.scoreText)),
    );
  }

  private press(action: ActionName): void {
    const game = this.scene.get(SceneKeys.Game) as GameScene;
    game?.pressControl(action);
  }

  // ---- On-screen controls ----
  private buildTouchControls(): void {
    const show = this.services.settings.shouldShowTouch(this.hasTouch);
    if (!show) return;

    const y = DESIGN.height - 100;
    const r = 58;
    // Use a directly-interactive Arc per button rather than a Container with a
    // custom hit area — container hit-testing proved unreliable for touch, so
    // taps were being missed entirely.
    const mk = (x: number, glyph: string, action: ActionName) => {
      const circle = this.add
        .circle(x, y, r, 0x0d1420, 0.5)
        .setStrokeStyle(3, 0x2ec4b6, 0.6)
        .setDepth(20)
        .setInteractive({ useHandCursor: true });
      const label = this.add
        .text(x, y, glyph, {
          fontFamily: FONT.family,
          fontSize: '44px',
          color: '#e6f1ff',
        })
        .setOrigin(0.5)
        .setDepth(21);
      const pressed = (down: boolean) => {
        const s = down ? 0.9 : 1;
        circle.setScale(s);
        label.setScale(s);
      };
      circle.on('pointerdown', () => {
        pressed(true);
        this.press(action);
      });
      circle.on('pointerup', () => pressed(false));
      circle.on('pointerout', () => pressed(false));
    };

    mk(96, '◀', 'left');
    mk(232, '▶', 'right');
    mk(DESIGN.width - 232, '▲', 'jump');
    mk(DESIGN.width - 96, '▼', 'slide');
  }

  // ---- Power-up badges ----
  private showPowerBadge(kind: PowerUpKind, duration: number): void {
    this.hidePowerBadge(kind);
    const def = PowerUps.find((p) => p.id === kind);
    if (!def) return;
    const index = this.powerBadges.size;
    const y = 210 + index * 54;
    const container = this.add.container(DESIGN.width - 24, y).setDepth(12);
    const bg = this.add.graphics();
    bg.fillStyle(def.color, 0.9);
    bg.fillRoundedRect(-190, -22, 190, 44, 10);
    const label = this.add
      .text(-176, 0, def.label, {
        fontFamily: FONT.family,
        fontSize: '20px',
        color: '#0a0e14',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);
    const meter = this.add.graphics();
    container.add([bg, label, meter]);
    container.setData('def', def);
    container.setData('meter', meter);
    this.powerBadges.set(kind, container);

    this.tweens.addCounter({
      from: 1,
      to: 0,
      duration,
      onUpdate: (tw) => {
        const v = tw.getValue() ?? 0;
        meter.clear();
        meter.fillStyle(0x0a0e14, 0.6);
        meter.fillRoundedRect(-190, 16, 190 * v, 4, 2);
      },
    });
  }

  private hidePowerBadge(kind: PowerUpKind): void {
    const badge = this.powerBadges.get(kind);
    if (badge) {
      badge.destroy();
      this.powerBadges.delete(kind);
    }
  }

  // ---- Effects ----
  private flashHumour(text: string): void {
    this.humourText.setText(`“${text}”`).setAlpha(0);
    this.tweens.add({
      targets: this.humourText,
      alpha: { from: 0, to: 0.9 },
      duration: 400,
      yoyo: true,
      hold: 1600,
    });
  }

  private pulse(target: Phaser.GameObjects.Text): void {
    this.tweens.add({
      targets: target,
      scale: { from: 1.15, to: 1 },
      duration: 220,
      ease: 'Quad.out',
    });
  }

  private toastAchievement(name: string): void {
    const p = this.palette;
    const toast = this.add.container(DESIGN.width / 2, -60).setDepth(30);
    const g = this.add.graphics();
    g.fillStyle(0x0d1420, 0.96);
    g.fillRoundedRect(-220, -34, 440, 68, 12);
    g.lineStyle(2, p.warn, 0.8);
    g.strokeRoundedRect(-220, -34, 440, 68, 12);
    const title = this.add
      .text(0, -12, '🏆 ACHIEVEMENT UNLOCKED', {
        fontFamily: FONT.family,
        fontSize: '16px',
        color: toCss(p.warn),
      })
      .setOrigin(0.5);
    const body = this.add
      .text(0, 12, name, {
        fontFamily: FONT.family,
        fontSize: '22px',
        color: p.hudText,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    toast.add([g, title, body]);
    this.tweens.add({
      targets: toast,
      y: 90,
      duration: 400,
      ease: 'Back.out',
      hold: 2200,
      yoyo: true,
      onComplete: () => toast.destroy(),
    });
  }

  private cleanup(): void {
    for (const off of this.unsubscribers) off();
    this.unsubscribers = [];
    this.powerBadges.clear();
  }
}
