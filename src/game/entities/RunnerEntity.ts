import Phaser from 'phaser';
import type {
  CollectableDef,
  ObstacleDef,
  PowerUpDef,
  ObstacleClearance,
} from '@/core/types';

export type EntityData =
  | { kind: 'obstacle'; def: ObstacleDef; clearance: ObstacleClearance }
  | { kind: 'collectable'; def: CollectableDef }
  | { kind: 'powerup'; def: PowerUpDef };

/**
 * A single pooled world object (obstacle, collectable or power-up) that scrolls
 * towards the player. Reused via a Phaser group to avoid per-spawn allocation.
 */
export class RunnerEntity extends Phaser.Physics.Arcade.Sprite {
  /** Named `payload` to avoid clashing with Phaser's built-in `data` manager. */
  payload!: EntityData;
  lane = 1;
  collected = false;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0, '');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setActive(false).setVisible(false);
    (this.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
  }

  spawn(
    texture: string,
    x: number,
    y: number,
    lane: number,
    payload: EntityData,
  ): void {
    this.setTexture(texture);
    this.setPosition(x, y);
    this.lane = lane;
    this.payload = payload;
    this.collected = false;
    this.setActive(true).setVisible(true);
    this.setScale(1);
    this.setAlpha(1);
    this.setRotation(0);
    // Everything is centre-anchored and upright so a spawned row reads as a
    // clean grid, regardless of item type.
    this.setOrigin(0.5, 0.5);
    this.setDepth(payload.kind === 'obstacle' ? 40 : 45);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.reset(x, y);
    // Compact, centre-anchored hitbox so collisions register near visual
    // contact rather than while the item is still well above the buggy.
    body.setSize(this.width * 0.6, 42);
    // Re-enable the body: recycle() disables it, and reset() alone does not
    // guarantee re-enabling across Phaser versions. Without this, overlaps
    // (collisions AND pickups) silently stop firing after the first recycle.
    body.enable = true;
  }

  /** Scroll downwards (towards the camera/player). */
  tick(pixels: number): void {
    this.y += pixels;
  }

  recycle(): void {
    this.setActive(false).setVisible(false);
    (this.body as Phaser.Physics.Arcade.Body).enable = false;
  }
}
