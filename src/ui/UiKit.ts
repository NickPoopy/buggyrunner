import Phaser from 'phaser';
import { toCss } from '@/config/Palette';

/** Shared broadcast-styled font stack. */
export const FONT = {
  family: 'Consolas, "SF Mono", "Roboto Mono", monospace',
};

export interface ButtonOptions {
  width?: number;
  height?: number;
  fill?: number;
  textColor?: string;
  fontSize?: number;
  onClick: () => void;
  onHoverSound?: () => void;
}

/**
 * A reusable, accessible-ish button: a rounded rect + label with pointer and
 * keyboard-friendly hit area, hover/press feedback and a click callback.
 */
export class Button extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text;
  private opts: Required<Omit<ButtonOptions, 'onClick' | 'onHoverSound'>> &
    ButtonOptions;
  private bw: number;
  private bh: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    text: string,
    options: ButtonOptions,
  ) {
    super(scene, x, y);
    this.opts = {
      width: 360,
      height: 68,
      fill: 0x2ec4b6,
      textColor: '#0a0e14',
      fontSize: 26,
      ...options,
    };
    this.bw = this.opts.width!;
    this.bh = this.opts.height!;

    this.bg = scene.add.graphics();
    this.label = scene.add
      .text(0, 0, text, {
        fontFamily: FONT.family,
        fontSize: `${this.opts.fontSize}px`,
        color: this.opts.textColor,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add([this.bg, this.label]);
    this.draw(false);

    this.setSize(this.bw, this.bh);
    this.setInteractive(
      new Phaser.Geom.Rectangle(-this.bw / 2, -this.bh / 2, this.bw, this.bh),
      Phaser.Geom.Rectangle.Contains,
    );
    this.on(Phaser.Input.Events.POINTER_OVER, () => {
      this.draw(true);
      options.onHoverSound?.();
    });
    this.on(Phaser.Input.Events.POINTER_OUT, () => this.draw(false));
    this.on(Phaser.Input.Events.POINTER_DOWN, () => this.setScale(0.96));
    this.on(Phaser.Input.Events.POINTER_UP, () => {
      this.setScale(1);
      options.onClick();
    });

    scene.add.existing(this);
  }

  setLabel(text: string): void {
    this.label.setText(text);
  }

  private draw(hover: boolean): void {
    this.bg.clear();
    this.bg.fillStyle(0x000000, 0.35);
    this.bg.fillRoundedRect(
      -this.bw / 2 + 3,
      -this.bh / 2 + 4,
      this.bw,
      this.bh,
      14,
    );
    this.bg.fillStyle(this.opts.fill!, hover ? 1 : 0.9);
    this.bg.fillRoundedRect(-this.bw / 2, -this.bh / 2, this.bw, this.bh, 14);
    this.bg.lineStyle(2, 0xffffff, hover ? 0.6 : 0.2);
    this.bg.strokeRoundedRect(-this.bw / 2, -this.bh / 2, this.bw, this.bh, 14);
  }
}

/** Draw a broadcast-style panel with a subtle bezel. */
export function drawPanel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  fill = 0x0d1420,
  alpha = 0.92,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.5);
  g.fillRoundedRect(x - w / 2 + 4, y - h / 2 + 6, w, h, 18);
  g.fillStyle(fill, alpha);
  g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 18);
  g.lineStyle(2, 0x2ec4b6, 0.4);
  g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 18);
  return g;
}

/** Convenience for a centred heading text. */
export function heading(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  color: number,
  size = 44,
): Phaser.GameObjects.Text {
  return scene.add
    .text(x, y, text, {
      fontFamily: FONT.family,
      fontSize: `${size}px`,
      color: toCss(color),
      fontStyle: 'bold',
    })
    .setOrigin(0.5);
}
