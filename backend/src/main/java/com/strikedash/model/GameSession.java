package com.strikedash.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

/**
 * Encapsulates the state of a single StrikeDash gameplay session in memory.
 */
public class GameSession {

    private final String sessionId;
    private final Player player;
    private final Difficulty difficulty;
    private final ScoreManager scoreManager;
    private final EnvironmentManager environmentManager;
    private final List<Obstacle> obstacles;
    private final Instant startedAt;
    private Instant endedAt;
    private double currentSpeed;
    private boolean active;
    private boolean gameOver;
    private String currentEnvironmentCode;
    private String currentEnvironmentName;

    public GameSession(
            Player player,
            Difficulty difficulty,
            ScoreManager scoreManager,
            EnvironmentManager environmentManager
    ) {
        this.sessionId = UUID.randomUUID().toString();
        this.player = player;
        this.difficulty = difficulty;
        this.scoreManager = scoreManager;
        this.environmentManager = environmentManager;
        this.obstacles = new ArrayList<>();
        this.startedAt = Instant.now();
        this.currentSpeed = difficulty.getBaseSpeed();
        this.active = true;
        this.gameOver = false;
        EnvironmentManager.EnvironmentTheme initialTheme = environmentManager.determineEnvironment(0);
        this.currentEnvironmentCode = initialTheme.getCode();
        this.currentEnvironmentName = initialTheme.getName();
    }

    public void addObstacle(Obstacle obstacle) {
        if (obstacle != null) {
            this.obstacles.add(obstacle);
        }
    }

    public void updateEnvironmentAndSpeed(double updatedSpeed) {
        this.currentSpeed = updatedSpeed;
        EnvironmentManager.EnvironmentTheme theme =
                environmentManager.determineEnvironment(scoreManager.getCurrentScore());
        this.currentEnvironmentCode = theme.getCode();
        this.currentEnvironmentName = theme.getName();
    }

    public void endSession() {
        this.active = false;
        this.gameOver = true;
        this.endedAt = Instant.now();
        this.player.triggerGameOver();
    }

    public String getSessionId() {
        return sessionId;
    }

    public Player getPlayer() {
        return player;
    }

    public Difficulty getDifficulty() {
        return difficulty;
    }

    public ScoreManager getScoreManager() {
        return scoreManager;
    }

    public EnvironmentManager getEnvironmentManager() {
        return environmentManager;
    }

    public List<Obstacle> getObstacles() {
        return Collections.unmodifiableList(obstacles);
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public Instant getEndedAt() {
        return endedAt;
    }

    public double getCurrentSpeed() {
        return currentSpeed;
    }

    public boolean isActive() {
        return active;
    }

    public boolean isGameOver() {
        return gameOver;
    }

    public String getCurrentEnvironmentCode() {
        return currentEnvironmentCode;
    }

    public String getCurrentEnvironmentName() {
        return currentEnvironmentName;
    }
}
