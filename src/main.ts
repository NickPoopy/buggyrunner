import Phaser from 'phaser';
import { createGameConfig } from '@/config/GameConfig';
import { Services } from '@/core/Services';

/**
 * Application entry point. Boots the Phaser game, wires up the long-lived
 * service container and removes the HTML loading screen once ready.
 */
function boot(): void {
  const parent = document.getElementById('game-root');
  if (!parent) throw new Error('#game-root element not found');

  const game = new Phaser.Game(createGameConfig(parent));

  // Share services with every scene via the registry.
  const services = new Services();
  game.registry.set(Services.REGISTRY_KEY, services);

  // Expose the game instance for debugging and automated smoke tests.
  (window as unknown as { BuggyRunner?: Phaser.Game }).BuggyRunner = game;

  // Unlock audio on the first user gesture (browser autoplay policy).
  const unlock = () => services.audio.unlock();
  window.addEventListener('pointerdown', unlock, { once: true });
  window.addEventListener('keydown', unlock, { once: true });

  // Hide the HTML pre-loader once the first scene is running.
  game.events.once(Phaser.Core.Events.READY, () => {
    const loader = document.getElementById('loading-screen');
    if (loader) {
      loader.classList.add('hidden');
      window.setTimeout(() => loader.remove(), 600);
    }
  });

  // Pause the game loop when the tab is hidden to save CPU/battery.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      game.loop.sleep();
    } else {
      game.loop.wake();
    }
  });
}

boot();
