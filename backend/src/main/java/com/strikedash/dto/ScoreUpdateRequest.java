package com.strikedash.dto;

public class ScoreUpdateRequest {
    private String sessionId;
    private int obstaclesCleared;
    private String obstacleType;

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public int getObstaclesCleared() {
        return obstaclesCleared;
    }

    public void setObstaclesCleared(int obstaclesCleared) {
        this.obstaclesCleared = obstaclesCleared;
    }

    public String getObstacleType() {
        return obstacleType;
    }

    public void setObstacleType(String obstacleType) {
        this.obstacleType = obstacleType;
    }
}
