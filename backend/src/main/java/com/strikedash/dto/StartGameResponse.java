package com.strikedash.dto;

import com.strikedash.model.EnvironmentManager.EnvironmentTheme;

public class StartGameResponse {
    private String sessionId;
    private String playerName;
    private String difficulty;
    private int currentScore;
    private int bestScore;
    private double baseSpeed;
    private double maxSpeed;
    private double speedIncrementPerPoint;
    private double minObstacleGap;
    private double maxObstacleGap;
    private double spawnFrequency;
    private double jumpForce;
    private double gravity;
    private double scoreMultiplier;
    private EnvironmentTheme environment;

    public StartGameResponse(
            String sessionId,
            String playerName,
            String difficulty,
            int currentScore,
            int bestScore,
            double baseSpeed,
            double maxSpeed,
            double speedIncrementPerPoint,
            double minObstacleGap,
            double maxObstacleGap,
            double spawnFrequency,
            double jumpForce,
            double gravity,
            double scoreMultiplier,
            EnvironmentTheme environment
    ) {
        this.sessionId = sessionId;
        this.playerName = playerName;
        this.difficulty = difficulty;
        this.currentScore = currentScore;
        this.bestScore = bestScore;
        this.baseSpeed = baseSpeed;
        this.maxSpeed = maxSpeed;
        this.speedIncrementPerPoint = speedIncrementPerPoint;
        this.minObstacleGap = minObstacleGap;
        this.maxObstacleGap = maxObstacleGap;
        this.spawnFrequency = spawnFrequency;
        this.jumpForce = jumpForce;
        this.gravity = gravity;
        this.scoreMultiplier = scoreMultiplier;
        this.environment = environment;
    }

    public String getSessionId() {
        return sessionId;
    }

    public String getPlayerName() {
        return playerName;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public int getCurrentScore() {
        return currentScore;
    }

    public int getBestScore() {
        return bestScore;
    }

    public double getBaseSpeed() {
        return baseSpeed;
    }

    public double getMaxSpeed() {
        return maxSpeed;
    }

    public double getSpeedIncrementPerPoint() {
        return speedIncrementPerPoint;
    }

    public double getMinObstacleGap() {
        return minObstacleGap;
    }

    public double getMaxObstacleGap() {
        return maxObstacleGap;
    }

    public double getSpawnFrequency() {
        return spawnFrequency;
    }

    public double getJumpForce() {
        return jumpForce;
    }

    public double getGravity() {
        return gravity;
    }

    public double getScoreMultiplier() {
        return scoreMultiplier;
    }

    public EnvironmentTheme getEnvironment() {
        return environment;
    }
}
