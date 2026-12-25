import assert from "node:assert/strict";
import { RunnerEngine } from "./runnerEngine.js";
import {
  DIFFICULTY_PACING,
  ENVIRONMENT_ROTATION_INTERVAL_SECONDS,
  GROUND_Y,
  PLAYER_HEIGHT,
  RUNNER_GRAVITY,
  RUNNER_JUMP_FORCE,
} from "./constants.js";

const mockSession = {
  sessionId: "test-session",
  playerName: "Kai",
  difficulty: "MEDIUM",
  currentScore: 0,
  bestScore: 0,
  baseSpeed: 430,
  maxSpeed: 780,
  speedIncrementPerPoint: 1.9,
  minObstacleGap: 250,
  maxObstacleGap: 410,
  jumpForce: 690,
  gravity: 1950,
  scoreMultiplier: 1.2,
  environment: { code: "NEON_CITY", name: "Neon City" },
};

// 1. Repeated jumps have a controlled arc and land promptly.
const engine = new RunnerEngine(mockSession);
engine.nextSpawnTime = Number.POSITIVE_INFINITY;
assert.equal(engine.player.animationState, "RUNNING");
assert.equal(engine.player.jumpForce, RUNNER_JUMP_FORCE);
assert.equal(engine.player.gravity, RUNNER_GRAVITY);
for (let run = 0; run < 4; run += 1) {
  const startingY = engine.player.y;
  let peakY = startingY;
  let frames = 0;
  engine.jump();
  assert.equal(engine.player.jumping, true);
  assert.equal(engine.player.animationState, "JUMPING");

  while (engine.player.jumping && frames < 80) {
    engine.update(0.01);
    peakY = Math.min(peakY, engine.player.y);
    frames += 1;
  }

  const flightTime = frames * 0.01;
  const jumpHeight = startingY - peakY;
  assert.ok(flightTime >= 0.47 && flightTime <= 0.56);
  assert.ok(jumpHeight >= 70 && jumpHeight <= 90);
  assert.equal(engine.player.jumping, false);
  assert.equal(engine.player.y, GROUND_Y - PLAYER_HEIGHT);
}

// 2. Difficulty tiers have increasing reaction windows, safe recovery spacing,
// and a bounded speed curve even when the backend reports a larger speed.
for (const [difficulty, pacing] of Object.entries(DIFFICULTY_PACING)) {
  const pacingEngine = new RunnerEngine(
    { ...mockSession, difficulty },
    () => 0.5
  );
  assert.equal(pacingEngine.nextSpawnTime, pacing.minGapSeconds);
  pacingEngine.speed = pacingEngine.maxSpeed;
  pacingEngine.timeSinceLastSpawn = pacingEngine.nextSpawnTime - 0.05;
  pacingEngine.update(0.05);
  assert.equal(pacingEngine.obstacles.length, 1);
  assert.ok(
    pacingEngine.nextSpawnTime >= pacing.minGapSeconds &&
      pacingEngine.nextSpawnTime <= pacing.maxGapSeconds
  );
  pacingEngine.applyBackendProgress({
    currentScore: 100000,
    bestScore: 100000,
    currentSpeed: 100000,
  });
  assert.equal(pacingEngine.speed, pacingEngine.maxSpeed);
}

const randomSequence = [0.99, 0.5, 0.5, 0.99, 0.25, 0.5];
const recoveryEngine = new RunnerEngine(
  { ...mockSession, difficulty: "HARD", baseSpeed: 530 },
  () => randomSequence.shift() ?? 0.5
);
recoveryEngine.spawnObstacle();
assert.equal(recoveryEngine.obstacles[0].type, "DRONE");
assert.equal(recoveryEngine.nextSpawnTime, DIFFICULTY_PACING.HARD.recoveryGapSeconds);
recoveryEngine.spawnObstacle();
assert.ok(!["ROAD_OBSTACLE", "DRONE"].includes(recoveryEngine.obstacles[1].type));

for (const [difficulty, baseSpeed, maxSpeed] of [
  ["EASY", 340, 620],
  ["MEDIUM", 430, 780],
  ["HARD", 530, 960],
]) {
  let seed = 41;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const longRunEngine = new RunnerEngine(
    { ...mockSession, difficulty, baseSpeed, maxSpeed },
    random
  );
  const jumpedObstacles = new WeakSet();
  for (let frame = 0; frame < 3600 && !longRunEngine.isGameOver; frame += 1) {
    for (const obstacle of longRunEngine.obstacles) {
      if (
        obstacle.type !== "DRONE" &&
        obstacle.x <=
          longRunEngine.player.x + longRunEngine.speed * 0.26 &&
        !jumpedObstacles.has(obstacle)
      ) {
        longRunEngine.jump();
        jumpedObstacles.add(obstacle);
        break;
      }
    }
    longRunEngine.update(0.05);
  }
  assert.equal(
    longRunEngine.isGameOver,
    false,
    `${difficulty} should remain survivable through a three-minute run`
  );
  assert.ok(Math.abs(longRunEngine.elapsedTime - 180) < 1e-8);
  assert.equal(longRunEngine.speed, longRunEngine.maxSpeed);
}

// 3. Obstacle pass awards score & collision triggers gameOver
const passEngine = new RunnerEngine(mockSession);
passEngine.obstacles.push({
  type: "LASER",
  x: passEngine.player.x - 45,
  y: GROUND_Y - 42,
  width: 34,
  height: 42,
  pointsValue: 10,
  passed: false,
});
let clearedCalled = false;
passEngine.update(0.016, {
  onObstacleCleared: () => {
    clearedCalled = true;
  },
});
assert.equal(clearedCalled, true);
assert.equal(passEngine.score, 12);

const hitEngine = new RunnerEngine(mockSession);
hitEngine.obstacles.push({
  type: "DRONE",
  x: hitEngine.player.x + 10,
  baseY: hitEngine.player.y + 8,
  y: hitEngine.player.y + 8,
  width: 46,
  height: 26,
  pointsValue: 20,
  passed: false,
  phase: 0,
});
let collidedType = null;
hitEngine.update(0.016, {
  onCollision: ({ collidedObstacleType }) => {
    collidedType = collidedObstacleType;
  },
});
assert.equal(hitEngine.isGameOver, true);
assert.equal(hitEngine.player.animationState, "GAME_OVER");
assert.equal(collidedType, "DRONE");

// 4. Background rotation follows active play time, not score or backend updates.
const timedEngine = new RunnerEngine(mockSession);
timedEngine.nextSpawnTime = Number.POSITIVE_INFINITY;
let changedEnvironment = null;
const framesBeforeRotation =
  Math.round(ENVIRONMENT_ROTATION_INTERVAL_SECONDS / 0.05) - 1;
for (let frame = 0; frame < framesBeforeRotation; frame += 1) {
  timedEngine.update(0.05, {
    onEnvironmentChanged: ({ environmentCode }) => {
      changedEnvironment = environmentCode;
    },
  });
}
assert.equal(timedEngine.targetEnvCode, "NEON_CITY");
timedEngine.applyBackendProgress({
  currentScore: 300,
  bestScore: 300,
  currentSpeed: timedEngine.speed,
  environment: { code: "COSMIC_GALAXY" },
});
assert.equal(timedEngine.targetEnvCode, "NEON_CITY");
const scoreBeforeRotation = timedEngine.score;
const speedBeforeRotation = timedEngine.speed;

timedEngine.setPaused(true);
timedEngine.update(1);
assert.ok(
  Math.abs(
    timedEngine.elapsedTime -
      (ENVIRONMENT_ROTATION_INTERVAL_SECONDS - 0.05)
  ) < 1e-8
);
timedEngine.setPaused(false);
timedEngine.update(0.05, {
  onEnvironmentChanged: ({ environmentCode }) => {
    changedEnvironment = environmentCode;
  },
});
assert.equal(changedEnvironment, "CYBER_WORLD");
assert.equal(timedEngine.targetEnvCode, "CYBER_WORLD");
assert.equal(timedEngine.score, scoreBeforeRotation);
assert.equal(timedEngine.speed, speedBeforeRotation);
assert.ok(timedEngine.envBlend > 0 && timedEngine.envBlend < 1);

const transitionProgress = timedEngine.envBlend;
timedEngine.setPaused(true);
timedEngine.update(0.05);
assert.equal(timedEngine.envBlend, transitionProgress);
timedEngine.setPaused(false);
timedEngine.isGameOver = true;
timedEngine.update(0.05);
assert.ok(
  Math.abs(timedEngine.elapsedTime - ENVIRONMENT_ROTATION_INTERVAL_SECONDS) <
    1e-8
);
assert.equal(timedEngine.envBlend, transitionProgress);

console.log("RunnerEngine physics, scoring, collision, and timed environment checks passed.");
