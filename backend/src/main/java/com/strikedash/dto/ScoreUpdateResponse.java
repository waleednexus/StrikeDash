package com.strikedash.dto;

import com.strikedash.model.EnvironmentManager.EnvironmentTheme;

public class ScoreUpdateResponse {
    private String sessionId;
    private int currentScore;
    private int bestScore;
    private int obstaclesPassed;
    private double currentSpeed;
    private boolean environmentChanged;
    private EnvironmentTheme environment;

    public ScoreUpdateResponse(
            String sessionId,
            int currentScore,
            int bestScore,
            int obstaclesPassed,
            double currentSpeed,
            boolean environmentChanged,
            EnvironmentTheme environment
    ) {
        this.sessionId = sessionId;
        this.currentScore = currentScore;
        this.bestScore = bestScore;
        this.obstaclesPassed = obstaclesPassed;
        this.currentSpeed = currentSpeed;
        this.environmentChanged = environmentChanged;
        this.environment = environment;
    }

    public String getSessionId() {
        return sessionId;
    }

    public int getCurrentScore() {
        return currentScore;
    }

    public int getBestScore() {
        return bestScore;
    }

    public int getObstaclesPassed() {
        return obstaclesPassed;
    }

    public double getCurrentSpeed() {
        return currentSpeed;
    }

    public boolean isEnvironmentChanged() {
        return environmentChanged;
    }

    public EnvironmentTheme getEnvironment() {
        return environment;
    }
}
