export const LEVELS = [12, 24, 48, 72, 144];

export const LEVEL_CONFIG = {
  12: {
    label: '12',
    name: 'Foundation',
    subtitle: 'Foundation District',
    color: '#4fc3f7',
    glowColor: 'rgba(79, 195, 247, 0.4)',
    darkColor: '#0277bd',
    description: 'The first layer of control. 12 hours of chosen discipline.',
    structureType: 'obelisk',
    gridPos: { col: 1, row: 6 },
  },
  24: {
    label: '24',
    name: 'Control',
    subtitle: 'Control District',
    color: '#ce93d8',
    glowColor: 'rgba(206, 147, 216, 0.4)',
    darkColor: '#7b1fa2',
    description: 'Deepening hold. 24 hours without deviation.',
    structureType: 'tower',
    gridPos: { col: 5, row: 4 },
  },
  48: {
    label: '48',
    name: 'Endurance',
    subtitle: 'Endurance District',
    color: '#ef9a9a',
    glowColor: 'rgba(239, 154, 154, 0.4)',
    darkColor: '#c62828',
    description: 'Where most stop. 48 hours, unbroken.',
    structureType: 'fortress',
    gridPos: { col: 9, row: 2 },
  },
  72: {
    label: '72',
    name: 'Threshold',
    subtitle: 'Threshold District',
    color: '#ffcc80',
    glowColor: 'rgba(255, 204, 128, 0.4)',
    darkColor: '#e65100',
    description: 'The edge of the known. 72 hours of pure will.',
    structureType: 'citadel',
    gridPos: { col: 3, row: 1 },
  },
  144: {
    label: '144',
    name: 'Apex',
    subtitle: 'Apex District',
    color: '#a5d6a7',
    glowColor: 'rgba(165, 214, 167, 0.4)',
    darkColor: '#1b5e20',
    description: 'The highest peak. 6 days of absolute dominion.',
    structureType: 'spire',
    gridPos: { col: 7, row: 0 },
  },
};

export const PROGRESSION = {
  UNPROVEN: { min: 0, max: 2, label: null, tier: 0 },
  THIRD_GATE: { min: 3, max: 5, label: 'Third Gate', tier: 1 },
  SIXTH_PATH: { min: 6, max: 8, label: 'Sixth Path', tier: 2 },
  NINTH_SEAL: { min: 9, max: Infinity, label: 'Ninth Seal', tier: 3 },
};

export function getProgression(cycles) {
  if (cycles >= 9) return PROGRESSION.NINTH_SEAL;
  if (cycles >= 6) return PROGRESSION.SIXTH_PATH;
  if (cycles >= 3) return PROGRESSION.THIRD_GATE;
  return PROGRESSION.UNPROVEN;
}

export function getIdentityLabel(level, cycles) {
  const prog = getProgression(cycles);
  if (!prog.label) return null;
  return `${prog.label} of ${level}`;
}

export function getStructureStage(cycles) {
  if (cycles >= 9) return 4; // Ninth Seal — dominant landmark
  if (cycles >= 6) return 3; // Sixth Path — expanding
  if (cycles >= 3) return 2; // Third Gate — stable
  if (cycles >= 1) return 1; // Unproven — faint
  return 0; // Empty
}

export function formatDuration(hours) {
  if (hours < 24) return `${hours}h`;
  const days = hours / 24;
  return days === Math.floor(days) ? `${days}d` : `${days.toFixed(1)}d`;
}

export function formatTimeRemaining(ms) {
  if (ms <= 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}
