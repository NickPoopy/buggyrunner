import Phaser from 'phaser';
import type { ActionName } from '@/core/types';

export type ActionCallback = (action: ActionName) => void;

/**
 * Input abstraction. Translates keyboard, touch swipes, on-screen buttons and
 * gamepad input into a single stream of high-level game actions, so gameplay
 * code never cares where an action came from.
 */
export class InputManager {
  private scene: Phaser.Scene;
  private onAction: ActionCallback;
  private swipeStart: { x: number; y: number; t: number } | null = null;
  private readonly swipeThreshold = 28;
  private readonly tapMaxDuration = 250;
  private destroyed = false;
  private keyHandlers: Array<{
    key: Phaser.Input.Keyboard.Key;
    action: ActionName;
  }> = [];

  /**
   * When on-screen controls are shown we disable tap-to-jump, otherwise every
   * tap on a control button would also make the buggy jump.
   */
  private tapToJump: boolean;

  constructor(
    scene: Phaser.Scene,
    onAction: ActionCallback,
    options: { tapToJump?: boolean } = {},
  ) {
    this.scene = scene;
    this.onAction = onAction;
    this.tapToJump = options.tapToJump ?? true;
    this.setupKeyboard();
    this.setupTouch();
  }

  private setupKeyboard(): void {
    const kb = this.scene.input.keyboard;
    if (!kb) return;
    const K = Phaser.Input.Keyboard.KeyCodes;
    const map: Array<[number, ActionName]> = [
      [K.LEFT, 'left'],
      [K.A, 'left'],
      [K.RIGHT, 'right'],
      [K.D, 'right'],
      [K.UP, 'jump'],
      [K.W, 'jump'],
      [K.SPACE, 'jump'],
      [K.DOWN, 'slide'],
      [K.S, 'slide'],
      [K.ESC, 'pause'],
      [K.P, 'pause'],
    ];
    for (const [code, action] of map) {
      const key = kb.addKey(code, true);
      key.on('down', () => this.dispatch(action));
      this.keyHandlers.push({ key, action });
    }
  }

  private setupTouch(): void {
    this.scene.input.on(
      Phaser.Input.Events.POINTER_DOWN,
      this.handleDown,
      this,
    );
    this.scene.input.on(Phaser.Input.Events.POINTER_UP, this.handleUp, this);
  }

  private handleDown = (pointer: Phaser.Input.Pointer): void => {
    this.swipeStart = { x: pointer.x, y: pointer.y, t: pointer.downTime };
  };

  private handleUp = (pointer: Phaser.Input.Pointer): void => {
    if (!this.swipeStart) return;
    const dx = pointer.x - this.swipeStart.x;
    const dy = pointer.y - this.swipeStart.y;
    const dt = pointer.upTime - this.swipeStart.t;
    this.swipeStart = null;

    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (absX < this.swipeThreshold && absY < this.swipeThreshold) {
      // Treat a quick tap as a jump so single-finger play is possible — unless
      // on-screen controls are active (then a tap is meant for a button).
      if (this.tapToJump && dt <= this.tapMaxDuration) this.dispatch('jump');
      return;
    }

    if (absX > absY) {
      this.dispatch(dx > 0 ? 'right' : 'left');
    } else {
      this.dispatch(dy > 0 ? 'slide' : 'jump');
    }
  };

  /** Called by on-screen control buttons. */
  press(action: ActionName): void {
    this.dispatch(action);
  }

  /** Poll gamepad each frame (Phaser exposes a snapshot). */
  update(): void {
    if (this.destroyed) return;
    const pad = this.scene.input.gamepad?.getPad(0);
    if (!pad) return;
    // Edge-triggered via simple debounce map on the pad object.
    const state =
      (pad as unknown as { _br?: Record<string, boolean> })._br ?? {};
    const check = (name: string, pressed: boolean, action: ActionName) => {
      if (pressed && !state[name]) this.dispatch(action);
      state[name] = pressed;
    };
    check('left', pad.left || pad.leftStick.x < -0.5, 'left');
    check('right', pad.right || pad.leftStick.x > 0.5, 'right');
    check('up', pad.up || pad.A || pad.leftStick.y < -0.5, 'jump');
    check('down', pad.down || pad.B || pad.leftStick.y > 0.5, 'slide');
    check('start', pad.buttons[9]?.pressed ?? false, 'pause');
    (pad as unknown as { _br?: Record<string, boolean> })._br = state;
  }

  private dispatch(action: ActionName): void {
    if (this.destroyed) return;
    this.onAction(action);
  }

  destroy(): void {
    this.destroyed = true;
    this.scene.input.off(
      Phaser.Input.Events.POINTER_DOWN,
      this.handleDown,
      this,
    );
    this.scene.input.off(Phaser.Input.Events.POINTER_UP, this.handleUp, this);
    for (const { key } of this.keyHandlers) key.removeAllListeners();
    this.keyHandlers = [];
  }
}
