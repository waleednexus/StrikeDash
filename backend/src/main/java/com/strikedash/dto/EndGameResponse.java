package com.strikedash.dto;

import com.strikedash.model.EnvironmentManager.EnvironmentTheme;

public class EndGameResponse {
    private String sessionId;
    private String playerName;
    private String difficulty;
    private int finalScore;
    private int bestScore;
    private int obstaclesPassed;
    private String collidedObstacleType;
    private EnvironmentTheme environmentReached;
    private boolean newBestScore;

    public EndGameResponse(
            String sessionId,
            String playerName,
            String difficulty,
            int finalScore,
            int bestScore,
            int obstaclesPassed,
            String collidedObstacleType,
            EnvironmentTheme environmentReached,
            boolean newBestScore
    ) {
        this.sessionId = sessionId;
        this.playerName = playerName;
        this.difficulty = difficulty;
        this.finalScore = finalScore;
        this.bestScore = bestScore;
        this.obstaclesPassed = obstaclesPassed;
        this.collidedObstacleType = collidedObstacleType;
        this.environmentReached = environmentReached;
        this.newBestScore = newBestScore;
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

    public int getFinalScore() {
        return finalScore;
    }

    public int getBestScore() {
        return bestScore;
    }

    public int getObstaclesPassed() {
        return obstaclesPassed;
    }

    public String getCollidedObstacleType() {
        return collidedObstacleType;
    }

    public EnvironmentTheme getEnvironmentReached() {
        return environmentReached;
    }

    public boolean isNewBestScore() {
        return newBestScore;
    }
}
