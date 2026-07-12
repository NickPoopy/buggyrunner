import { SceneKeys } from '@/core/SceneKeys';
import { DESIGN } from '@/config/GameConfig';
import { Button, drawPanel, heading } from '@/ui/UiKit';
import { BaseScene } from './BaseScene';

/** Modal pause overlay drawn above the (paused) GameScene. */
export class PauseScene extends BaseScene {
  constructor() {
    super(SceneKeys.Pause);
  }

  create(): void {
    const p = this.palette;
    const cx = DESIGN.width / 2;
    const cy = DESIGN.height / 2;

    this.add
      .rectangle(0, 0, DESIGN.width, DESIGN.height, 0x0a0e14, 0.7)
      .setOrigin(0)
      .setInteractive();

    drawPanel(this, cx, cy, 460, 520);
    heading(this, cx, cy - 200, 'PAUSED', p.good, 48);
    this.add
      .text(cx, cy - 150, 'Reference held — standing by', {
        fontFamily: 'Consolas, monospace',
        fontSize: '20px',
        color: p.hudText,
      })
      .setOrigin(0.5)
      .setAlpha(0.7);

    new Button(this, cx, cy - 60, 'RESUME', {
      fill: p.good,
      onClick: () => this.resumeGame(),
      onHoverSound: () => this.services.audio.play('menu'),
    });
    new Button(this, cx, cy + 30, 'RESTART', {
      fill: p.warn,
      onClick: () => this.restart(),
      onHoverSound: () => this.services.audio.play('menu'),
    });
    new Button(this, cx, cy + 120, 'MAIN MENU', {
      fill: 0x415a77,
      textColor: '#e6f1ff',
      onClick: () => this.quit(),
      onHoverSound: () => this.services.audio.play('menu'),
    });

    this.input.keyboard?.on('keydown-ESC', () => this.resumeGame());
    this.input.keyboard?.on('keydown-P', () => this.resumeGame());
  }

  private resumeGame(): void {
    this.services.audio.play('select');
    this.services.bus.emit('game:resume', undefined);
    this.scene.resume(SceneKeys.Game);
    this.scene.stop();
  }

  private restart(): void {
    this.services.audio.play('select');
    const mode = this.registry.get('lastMode');
    this.scene.stop(SceneKeys.Hud);
    this.scene.stop(SceneKeys.Game);
    this.scene.start(SceneKeys.Game, { mode });
  }

  private quit(): void {
    this.services.audio.play('select');
    this.scene.stop(SceneKeys.Hud);
    this.scene.stop(SceneKeys.Game);
    this.scene.start(SceneKeys.Menu);
  }
}
