import {
  DIFFICULTY_PACING,
  ENVIRONMENT_ROTATION_CODES,
  ENVIRONMENT_ROTATION_INTERVAL_SECONDS,
  ENVIRONMENT_TRANSITION_SECONDS,
  GROUND_Y,
  PLAYER_HEIGHT,
  PLAYER_START_X,
  PLAYER_WIDTH,
  RUNNER_GRAVITY,
  RUNNER_JUMP_FORCE,
  WORLD_WIDTH,
} from "./constants.js";
import { drawPlayerCharacter } from "./characterRenderer.js";
import { drawEnvironment } from "./environmentRenderer.js";
import { drawObstacle } from "./obstacleRenderer.js";
import { ParticleSystem } from "./particleSystem.js";
import { soundManager } from "./audio.js";

export class RunnerEngine {
  constructor(sessionConfig, random = Math.random) {
    this.session = sessionConfig;
    this.particles = new ParticleSystem();
    this.random = random;
    const difficulty = String(sessionConfig.difficulty || "MEDIUM").toUpperCase();
    this.pacing = DIFFICULTY_PACING[difficulty] || DIFFICULTY_PACING.MEDIUM;

    this.player = {
      x: PLAYER_START_X,
      y: GROUND_Y - PLAYER_HEIGHT,
      width: PLAYER_WIDTH,
      height: PLAYER_HEIGHT,
      groundY: GROUND_Y,
      velocityY: 0,
      jumpForce: RUNNER_JUMP_FORCE,
      gravity: RUNNER_GRAVITY,
      jumping: false,
      animationState: "RUNNING",
      landingTimer: 0,
      animTime: 0,
    };

    this.baseSpeed = sessionConfig.baseSpeed || 430;
    this.maxSpeed = Math.min(
      sessionConfig.maxSpeed || 780,
      this.pacing.maxSpeed
    );
    this.speed = Math.min(
      this.maxSpeed,
      sessionConfig.currentSpeed || this.baseSpeed
    );
    this.speedIncrement =
      (sessionConfig.speedIncrementPerPoint || 1.9) *
      this.pacing.speedProgressionMultiplier;
    this.scoreMultiplier = sessionConfig.scoreMultiplier || 1.0;

    this.obstacles = [];
    this.nextSpawnTime = this.pacing.minGapSeconds;
    this.timeSinceLastSpawn = 0;
    this.needsRecoveryGap = false;
    this.scrollX = 0;
    this.elapsedTime = 0;
    this.nextEnvironmentAt = ENVIRONMENT_ROTATION_INTERVAL_SECONDS;
    this.score = sessionConfig.currentScore || 0;
    this.bestScore = sessionConfig.bestScore || 0;
    this.isGameOver = false;
    this.isPaused = false;

    const initialEnvironment = ENVIRONMENT_ROTATION_CODES.includes(
      sessionConfig.environment?.code
    )
      ? sessionConfig.environment.code
      : ENVIRONMENT_ROTATION_CODES[0];
    this.prevEnvCode = initialEnvironment;
    this.targetEnvCode = this.prevEnvCode;
    this.envBlend = 1;
    this.footstepTimer = 0;
    this.shakeTimer = 0;
  }

  jump() {
    if (this.isGameOver || this.isPaused) return;
    if (!this.player.jumping) {
      this.player.velocityY = -this.player.jumpForce;
      this.player.jumping = true;
      this.player.animationState = "JUMPING";
      this.particles.emit(this.player.x + 16, GROUND_Y - 2, 5, "#F2F2F2", {
        minVx: -140,
        maxVx: -20,
        minVy: -95,
        maxVy: -10,
      });
      this.particles.emitRing(this.player.x + 20, GROUND_Y + 2, "#E32636");
      soundManager.playJump();
    }
  }

  setPaused(paused) {
    this.isPaused = Boolean(paused);
  }

  applyBackendProgress({ currentScore, bestScore }) {
    if (typeof currentScore === "number" && currentScore >= this.score) {
      this.score = currentScore;
    }
    if (typeof bestScore === "number") {
      this.bestScore = Math.max(this.bestScore, bestScore);
    }
    if (typeof currentScore === "number" && currentScore >= 0) {
      this.speed = Math.min(
        this.maxSpeed,
        this.baseSpeed + this.score * this.speedIncrement
      );
    }
  }

  triggerEnvironmentTransition(nextCode) {
    if (nextCode === this.targetEnvCode) return;
    this.prevEnvCode = this.targetEnvCode;
    this.targetEnvCode = nextCode;
    this.envBlend = 0;
    soundManager.playEnvironmentUnlock();
  }

  spawnObstacle() {
    const previousWasDifficult = this.needsRecoveryGap;
    const roll = this.random();
    const spawnX = WORLD_WIDTH + 40;
    let type;

    if (previousWasDifficult) {
      type = roll < 0.5 ? "LASER" : "ENERGY_BARRIER";
    } else if (roll < 0.34) {
      type = "LASER";
    } else if (roll < 0.62) {
      type = "ENERGY_BARRIER";
    } else if (roll < 0.82) {
      type = "ROAD_OBSTACLE";
    } else {
      type = "DRONE";
    }

    let obstacle;

    if (type === "LASER") {
      obstacle = {
        type: "LASER",
        x: spawnX,
        y: GROUND_Y - 42,
        width: 34,
        height: 42,
        pointsValue: 10,
        passed: false,
      };
    } else if (type === "ENERGY_BARRIER") {
      obstacle = {
        type: "ENERGY_BARRIER",
        x: spawnX,
        y: GROUND_Y - 44,
        width: 40,
        height: 44,
        pointsValue: 10,
        passed: false,
      };
    } else if (type === "ROAD_OBSTACLE") {
      obstacle = {
        type: "ROAD_OBSTACLE",
        x: spawnX,
        y: GROUND_Y - 58,
        width: 42,
        height: 58,
        pointsValue: 15,
        passed: false,
      };
    } else {
      obstacle = {
        type: "DRONE",
        x: spawnX,
        baseY: GROUND_Y - 110,
        y: GROUND_Y - 110,
        width: 46,
        height: 26,
        pointsValue: 20,
        passed: false,
        phase: this.random() * Math.PI * 2,
      };
    }

    this.obstacles.push(obstacle);
    this.needsRecoveryGap = type === "ROAD_OBSTACLE" || type === "DRONE";
    this.nextSpawnTime = this.needsRecoveryGap
      ? this.pacing.recoveryGapSeconds
      : this.pacing.minGapSeconds +
        this.random() *
          (this.pacing.maxGapSeconds - this.pacing.minGapSeconds);
    this.timeSinceLastSpawn = 0;
  }

  getPlayerHitbox() {
    return {
      x: this.player.x + 8,
      y: this.player.y + 6,
      width: this.player.width - 16,
      height: this.player.height - 8,
    };
  }

  getObstacleHitbox(ob) {
    if (ob.type === "LASER" || ob.type === "SPIKE") {
      return {
        x: ob.x + 8,
        y: ob.y + 6,
        width: ob.width - 16,
        height: ob.height - 6,
      };
    }
    return {
      x: ob.x + 4,
      y: ob.y + 4,
      width: ob.width - 8,
      height: ob.height - 6,
    };
  }

  intersects(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  update(dt, callbacks = {}) {
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    if (this.isPaused || this.isGameOver) {
      this.particles.update(dt * 0.6);
      return;
    }

    const clampedDt = Math.min(dt, 0.05);
    this.elapsedTime += clampedDt;
    this.player.animTime += clampedDt;
    this.scrollX += this.speed * clampedDt;

    if (this.elapsedTime + 1e-8 >= this.nextEnvironmentAt) {
      this.nextEnvironmentAt += ENVIRONMENT_ROTATION_INTERVAL_SECONDS;
      const currentIndex = ENVIRONMENT_ROTATION_CODES.indexOf(this.targetEnvCode);
      const nextIndex = (currentIndex + 1) % ENVIRONMENT_ROTATION_CODES.length;
      const nextCode = ENVIRONMENT_ROTATION_CODES[nextIndex];
      this.triggerEnvironmentTransition(nextCode);
      callbacks.onEnvironmentChanged?.({ environmentCode: nextCode });
    }

    if (this.envBlend < 1) {
      this.envBlend = Math.min(
        1,
        this.envBlend + clampedDt / ENVIRONMENT_TRANSITION_SECONDS
      );
    }

    // Player Jump & Gravity Physics
    if (this.player.jumping) {
      this.player.velocityY += this.player.gravity * clampedDt;
      this.player.y += this.player.velocityY * clampedDt;
      const floorTop = GROUND_Y - this.player.height;
      if (this.player.y >= floorTop) {
        this.player.y = floorTop;
        this.player.velocityY = 0;
        this.player.jumping = false;
        this.player.animationState = "LANDING";
        this.player.landingTimer = 0.11;
        this.particles.emit(this.player.x + 20, GROUND_Y - 2, 4, "#F2F2F2", {
          minVx: -135,
          maxVx: 45,
          minVy: -85,
          maxVy: -15,
        });
        this.particles.emitRing(this.player.x + 20, GROUND_Y + 2, "#E32636");
        soundManager.playLanding();
      }
    } else if (this.player.landingTimer > 0) {
      this.player.landingTimer -= clampedDt;
      if (this.player.landingTimer <= 0) {
        this.player.animationState = "RUNNING";
      }
    } else {
      this.player.animationState = "RUNNING";
      this.footstepTimer += clampedDt;
      if (this.footstepTimer > 0.16) {
        this.footstepTimer = 0;
        this.particles.emit(this.player.x + 10, GROUND_Y - 2, 1, "#F2F2F2", {
          minVx: -100,
          maxVx: -30,
          minVy: -35,
          maxVy: -5,
          minSize: 1,
          maxSize: 1.8,
          life: 0.18,
        });
      }
    }

    // Time-based gaps preserve reaction windows as game speed increases.
    this.timeSinceLastSpawn += clampedDt;
    if (this.timeSinceLastSpawn >= this.nextSpawnTime) {
      this.spawnObstacle();
    }

    // Move obstacles & check scoring / collisions
    const pBox = this.getPlayerHitbox();
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const ob = this.obstacles[i];
      ob.x -= this.speed * clampedDt;
      if (ob.type === "DRONE" || ob.type === "FLYING") {
        ob.y = ob.baseY + Math.sin(this.elapsedTime * 4.2 + ob.phase) * 18;
      }

      if (!ob.passed && ob.x + ob.width < this.player.x) {
        ob.passed = true;
        const pts = Math.round(ob.pointsValue * this.scoreMultiplier);
        this.score += pts;
        this.bestScore = Math.max(this.bestScore, this.score);
        this.speed = Math.min(
        this.maxSpeed,
        this.baseSpeed + this.score * this.speedIncrement
        );

        soundManager.playScore();
        callbacks.onObstacleCleared?.({
          obstacleType: ob.type,
          localScore: this.score,
          localBest: this.bestScore,
        });
      }

      if (this.intersects(pBox, this.getObstacleHitbox(ob))) {
        this.isGameOver = true;
        this.shakeTimer = 0.24;
        this.player.animationState = "GAME_OVER";
        this.particles.emit(
          this.player.x + this.player.width / 2,
          this.player.y + this.player.height / 2,
          10,
          "#E32636",
          { minVx: -240, maxVx: 190, minVy: -240, maxVy: 90, life: 0.65 }
        );
        this.particles.emitRing(
          this.player.x + this.player.width / 2,
          this.player.y + this.player.height / 2,
          "#A30F20"
        );
        soundManager.playCollision();
        setTimeout(() => soundManager.playGameOver(), 110);
        callbacks.onCollision?.({
          finalScore: this.score,
          collidedObstacleType: ob.type,
        });
        break;
      }

      if (ob.x + ob.width < -60) {
        this.obstacles.splice(i, 1);
      }
    }

    this.particles.update(clampedDt);
  }

  render(ctx) {
    ctx.save();
    if (this.shakeTimer > 0) {
      const mag = (this.shakeTimer / 0.24) * 7;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    const palette = drawEnvironment(
      ctx,
      this.scrollX,
      this.elapsedTime,
      this.prevEnvCode,
      this.targetEnvCode,
      this.envBlend
    );

    this.particles.draw(ctx);

    for (const ob of this.obstacles) {
      drawObstacle(ctx, ob, palette, this.elapsedTime);
    }

    drawPlayerCharacter(ctx, this.player, palette.primary);
    ctx.restore();
  }
}
