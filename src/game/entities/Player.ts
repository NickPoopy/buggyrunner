import Phaser from 'phaser';
import { Balance } from '@/config/Balance';
import { LaneMath } from '@/game/LaneMath';
import { TextureKeys } from '@/core/TextureFactory';
import type { Lane } from '@/core/types';

export type PlayerState = 'run' | 'jump' | 'slide';

/**
 * The rigger buggy. Handles lane switching, jumping and sliding with manual
 * vertical physics (world gravity is disabled so the arcade body is only used
 * for overlap tests).
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
  lane: Lane = 1;
  state: PlayerState = 'run';

  private centreX: number;
  private groundY: number;
  private vY = 0;
  private jumpOffset = 0;
  private slideTimer = 0;
  private targetX: number;
  private shadow: Phaser.GameObjects.Image;
  private baseBodyW: number;
  private baseBodyH: number;

  constructor(scene: Phaser.Scene, centreX: number, groundY: number) {
    super(scene, LaneMath.laneX(1, centreX), groundY, TextureKeys.player);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.centreX = centreX;
    this.groundY = groundY;
    this.targetX = this.x;
    this.setOrigin(0.5, 1);
    this.setDepth(50);

    this.shadow = scene.add.image(this.x, groundY + 4, TextureKeys.shadow);
    this.shadow.setDepth(49);

    const body = this.body as Phaser.Physics.Arcade.Body;
    // A compact hitbox sitting on the buggy itself, so a collision only
    // registers on actual contact (entities are centre-anchored on the lane
    // grid). Clearance for jump/slide is decided by state flags, not the body,
    // so this only affects collision timing/feel.
    this.baseBodyW = this.width * Balance.player.hitboxScale;
    this.baseBodyH = 42;
    body.setSize(this.baseBodyW, this.baseBodyH);
    body.setOffset(
      (this.width - this.baseBodyW) / 2,
      this.height - this.baseBodyH,
    );
    body.setAllowGravity(false);
  }

  get isAirborne(): boolean {
    return this.state === 'jump';
  }
  get isSliding(): boolean {
    return this.state === 'slide';
  }

  moveLeft(): boolean {
    return this.switchTo((this.lane - 1) as Lane);
  }
  moveRight(): boolean {
    return this.switchTo((this.lane + 1) as Lane);
  }

  private switchTo(next: number): boolean {
    const clamped = LaneMath.clampLane(next);
    if (clamped === this.lane) return false;
    this.lane = clamped;
    this.targetX = LaneMath.laneX(this.lane, this.centreX);
    return true;
  }

  jump(): boolean {
    if (this.state !== 'run') return false;
    this.state = 'jump';
    this.vY = Balance.player.jumpVelocity;
    return true;
  }

  slide(): boolean {
    if (this.state !== 'run') return false;
    this.state = 'slide';
    this.slideTimer = Balance.player.slideMs;
    this.setScale(1, 0.55);
    this.applySlideBody(true);
    return true;
  }

  private applySlideBody(sliding: boolean): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (sliding) {
      body.setSize(this.baseBodyW, this.baseBodyH * 0.5);
      body.setOffset(
        (this.width - this.baseBodyW) / 2,
        this.height - this.baseBodyH * 0.5,
      );
    } else {
      body.setSize(this.baseBodyW, this.baseBodyH);
      body.setOffset(
        (this.width - this.baseBodyW) / 2,
        this.height - this.baseBodyH,
      );
    }
  }

  /** Advance player physics. deltaMs in milliseconds, timeScale for slow-mo. */
  tick(deltaMs: number, timeScale: number): void {
    const dt = (deltaMs / 1000) * timeScale;

    // Horizontal lerp towards the target lane.
    const dx = this.targetX - this.x;
    const step = (Balance.lanes.spacing / (Balance.lanes.switchMs / 1000)) * dt;
    if (Math.abs(dx) <= step) {
      this.x = this.targetX;
    } else {
      this.x += Math.sign(dx) * step;
    }

    // Vertical jump physics.
    if (this.state === 'jump') {
      this.vY += Balance.player.gravity * dt;
      this.jumpOffset -= this.vY * dt;
      if (this.jumpOffset <= 0) {
        this.jumpOffset = 0;
        this.vY = 0;
        this.state = 'run';
      }
    }

    // Slide timer.
    if (this.state === 'slide') {
      this.slideTimer -= deltaMs * timeScale;
      if (this.slideTimer <= 0) {
        this.state = 'run';
        this.setScale(1, 1);
        this.applySlideBody(false);
      }
    }

    this.y = this.groundY - this.jumpOffset;

    // Shadow shrinks as the player rises.
    const airFactor = Phaser.Math.Clamp(1 - this.jumpOffset / 260, 0.4, 1);
    this.shadow.setPosition(this.x, this.groundY + 4);
    this.shadow.setScale(airFactor, airFactor);
    this.shadow.setAlpha(0.35 * airFactor);

    // Small running bob for life.
    if (this.state === 'run') {
      this.rotation = Math.sin(this.scene.time.now / 90) * 0.02;
    } else {
      this.rotation = 0;
    }
  }

  reset(): void {
    this.lane = 1;
    this.state = 'run';
    this.vY = 0;
    this.jumpOffset = 0;
    this.slideTimer = 0;
    this.setScale(1, 1);
    this.x = LaneMath.laneX(1, this.centreX);
    this.targetX = this.x;
    this.y = this.groundY;
    this.applySlideBody(false);
  }

  destroy(fromScene?: boolean): void {
    this.shadow.destroy();
    super.destroy(fromScene);
  }
}
