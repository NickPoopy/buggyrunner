import type {
  AchievementDef,
  CollectableDef,
  ObstacleDef,
  PowerUpDef,
  ThemeDef,
} from '@/core/types';

/**
 * Broadcast-themed game content. All the flavour of BuggyRunner lives here so
 * designers can extend the world without touching engine code.
 */

export const Collectables: CollectableDef[] = [
  {
    id: 'fibre-reel',
    label: 'Fibre Reel',
    score: 10,
    weight: 30,
    color: 0xffd166,
    accent: 0xff9f1c,
  },
  {
    id: 'sdi-cable',
    label: 'SDI Cable',
    score: 8,
    weight: 26,
    color: 0x2ec4b6,
    accent: 0x1b9c91,
  },
  {
    id: 'triax',
    label: 'Triax',
    score: 8,
    weight: 20,
    color: 0x9d4edd,
    accent: 0x7b2cbf,
  },
  {
    id: 'patch-lead',
    label: 'Patch Lead',
    score: 6,
    weight: 22,
    color: 0x4cc9f0,
    accent: 0x2a9dc7,
  },
  {
    id: 'sfp',
    label: 'SFP Module',
    score: 15,
    weight: 12,
    color: 0xf72585,
    accent: 0xc9184a,
    rare: true,
  },
  {
    id: 'camera-battery',
    label: 'Camera Battery',
    score: 15,
    weight: 10,
    color: 0x80ed99,
    accent: 0x57cc99,
    rare: true,
  },
  {
    id: 'beltpack',
    label: 'Talkback Beltpack',
    score: 20,
    weight: 8,
    color: 0xffb703,
    accent: 0xfb8500,
    rare: true,
  },
  {
    id: 'lens-cloth',
    label: 'Lens Cloth',
    score: 5,
    weight: 16,
    color: 0xcaf0f8,
    accent: 0x90e0ef,
  },
  {
    id: 'toolkit',
    label: 'Engineering Toolkit',
    score: 25,
    weight: 5,
    color: 0xff6b6b,
    accent: 0xee5253,
    rare: true,
  },
];

export const Obstacles: ObstacleDef[] = [
  {
    id: 'cable-drum',
    label: 'Cable Drum',
    clearance: 'jump',
    weight: 28,
    minTier: 0,
    color: 0x6d4c41,
    accent: 0x4e342e,
  },
  {
    id: 'flight-case',
    label: 'Flight Case',
    clearance: 'jump',
    weight: 26,
    minTier: 0,
    color: 0x263238,
    accent: 0x455a64,
  },
  {
    id: 'floor-panel',
    label: 'Open Floor Panel',
    clearance: 'jump',
    weight: 18,
    minTier: 1,
    color: 0x0d1b2a,
    accent: 0xffd166,
  },
  {
    id: 'truss',
    label: 'Engineer w/ Truss',
    clearance: 'slide',
    weight: 20,
    minTier: 1,
    color: 0x9e9e9e,
    accent: 0x616161,
  },
  {
    id: 'cable-bridge',
    label: 'Cable Bridge',
    clearance: 'slide',
    weight: 18,
    minTier: 2,
    color: 0xffb703,
    accent: 0xfb8500,
  },
  {
    id: 'barrier',
    label: 'Temporary Barrier',
    clearance: 'switch',
    weight: 24,
    minTier: 0,
    color: 0xff4d6d,
    accent: 0xffffff,
  },
  {
    id: 'patch-rack',
    label: 'Patch Rack',
    clearance: 'switch',
    weight: 20,
    minTier: 2,
    color: 0x1b263b,
    accent: 0x415a77,
  },
  {
    id: 'forklift',
    label: 'Forklift',
    clearance: 'switch',
    weight: 14,
    minTier: 3,
    color: 0xffc300,
    accent: 0x333333,
  },
  {
    id: 'water-leak',
    label: 'Water Leak',
    clearance: 'jump',
    weight: 14,
    minTier: 3,
    color: 0x48cae4,
    accent: 0x0096c7,
  },
  {
    id: 'trolley',
    label: 'Equipment Trolley',
    clearance: 'switch',
    weight: 16,
    minTier: 2,
    color: 0x8d99ae,
    accent: 0x2b2d42,
  },
];

export const PowerUps: PowerUpDef[] = [
  {
    id: 'magnet',
    label: 'Cable Magnet',
    description: 'Attracts nearby equipment',
    duration: 8000,
    weight: 24,
    color: 0xf72585,
    accent: 0xff8fab,
  },
  {
    id: 'shield',
    label: 'Temporary Shield',
    description: 'Survive one collision',
    duration: 10000,
    weight: 22,
    color: 0x4cc9f0,
    accent: 0xcaf0f8,
  },
  {
    id: 'doubleScore',
    label: 'Double Score',
    description: 'Twice the points',
    duration: 8000,
    weight: 22,
    color: 0xffd166,
    accent: 0xff9f1c,
  },
  {
    id: 'turbo',
    label: 'Turbo Buggy',
    description: 'Blast forward, invulnerable',
    duration: 5000,
    weight: 16,
    color: 0xff6b6b,
    accent: 0xffffff,
  },
  {
    id: 'slowmo',
    label: 'Slow Motion',
    description: 'Everything slows down',
    duration: 6000,
    weight: 16,
    color: 0x80ed99,
    accent: 0xcaffbf,
  },
];

/** Themed environments, entered progressively as distance increases. */
export const Themes: ThemeDef[] = [
  {
    id: 'patch-room',
    name: 'Central Patch Room',
    fromDistance: 0,
    wall: 0x161d29,
    floor: 0x10151f,
    fog: 0x0d3b66,
    light: 0x2ec4b6,
  },
  {
    id: 'fibre-tunnel',
    name: 'Fibre Distribution Tunnel',
    fromDistance: 350,
    wall: 0x1a2438,
    floor: 0x11182a,
    fog: 0x1b4965,
    light: 0x4cc9f0,
  },
  {
    id: 'centre-court',
    name: 'Centre Court Tunnel',
    fromDistance: 750,
    wall: 0x14281f,
    floor: 0x0e1a14,
    fog: 0x2d6a4f,
    light: 0x80ed99,
  },
  {
    id: 'compound',
    name: 'Broadcast Compound',
    fromDistance: 1200,
    wall: 0x2a1a2e,
    floor: 0x1a1020,
    fog: 0x5a189a,
    light: 0x9d4edd,
  },
  {
    id: 'toc',
    name: 'Technical Operations Centre',
    fromDistance: 1750,
    wall: 0x2b2416,
    floor: 0x1a160c,
    fog: 0x9a6a00,
    light: 0xffd166,
  },
  {
    id: 'generator',
    name: 'Generator Plant',
    fromDistance: 2400,
    wall: 0x2e1616,
    floor: 0x1c0e0e,
    fog: 0x9d0208,
    light: 0xff6b6b,
  },
];

/** Engineering in-jokes surfaced as fleeting HUD flavour ("system chatter"). */
export const HumourLines: string[] = [
  'PTP Locked',
  'Reference Lost',
  'Packet Loss',
  'Late IGMP Response',
  'Black Burst Missing',
  'No Signal',
  'Coffee Required',
  'Cable Goblin spotted',
  'Find the Stagebox',
  'Genlock drifting',
  'SFP seated correctly',
  'Comms check, comms check',
  'Who unplugged the router?',
  'Tally light flickering',
  'Redundant path active',
];

/** Flavour text for the game-over screen, broadcast fault style. */
export const GameOverFaults: string[] = [
  'REFERENCE LOST',
  'LINK DOWN',
  'SIGNAL INTERRUPTED',
  'CABLE FAULT',
  'PATH FAILURE',
];

export const Achievements: AchievementDef[] = [
  {
    id: 'first-run',
    name: 'First Push',
    description: 'Complete your first run',
    check: (c) => c.profile.totalRuns >= 1,
  },
  {
    id: 'metre-500',
    name: 'Cable Puller',
    description: 'Reach 500m in a single run',
    check: (c) => c.run.distance >= 500,
  },
  {
    id: 'metre-1500',
    name: 'Long Haul',
    description: 'Reach 1500m in a single run',
    check: (c) => c.run.distance >= 1500,
  },
  {
    id: 'combo-20',
    name: 'Clean Patch',
    description: 'Reach a 20x combo',
    check: (c) => c.run.maxCombo >= 20,
  },
  {
    id: 'score-5000',
    name: 'On Air',
    description: 'Score 5,000 in a single run',
    check: (c) => c.run.score >= 5000,
  },
  {
    id: 'collect-1000',
    name: 'Store Room Raid',
    description: 'Collect 1,000 items lifetime',
    check: (c) => c.profile.totalCollectables >= 1000,
  },
  {
    id: 'powerup-5',
    name: 'Toolkit Ready',
    description: 'Use 5 power-ups in one run',
    check: (c) => c.run.powerUpsUsed >= 5,
  },
  {
    id: 'dodge-30',
    name: 'Nimble Rigger',
    description: '30 perfect dodges in one run',
    check: (c) => c.run.perfectDodges >= 30,
  },
  {
    id: 'marathon',
    name: 'Overnight Rig',
    description: 'Travel 10km lifetime',
    check: (c) => c.profile.totalDistance >= 10000,
  },
  {
    id: 'veteran',
    name: 'Broadcast Veteran',
    description: 'Complete 25 runs',
    check: (c) => c.profile.totalRuns >= 25,
  },
];

/** Player-selectable cosmetic buggy skins, unlocked by lifetime score. */
export interface SkinDef {
  id: string;
  name: string;
  color: number;
  accent: number;
  unlockScore: number;
}

export const Skins: SkinDef[] = [
  {
    id: 'teal',
    name: 'Standard Issue',
    color: 0x2ec4b6,
    accent: 0xffd166,
    unlockScore: 0,
  },
  {
    id: 'sky',
    name: 'Sky Sports',
    color: 0x4cc9f0,
    accent: 0xffffff,
    unlockScore: 5000,
  },
  {
    id: 'magenta',
    name: 'Vision Mixer',
    color: 0xf72585,
    accent: 0xffd166,
    unlockScore: 15000,
  },
  {
    id: 'amber',
    name: 'Warning Amber',
    color: 0xffb703,
    accent: 0x2b2d42,
    unlockScore: 30000,
  },
  {
    id: 'mono',
    name: 'Black & Burst',
    color: 0xe6f1ff,
    accent: 0x000000,
    unlockScore: 60000,
  },
];
