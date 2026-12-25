export const WORLD_WIDTH = 960;
export const WORLD_HEIGHT = 540;
export const GROUND_Y = 446;

export const PLAYER_START_X = 225; // Left-third runner anchor for clear lookahead
export const PLAYER_WIDTH = 40;
export const PLAYER_HEIGHT = 62;
export const RUNNER_JUMP_FORCE = 610;
export const RUNNER_GRAVITY = 2350;

export const DIFFICULTY_PACING = {
  EASY: {
    minGapSeconds: 1.55,
    maxGapSeconds: 1.95,
    recoveryGapSeconds: 2,
    maxSpeed: 620,
    speedProgressionMultiplier: 0.7,
  },
  MEDIUM: {
    minGapSeconds: 1.2,
    maxGapSeconds: 1.6,
    recoveryGapSeconds: 1.8,
    maxSpeed: 760,
    speedProgressionMultiplier: 0.65,
  },
  HARD: {
    minGapSeconds: 1,
    maxGapSeconds: 1.35,
    recoveryGapSeconds: 1.65,
    maxSpeed: 860,
    speedProgressionMultiplier: 0.6,
  },
};

export const DEFAULT_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api/game";

export const ENVIRONMENT_ROTATION_CODES = [
  "NEON_CITY",
  "CYBER_WORLD",
  "LAVA_DIMENSION",
  "COSMIC_GALAXY",
];
export const ENVIRONMENT_ROTATION_INTERVAL_SECONDS = 12;
export const ENVIRONMENT_TRANSITION_SECONDS = 4;

export const ENVIRONMENT_PALETTES = {
  NEON_CITY: {
    code: "NEON_CITY",
    name: "Midnight District",
    skyTop: "#090909",
    skyBottom: "#151515",
    horizonGlow: "#e32636",
    primary: "#e32636",
    secondary: "#a30f20",
    magenta: "#e32636",
    groundTop: "#222222",
    groundBottom: "#090909",
    roadStripe: "#f2f2f2",
    rainColor: "rgba(242, 242, 242, 0.08)",
  },
  CYBER_WORLD: {
    code: "CYBER_WORLD",
    name: "East District",
    skyTop: "#090909",
    skyBottom: "#151515",
    horizonGlow: "#a30f20",
    primary: "#e32636",
    secondary: "#a30f20",
    magenta: "#e32636",
    groundTop: "#222222",
    groundBottom: "#090909",
    roadStripe: "#f2f2f2",
    rainColor: "rgba(242, 242, 242, 0.08)",
  },
  LAVA_DIMENSION: {
    code: "LAVA_DIMENSION",
    name: "Industrial Mile",
    skyTop: "#090909",
    skyBottom: "#151515",
    horizonGlow: "#e32636",
    primary: "#e32636",
    secondary: "#a30f20",
    magenta: "#e32636",
    groundTop: "#222222",
    groundBottom: "#090909",
    roadStripe: "#f2f2f2",
    rainColor: "rgba(242, 242, 242, 0.08)",
  },
  COSMIC_GALAXY: {
    code: "COSMIC_GALAXY",
    name: "Overpass",
    skyTop: "#090909",
    skyBottom: "#151515",
    horizonGlow: "#a30f20",
    primary: "#e32636",
    secondary: "#a30f20",
    magenta: "#e32636",
    groundTop: "#222222",
    groundBottom: "#090909",
    roadStripe: "#f2f2f2",
    rainColor: "rgba(242, 242, 242, 0.08)",
  },
};
