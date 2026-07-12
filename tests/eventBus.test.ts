import { describe, expect, it, vi } from 'vitest';
import { EventBus } from '@/core/EventBus';

describe('EventBus', () => {
  it('delivers emitted payloads to subscribers', () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.on('score:changed', handler);
    bus.emit('score:changed', { score: 10, multiplier: 2 });
    expect(handler).toHaveBeenCalledWith({ score: 10, multiplier: 2 });
  });

  it('supports multiple subscribers', () => {
    const bus = new EventBus();
    const a = vi.fn();
    const b = vi.fn();
    bus.on('player:jump', a);
    bus.on('player:jump', b);
    bus.emit('player:jump', undefined);
    expect(a).toHaveBeenCalledOnce();
    expect(b).toHaveBeenCalledOnce();
  });

  it('unsubscribes via the returned disposer', () => {
    const bus = new EventBus();
    const handler = vi.fn();
    const off = bus.on('player:slide', handler);
    off();
    bus.emit('player:slide', undefined);
    expect(handler).not.toHaveBeenCalled();
  });

  it('off() removes a specific handler', () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.on('game:pause', handler);
    bus.off('game:pause', handler);
    bus.emit('game:pause', undefined);
    expect(handler).not.toHaveBeenCalled();
  });

  it('once() fires exactly one time', () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.once('game:resume', handler);
    bus.emit('game:resume', undefined);
    bus.emit('game:resume', undefined);
    expect(handler).toHaveBeenCalledOnce();
  });

  it('clear() drops every subscription', () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.on('score:changed', handler);
    bus.clear();
    bus.emit('score:changed', { score: 1, multiplier: 1 });
    expect(handler).not.toHaveBeenCalled();
  });

  it('emitting an event with no listeners is a no-op', () => {
    const bus = new EventBus();
    expect(() =>
      bus.emit('theme:changed', { id: 'x', name: 'X' }),
    ).not.toThrow();
  });
});
