import Phaser from 'phaser';
import { DESIGN } from '@/config/GameConfig';
import { Balance } from '@/config/Balance';
import type { ThemeDef } from '@/core/types';

/**
 * The service-tunnel environment: a layered, scrolling backdrop that evokes the
 * broadcast infrastructure beneath the Championships — concrete floor with cable
 * trays and lane markings, cabled walls with patch panels and LED strips,
 * ceiling light pools sweeping past, drifting dust, an atmospheric fog band the
 * world emerges from, and a vignette for depth.
 *
 * Everything is generated procedurally (Graphics + canvas gradients) so no image
 * assets ship. Encapsulated here to keep GameScene focused on gameplay.
 */
export class TunnelBackground {
  private floor!: Phaser.GameObjects.TileSprite;
  private trayL!: Phaser.GameObjects.TileSprite;
  private trayR!: Phaser.GameObjects.TileSprite;
  private wallL!: Phaser.GameObjects.TileSprite;
  private wallR!: Phaser.GameObjects.TileSprite;
  private lights!: Phaser.GameObjects.TileSprite;
  private fog!: Phaser.GameObjects.Image;
  private dust?: Phaser.GameObjects.Particles.ParticleEmitter;

  private readonly laneWidth = Balance.lanes.spacing * Balance.lanes.count;
  private readonly centreX = DESIGN.width / 2;

  constructor(
    private scene: Phaser.Scene,
    private reducedMotion: boolean,
  ) {}

  create(): void {
    this.ensureTextures();
    const { width, height } = DESIGN;

    // Base fill behind everything.
    this.scene.add
      .rectangle(0, 0, width, height, 0x05070c)
      .setOrigin(0)
      .setDepth(0);

    // Floor (concrete + expansion joints + lane markings), one tile across.
    this.floor = this.scene.add
      .tileSprite(this.centreX, height / 2, this.laneWidth, height, 'bg-floor')
      .setDepth(1);

    // Cable trays running along both lane edges.
    const edgeL = this.centreX - this.laneWidth / 2;
    const edgeR = this.centreX + this.laneWidth / 2;
    this.trayL = this.scene.add
      .tileSprite(edgeL, height / 2, 34, height, 'bg-tray')
      .setDepth(3);
    this.trayR = this.scene.add
      .tileSprite(edgeR, height / 2, 34, height, 'bg-tray')
      .setDepth(3)
      .setFlipX(true);

    // Side walls beyond the play area.
    const wallW = edgeL; // fill from screen edge to the lane edge
    this.wallL = this.scene.add
      .tileSprite(edgeL / 2, height / 2, wallW, height, 'bg-wall')
      .setDepth(2);
    this.wallR = this.scene.add
      .tileSprite((width + edgeR) / 2, height / 2, wallW, height, 'bg-wall')
      .setDepth(2)
      .setFlipX(true);

    // Ceiling light pools sweeping down the lanes (additive glow).
    this.lights = this.scene.add
      .tileSprite(
        this.centreX,
        height / 2,
        this.laneWidth + 60,
        height,
        'fx-lightpool',
      )
      .setDepth(4)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.35);

    // Drifting dust motes for atmosphere.
    if (!this.reducedMotion) {
      this.dust = this.scene.add
        .particles(0, 0, 'tex-spark', {
          x: { min: 0, max: width },
          y: { min: -20, max: height },
          lifespan: 4200,
          speedY: { min: 20, max: 55 },
          speedX: { min: -8, max: 8 },
          scale: { min: 0.12, max: 0.4 },
          alpha: { start: 0.0, end: 0.18, ease: 'Sine.easeInOut' },
          quantity: 1,
          frequency: 500,
          blendMode: Phaser.BlendModes.ADD,
        })
        .setDepth(5);
    }

    // Fog band the world emerges from (top), and a full-screen vignette.
    this.fog = this.scene.add
      .image(this.centreX, 0, 'fx-fog')
      .setOrigin(0.5, 0)
      .setDepth(6);
    this.scene.add
      .image(this.centreX, height / 2, 'fx-vignette')
      .setDepth(7)
      .setDisplaySize(width, height);
  }

  /** Scroll the parallax layers by `pixels` this frame. */
  scroll(pixels: number): void {
    this.floor.tilePositionY -= pixels;
    this.trayL.tilePositionY -= pixels;
    this.trayR.tilePositionY -= pixels;
    this.wallL.tilePositionY -= pixels * 0.85;
    this.wallR.tilePositionY -= pixels * 0.85;
    // Lights sweep a touch faster to sell the ceiling passing overhead.
    this.lights.tilePositionY -= pixels * 1.25;
  }

  /** Apply a theme's palette to every layer. */
  setTheme(theme: ThemeDef, scene: Phaser.Scene): void {
    this.floor.setTint(theme.floor);
    this.trayL.setTint(this.tint(theme.floor, 1.4));
    this.trayR.setTint(this.tint(theme.floor, 1.4));
    this.wallL.setTint(theme.wall);
    this.wallR.setTint(theme.wall);
    this.lights.setTint(theme.light);
    this.fog.setTint(theme.fog);
    scene.cameras.main.setBackgroundColor(this.tint(theme.floor, 0.4));
  }

  destroy(): void {
    this.dust?.destroy();
  }

  // ---- Texture generation ----
  private ensureTextures(): void {
    const t = this.scene.textures;

    if (!t.exists('bg-floor')) {
      const w = this.laneWidth;
      const g = this.scene.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 1);
      g.fillRect(0, 0, w, 256);
      // Concrete speckle (sparse, subtle).
      g.fillStyle(0xaeb4c0, 0.5);
      for (let i = 0; i < 26; i++) {
        g.fillRect(Math.random() * w, Math.random() * 256, 2, 2);
      }
      // Expansion joints (horizontal).
      g.fillStyle(0x6f7684, 1);
      for (let y = 0; y < 256; y += 64) g.fillRect(0, y, w, 3);
      // Lane divider dashes (vertical), between the 3 lanes.
      g.fillStyle(0xf0d27a, 1);
      for (let d = 1; d < Balance.lanes.count; d++) {
        const x = (w / Balance.lanes.count) * d - 3;
        for (let y = 8; y < 256; y += 48) g.fillRect(x, y, 6, 26);
      }
      g.generateTexture('bg-floor', w, 256);
      g.destroy();
    }

    if (!t.exists('bg-tray')) {
      const g = this.scene.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 1);
      g.fillRect(0, 0, 34, 128);
      // Tray rails.
      g.fillStyle(0x8a9099, 1);
      g.fillRect(0, 0, 6, 128);
      g.fillRect(28, 0, 6, 128);
      // Rungs.
      g.fillStyle(0x5c6270, 1);
      for (let y = 0; y < 128; y += 16) g.fillRect(0, y, 34, 5);
      // Cable bundles laid in the tray.
      g.fillStyle(0x3a4150, 1);
      g.fillRect(9, 0, 7, 128);
      g.fillRect(18, 0, 7, 128);
      g.generateTexture('bg-tray', 34, 128);
      g.destroy();
    }

    if (!t.exists('bg-wall')) {
      const g = this.scene.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 1);
      g.fillRect(0, 0, 160, 256);
      // Vertical cable bundles running along the wall.
      const cableCols = [0.18, 0.28, 0.36];
      const cableShades = [0x3f4757, 0x333a48, 0x4a5262];
      cableCols.forEach((cx, i) => {
        g.fillStyle(cableShades[i], 1);
        g.fillRect(160 * cx, 0, 8, 256);
      });
      // Patch panels / racks mounted on the wall.
      for (let y = 24; y < 256; y += 96) {
        g.fillStyle(0x20262f, 1);
        g.fillRect(60, y, 82, 60);
        g.fillStyle(0x2f3742, 1);
        g.fillRect(64, y + 4, 74, 52);
        // Patch ports.
        g.fillStyle(0x8bd3c7, 1);
        for (let px = 0; px < 6; px++) {
          for (let py = 0; py < 3; py++) {
            g.fillRect(70 + px * 11, y + 10 + py * 15, 6, 6);
          }
        }
      }
      // Inner LED light strip.
      g.fillStyle(0xbfe9ff, 1);
      g.fillRect(150, 0, 4, 256);
      g.generateTexture('bg-wall', 160, 256);
      g.destroy();
    }

    // Ceiling light pool — soft glowing band via a canvas radial gradient.
    if (!t.exists('fx-lightpool')) {
      const cw = 256;
      const ch = 256;
      const canvas = t.createCanvas('fx-lightpool', cw, ch);
      if (canvas) {
        const ctx = canvas.getContext();
        const grad = ctx.createRadialGradient(cw / 2, 40, 8, cw / 2, 40, 150);
        grad.addColorStop(0, 'rgba(255,255,255,0.9)');
        grad.addColorStop(0.4, 'rgba(255,255,255,0.35)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cw / 2, 40, 150, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        canvas.refresh();
      }
    }

    // Fog band (top) — white with a downward alpha fade; tinted per theme.
    if (!t.exists('fx-fog')) {
      const fw = DESIGN.width;
      const fh = 320;
      const canvas = t.createCanvas('fx-fog', fw, fh);
      if (canvas) {
        const ctx = canvas.getContext();
        const grad = ctx.createLinearGradient(0, 0, 0, fh);
        grad.addColorStop(0, 'rgba(255,255,255,0.85)');
        grad.addColorStop(0.5, 'rgba(255,255,255,0.35)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, fw, fh);
        canvas.refresh();
      }
    }

    // Vignette — transparent centre, dark edges.
    if (!t.exists('fx-vignette')) {
      const vs = 512;
      const canvas = t.createCanvas('fx-vignette', vs, vs);
      if (canvas) {
        const ctx = canvas.getContext();
        const grad = ctx.createRadialGradient(
          vs / 2,
          vs / 2,
          vs * 0.25,
          vs / 2,
          vs / 2,
          vs * 0.62,
        );
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.62)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, vs, vs);
        canvas.refresh();
      }
    }
  }

  /** Multiply an RGB colour by a factor (clamped) to lighten/darken. */
  private tint(color: number, factor: number): number {
    const r = Math.min(255, Math.round(((color >> 16) & 0xff) * factor));
    const g = Math.min(255, Math.round(((color >> 8) & 0xff) * factor));
    const b = Math.min(255, Math.round((color & 0xff) * factor));
    return (r << 16) | (g << 8) | b;
  }
}
