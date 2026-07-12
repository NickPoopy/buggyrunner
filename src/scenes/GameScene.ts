import Phaser from 'phaser';
import { SceneKeys } from '@/core/SceneKeys';
import { DESIGN } from '@/config/GameConfig';
import { Balance } from '@/config/Balance';
import { Themes, HumourLines } from '@/config/Content';
import { TextureKeys } from '@/core/TextureFactory';
import { LaneMath } from '@/game/LaneMath';
import { Difficulty } from '@/systems/Difficulty';
import { ScoreSystem } from '@/systems/ScoreSystem';
import { PowerUpManager } from '@/systems/PowerUpManager';
import { Spawner } from '@/systems/Spawner';
import { Rng } from '@/systems/Rng';
import { evaluateAchievements } from '@/systems/Achievements';
import { Player } from '@/game/entities/Player';
import { RunnerEntity } from '@/game/entities/RunnerEntity';
import type { EntityData } from '@/game/entities/RunnerEntity';
import type { ActionName, GameMode, RunStats } from '@/core/types';
import { InputManager } from '@/systems/InputManager';
import { BaseScene } from './BaseScene';

type RunState = 'countdown' | 'running' | 'over';

const POOL_SIZE = 48;

export class GameScene extends BaseScene {
  private mode!: GameMode;
  private rng!: Rng;
  private spawner!: Spawner;
  private scoreSystem!: ScoreSystem;
  private powerUps!: PowerUpManager;
  private player!: Player;
  private inputMgr!: InputManager;
  private pool!: Phaser.Physics.Arcade.Group;

  private runState: RunState = 'countdown';
  private elapsed = 0;
  private distanceMetres = 0;
  private distanceSinceSpawn = 0;
  private themeIndex = 0;

  // Background layers.
  private floor!: Phaser.GameObjects.TileSprite;
  private wallL!: Phaser.GameObjects.TileSprite;
  private wallR!: Phaser.GameObjects.TileSprite;

  // Run stats accumulators.
  private stats: RunStats = this.freshStats();
  private humourTimer = 0;

  private readonly centreX = DESIGN.width / 2;
  private readonly groundY = DESIGN.height * Balance.player.groundY;

  constructor() {
    super(SceneKeys.Game);
  }

  init(data: { mode?: GameMode }): void {
    this.mode = data.mode ?? { id: 'endless', label: 'Endless' };
    this.registry.set('lastMode', this.mode);
    this.rng = new Rng(this.mode.seed);
    this.spawner = new Spawner(this.rng);
    this.scoreSystem = new ScoreSystem();
    this.powerUps = new PowerUpManager();
    this.runState = 'countdown';
    this.elapsed = 0;
    this.distanceMetres = 0;
    this.distanceSinceSpawn = 0;
    this.themeIndex = 0;
    this.stats = this.freshStats();
    this.humourTimer = 0;
  }

  private freshStats(): RunStats {
    return {
      score: 0,
      distance: 0,
      collectables: 0,
      maxCombo: 0,
      powerUpsUsed: 0,
      perfectDodges: 0,
      topSpeed: 0,
      durationMs: 0,
    };
  }

  create(): void {
    this.ensureBackgroundTextures();
    this.buildBackground();

    this.player = new Player(this, this.centreX, this.groundY);

    this.pool = this.physics.add.group({
      classType: RunnerEntity,
      maxSize: POOL_SIZE,
      runChildUpdate: false,
    });
    for (let i = 0; i < POOL_SIZE; i++) {
      const e = new RunnerEntity(this);
      this.pool.add(e, true);
      e.recycle();
    }

    this.physics.add.overlap(
      this.player,
      this.pool,
      (_p, e) => this.onOverlap(e as unknown as RunnerEntity),
      undefined,
      this,
    );

    this.inputMgr = new InputManager(this, (a) => this.handleAction(a));

    // Run the HUD alongside gameplay.
    this.scene.launch(SceneKeys.Hud, { mode: this.mode });

    this.services.bus.emit('run:started', { mode: this.mode.id });
    this.services.audio.startAmbient();

    this.applyTheme(0, true);
    this.startCountdown();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());
    // Resume from pause.
    this.services.bus.on('game:resume', this.onResume);
  }

  // ---- Countdown ----
  private startCountdown(): void {
    const labels = ['3', '2', '1', 'GO'];
    const text = this.add
      .text(this.centreX, this.groundY - 220, '', {
        fontFamily: 'Consolas, monospace',
        fontSize: '120px',
        color: '#2ec4b6',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(200);

    let i = 0;
    const tick = () => {
      if (i >= labels.length) {
        text.destroy();
        this.runState = 'running';
        return;
      }
      text.setText(labels[i]);
      text.setScale(1.6);
      this.tweens.add({
        targets: text,
        scale: 1,
        duration: 320,
        ease: 'Back.out',
      });
      this.services.audio.play(i === labels.length - 1 ? 'go' : 'countdown');
      i++;
      this.time.delayedCall(600, tick);
    };
    tick();
  }

  /** Public entry for on-screen (HUD) control buttons. */
  pressControl(action: ActionName): void {
    this.handleAction(action);
  }

  // ---- Input ----
  private handleAction(action: ActionName): void {
    if (action === 'pause') {
      this.togglePause();
      return;
    }
    if (this.runState !== 'running') return;
    switch (action) {
      case 'left':
        if (this.player.moveLeft()) {
          this.services.audio.play('switch');
          this.services.bus.emit('player:switch', { lane: this.player.lane });
        }
        break;
      case 'right':
        if (this.player.moveRight()) {
          this.services.audio.play('switch');
          this.services.bus.emit('player:switch', { lane: this.player.lane });
        }
        break;
      case 'jump':
        if (this.player.jump()) {
          this.services.audio.play('jump');
          this.services.bus.emit('player:jump', undefined);
        }
        break;
      case 'slide':
        if (this.player.slide()) {
          this.services.audio.play('slide');
          this.services.bus.emit('player:slide', undefined);
        }
        break;
    }
  }

  private togglePause(): void {
    if (this.runState !== 'running') return;
    this.services.bus.emit('game:pause', undefined);
    this.scene.launch(SceneKeys.Pause);
    this.scene.pause();
    this.scene.pause(SceneKeys.Hud);
  }

  private onResume = (): void => {
    this.scene.resume(SceneKeys.Hud);
  };

  // ---- Main loop ----
  update(_time: number, delta: number): void {
    this.inputMgr.update();
    if (this.runState === 'over') return;

    const timeScale = this.powerUps.isActive('slowmo')
      ? Balance.speed.slowmoMultiplier
      : 1;

    this.player.tick(delta, 1);
    this.updatePowerUps(delta);

    if (this.runState !== 'running') return;

    this.elapsed += delta;
    this.scoreSystem.update(delta);

    // World speed with power-up modifiers.
    let speed = Difficulty.speed(this.elapsed / 1000);
    if (this.powerUps.isActive('turbo')) speed *= Balance.speed.turboMultiplier;
    speed *= timeScale;
    this.stats.topSpeed = Math.max(this.stats.topSpeed, speed);

    const pixels = (speed * delta) / 1000;
    const metres = pixels / Balance.metres.pixelsPerMetre;
    this.distanceMetres += metres;
    this.distanceSinceSpawn += metres;
    this.scoreSystem.addDistance(metres);

    this.scrollBackground(pixels);
    this.updateEntities(pixels);
    this.maybeSpawn();
    this.updateThemeAndHumour(delta);
    this.emitHudState();
  }

  // ---- Spawning ----
  private maybeSpawn(): void {
    const gap = Difficulty.spawnGapMetres(this.distanceMetres);
    if (this.distanceSinceSpawn < gap) return;
    this.distanceSinceSpawn = 0;

    const row = this.spawner.nextRow(this.distanceMetres);
    const y = -120;
    row.lanes.forEach((slot, lane) => {
      if (slot.type === 'empty') return;
      const x = LaneMath.laneX(lane, this.centreX);
      const entity = this.pool.getFirstDead(false) as RunnerEntity | null;
      if (!entity) return;

      let texture = '';
      let data: EntityData;
      if (slot.type === 'obstacle') {
        texture = TextureKeys.obstacle(slot.def.id);
        data = {
          kind: 'obstacle',
          def: slot.def,
          clearance: slot.def.clearance,
        };
      } else if (slot.type === 'collectable') {
        texture = TextureKeys.collectable(slot.def.id);
        data = { kind: 'collectable', def: slot.def };
      } else {
        texture = TextureKeys.powerup(slot.def.id);
        data = { kind: 'powerup', def: slot.def };
      }
      entity.spawn(texture, x, y, lane, data);
    });
  }

  // ---- Entities ----
  private updateEntities(pixels: number): void {
    const magnet = this.powerUps.isActive('magnet');
    const children = this.pool.getChildren() as unknown as RunnerEntity[];
    for (const e of children) {
      if (!e.active) continue;
      e.tick(pixels);

      // Cable Magnet: pull nearby collectables towards the player.
      if (magnet && e.payload.kind === 'collectable' && !e.collected) {
        const dist = Phaser.Math.Distance.Between(
          e.x,
          e.y,
          this.player.x,
          this.player.y,
        );
        if (dist < 260) {
          e.x = Phaser.Math.Linear(e.x, this.player.x, 0.2);
          e.y = Phaser.Math.Linear(e.y, this.player.y, 0.2);
        }
      }

      // Perfect dodge / recycle when past the player.
      if (e.y > this.groundY + 80) {
        if (
          e.payload.kind === 'obstacle' &&
          !e.collected &&
          e.lane === this.player.lane
        ) {
          this.registerPerfectDodge();
        }
        e.recycle();
      }
    }
  }

  private registerPerfectDodge(): void {
    this.stats.perfectDodges += 1;
    this.scoreSystem.addBonus(Balance.score.perfectDodgeBonus);
    this.services.bus.emit('perfect:dodge', {
      total: this.stats.perfectDodges,
    });
  }

  private onOverlap(e: RunnerEntity): void {
    if (!e.active || e.collected || this.runState !== 'running') return;

    if (e.payload.kind === 'collectable') {
      e.collected = true;
      const gained = this.scoreSystem.collect(e.payload.def.score);
      this.stats.collectables += 1;
      this.stats.maxCombo = Math.max(
        this.stats.maxCombo,
        this.scoreSystem.combo,
      );
      this.services.audio.play(e.payload.def.rare ? 'rare' : 'collect');
      this.services.bus.emit('collectable:picked', {
        id: e.payload.def.id,
        score: gained,
      });
      this.spawnPickupBurst(e.x, e.y, e.payload.def.color);
      e.recycle();
      return;
    }

    if (e.payload.kind === 'powerup') {
      e.collected = true;
      this.activatePowerUp(e.payload.def.id, e.payload.def.duration);
      this.spawnPickupBurst(e.x, e.y, e.payload.def.color);
      e.recycle();
      return;
    }

    // Obstacle: is the player currently clearing it?
    const cleared =
      (e.payload.clearance === 'jump' && this.player.isAirborne) ||
      (e.payload.clearance === 'slide' && this.player.isSliding);
    if (cleared || this.powerUps.isActive('turbo')) return;

    if (this.powerUps.consumeShield()) {
      this.services.audio.play('shield');
      this.services.bus.emit('player:hit', { shielded: true });
      this.services.bus.emit('powerup:expired', { kind: 'shield' });
      this.cameraFlash(0x4cc9f0);
      e.collected = true;
      e.recycle();
      return;
    }

    this.onPlayerHit(e);
  }

  private onPlayerHit(e: RunnerEntity): void {
    this.scoreSystem.resetCombo();
    this.services.audio.play('hit');
    this.services.bus.emit('player:hit', { shielded: false });
    this.cameraFlash(0xff4d6d);

    if (this.mode.invulnerable) {
      // Practice mode: bounce the obstacle away, keep running.
      e.collected = true;
      e.recycle();
      return;
    }
    this.endRun();
  }

  // ---- Power-ups ----
  private activatePowerUp(
    kind: import('@/core/types').PowerUpKind,
    duration: number,
  ): void {
    this.powerUps.activate(kind, duration);
    this.stats.powerUpsUsed += 1;
    if (kind === 'doubleScore') this.scoreSystem.setDoubleScore(true);
    this.services.audio.play('powerup');
    this.services.bus.emit('powerup:activated', { kind, duration });
  }

  private updatePowerUps(delta: number): void {
    const expired = this.powerUps.update(delta);
    for (const kind of expired) {
      if (kind === 'doubleScore') this.scoreSystem.setDoubleScore(false);
      this.services.bus.emit('powerup:expired', { kind });
    }
  }

  // ---- Presentation ----
  private ensureBackgroundTextures(): void {
    if (!this.textures.exists('bg-floor')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0x10151f, 1);
      g.fillRect(0, 0, 256, 256);
      g.lineStyle(3, 0x2a3546, 1);
      g.strokeRect(0, 0, 256, 256);
      g.lineStyle(2, 0x1c2634, 1);
      for (let i = 1; i < 4; i++) {
        g.lineBetween(0, i * 64, 256, i * 64);
      }
      g.generateTexture('bg-floor', 256, 256);
      g.destroy();
    }
    if (!this.textures.exists('bg-wall')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0x161d29, 1);
      g.fillRect(0, 0, 128, 256);
      g.fillStyle(0x0d3b66, 0.5);
      for (let i = 0; i < 4; i++) g.fillRect(20, 20 + i * 64, 88, 8);
      g.fillStyle(0x2ec4b6, 0.5);
      g.fillCircle(64, 128, 6);
      g.generateTexture('bg-wall', 128, 256);
      g.destroy();
    }
  }

  private buildBackground(): void {
    const { width, height } = DESIGN;
    const laneWidth = Balance.lanes.spacing * Balance.lanes.count;
    const floorX = this.centreX;

    this.floor = this.add
      .tileSprite(floorX, height / 2, laneWidth + 40, height, 'bg-floor')
      .setDepth(1);
    this.wallL = this.add
      .tileSprite(
        (width - laneWidth) / 2 - 40,
        height / 2,
        120,
        height,
        'bg-wall',
      )
      .setDepth(2);
    this.wallR = this.add
      .tileSprite(
        (width + laneWidth) / 2 + 40,
        height / 2,
        120,
        height,
        'bg-wall',
      )
      .setDepth(2)
      .setFlipX(true);
  }

  private scrollBackground(pixels: number): void {
    this.floor.tilePositionY -= pixels;
    this.wallL.tilePositionY -= pixels * 0.9;
    this.wallR.tilePositionY -= pixels * 0.9;
  }

  private updateThemeAndHumour(delta: number): void {
    // Advance theme by distance.
    let next = this.themeIndex;
    for (let i = Themes.length - 1; i >= 0; i--) {
      if (this.distanceMetres >= Themes[i].fromDistance) {
        next = i;
        break;
      }
    }
    if (next !== this.themeIndex) this.applyTheme(next, false);

    if (!this.services.settings.get().showHumour) return;
    this.humourTimer -= delta;
    if (this.humourTimer <= 0) {
      this.humourTimer = this.rng.float(7000, 14000);
      this.services.bus.emit('humour:line', {
        text: this.rng.pick(HumourLines),
      });
    }
  }

  private applyTheme(index: number, immediate: boolean): void {
    this.themeIndex = index;
    const theme = Themes[index];
    this.services.bus.emit('theme:changed', { id: theme.id, name: theme.name });
    const tintFloor = theme.floor;
    const tintWall = theme.wall;
    if (immediate) {
      this.floor.setTint(tintFloor);
      this.wallL.setTint(tintWall);
      this.wallR.setTint(tintWall);
      this.cameras.main.setBackgroundColor(theme.wall);
    } else {
      this.floor.setTint(tintFloor);
      this.wallL.setTint(tintWall);
      this.wallR.setTint(tintWall);
      this.cameras.main.flash(300, ...this.rgb(theme.light), false);
    }
  }

  private rgb(color: number): [number, number, number] {
    return [(color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff];
  }

  private cameraFlash(color: number): void {
    if (this.services.settings.get().screenShake) {
      this.cameras.main.shake(160, 0.008);
    }
    this.cameras.main.flash(120, ...this.rgb(color));
  }

  private spawnPickupBurst(x: number, y: number, color: number): void {
    if (this.services.settings.get().reducedMotion) return;
    const emitter = this.add.particles(x, y, TextureKeys.spark, {
      speed: { min: 60, max: 180 },
      lifespan: 320,
      quantity: 8,
      scale: { start: 1, end: 0 },
      tint: color,
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
    });
    emitter.explode(8);
    this.time.delayedCall(360, () => emitter.destroy());
  }

  private emitHudState(): void {
    this.services.bus.emit('score:changed', {
      score: this.scoreSystem.score,
      multiplier: this.scoreSystem.multiplier,
    });
    this.services.bus.emit('combo:changed', {
      combo: this.scoreSystem.combo,
      multiplier: this.scoreSystem.multiplier,
    });
    this.services.bus.emit('distance:changed', {
      metres: this.scoreSystem.distanceMetres,
    });
  }

  // ---- End of run ----
  private endRun(): void {
    this.runState = 'over';
    this.services.audio.stopAmbient();

    this.stats.score = this.scoreSystem.score;
    this.stats.distance = this.scoreSystem.distanceMetres;
    this.stats.durationMs = this.elapsed;

    const { newHighScore } = this.services.save.recordRun(this.stats);
    const fresh = evaluateAchievements(
      this.stats,
      this.services.save.get().profile,
      this.services.save.get().achievements,
    );
    if (fresh.length) {
      this.services.save.unlockAchievements(fresh.map((a) => a.id));
      for (const a of fresh) {
        this.services.bus.emit('achievement:unlocked', a);
        this.services.audio.play('achievement');
      }
    }
    if (this.mode.id === 'daily' && this.mode.seed !== undefined) {
      // Daily best keyed by seed date handled by caller via MenuScene.
    }

    this.services.bus.emit('run:over', this.stats);

    this.cameras.main.shake(260, 0.012);
    this.time.delayedCall(500, () => {
      this.scene.stop(SceneKeys.Hud);
      this.scene.start(SceneKeys.GameOver, {
        stats: this.stats,
        newHighScore,
        mode: this.mode,
      });
    });
  }

  private cleanup(): void {
    this.inputMgr?.destroy();
    this.services.bus.off('game:resume', this.onResume);
    this.services.audio.stopAmbient();
  }
}
