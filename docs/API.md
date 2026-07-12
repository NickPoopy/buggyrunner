# API Reference (internal systems)

BuggyRunner exposes no public/network API — it is a static browser game. This
document summarises the **internal system contracts** most useful when extending
the game. Types are defined in `src/core/types.ts`.

## Rng — `src/systems/Rng.ts`

```ts
new Rng(seed?: number)
next(): number                 // [0, 1)
int(min, max): number          // inclusive
float(min, max): number
chance(p): boolean
pick<T>(items): T
weighted<T>(items, weightOf): T
// helpers
seedFromDateString(date: string): number
todayString(now?: Date): string   // YYYY-MM-DD
```

## ScoreSystem — `src/systems/ScoreSystem.ts`

```ts
addDistance(metres: number): void
collect(baseValue: number): number   // returns points gained
addBonus(points: number): void
resetCombo(): void
update(deltaMs: number): void        // decays combo
setDoubleScore(active: boolean): void
get score / combo / multiplier / distanceMetres
```

## Spawner — `src/systems/Spawner.ts`

```ts
new Spawner(rng: Rng)
nextRow(distanceMetres: number): SpawnRow  // one SlotContent per lane
// Invariants: always ≥1 non-obstacle lane; obstacles gated by minTier.
```

## Difficulty — `src/systems/Difficulty.ts`

```ts
tier(distanceMetres): number
speed(elapsedSeconds): number          // px/s, capped
spawnGapMetres(distanceMetres): number
guaranteeGap(distanceMetres): boolean
```

## PowerUpManager — `src/systems/PowerUpManager.ts`

```ts
activate(kind, durationMs): void
isActive(kind): boolean
fraction(kind): number                 // 0..1 for HUD meters
consumeShield(): boolean
update(deltaMs): PowerUpKind[]         // returns expired kinds
activeKinds(): PowerUpKind[]
clear(): void
```

## SaveManager — `src/systems/SaveManager.ts`

```ts
new SaveManager(store?: KeyValueStore)
get(): Readonly<SaveData>
recordRun(run: RunStats): { newHighScore; rank }
recordDaily(dateKey, score): boolean
unlockAchievements(ids): string[]      // returns newly unlocked
unlockSkin(id): boolean
selectSkin(id): void
reset(): void
```

## SettingsManager — `src/systems/Settings.ts`

```ts
get(): Readonly<GameSettings>
update(patch): void
onChange(fn): () => void               // returns unsubscribe
effectivePalette(): PaletteId          // honours high-contrast
shouldShowTouch(hasTouch): boolean
```

## EventBus — `src/core/EventBus.ts`

```ts
on(event, handler): () => void         // returns unsubscribe
once(event, handler): void
off(event, handler): void
emit(event, payload): void
clear(): void
```

Event names and payloads are the `GameEvents` map in `EventBus.ts`
(`score:changed`, `combo:changed`, `powerup:activated`, `achievement:unlocked`,
`run:over`, …).

## Achievements — `src/systems/Achievements.ts`

```ts
evaluateAchievements(run, profile, alreadyUnlocked): { id; name }[]
```

## Services — `src/core/Services.ts`

Container of `{ bus, save, settings, audio }`, shared via the Phaser registry and
accessed through `BaseScene.services`.
