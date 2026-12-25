package com.strikedash.dto;

public class EndGameRequest {
    private String sessionId;
    private Integer finalScore;
    private String collidedObstacleType;

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public Integer getFinalScore() {
        return finalScore;
    }

    public void setFinalScore(Integer finalScore) {
        this.finalScore = finalScore;
    }

    public String getCollidedObstacleType() {
        return collidedObstacleType;
    }

    public void setCollidedObstacleType(String collidedObstacleType) {
        this.collidedObstacleType = collidedObstacleType;
    }
}
