package com.strikedash.model;

/**
 * Manages player scoring with strict Encapsulation and Method Overloading (Polymorphism).
 */
public class ScoreManager {

    private int currentScore;
    private int bestScore;
    private final int initialBestScore;
    private int obstaclesPassed;
    private final double difficultyMultiplier;

    public ScoreManager(int initialBestScore, double difficultyMultiplier) {
        if (initialBestScore < 0) {
            throw new IllegalArgumentException("Best score cannot be negative.");
        }
        if (difficultyMultiplier <= 0) {
            throw new IllegalArgumentException("Difficulty multiplier must be positive.");
        }
        this.currentScore = 0;
        this.initialBestScore = initialBestScore;
        this.bestScore = initialBestScore;
        this.obstaclesPassed = 0;
        this.difficultyMultiplier = difficultyMultiplier;
    }

    /**
     * Overloaded method #1: adds raw points to the current score.
     */
    public int addScore(int points) {
        if (points < 0) {
            throw new IllegalArgumentException("Points added cannot be negative.");
        }
        this.currentScore += points;
        if (this.currentScore > this.bestScore) {
            this.bestScore = this.currentScore;
        }
        return this.currentScore;
    }

    /**
     * Overloaded method #2: adds points scaled by a custom bonus multiplier.
     */
    public int addScore(int points, double bonusMultiplier) {
        if (bonusMultiplier < 0) {
            throw new IllegalArgumentException("Bonus multiplier cannot be negative.");
        }
        int calculated = (int) Math.round(points * bonusMultiplier);
        return addScore(calculated);
    }

    /**
     * Overloaded method #3: awards points from a cleared Obstacle polymorphically.
     */
    public int addScore(Obstacle obstacle) {
        if (obstacle == null) {
            throw new IllegalArgumentException("Obstacle cannot be null.");
        }
        if (obstacle.isPassed()) {
            return this.currentScore;
        }
        obstacle.markPassed();
        this.obstaclesPassed++;
        return addScore(obstacle.getPointsValue(), difficultyMultiplier);
    }

    /**
     * Synchronizes a client-verified delta of obstacles cleared and points earned.
     */
    public void recordClearedObstacle(int points) {
        this.obstaclesPassed++;
        addScore(points);
    }

    public void resetCurrentRun() {
        this.currentScore = 0;
        this.obstaclesPassed = 0;
    }

    public int getCurrentScore() {
        return currentScore;
    }

    public int getBestScore() {
        return bestScore;
    }

    public int getInitialBestScore() {
        return initialBestScore;
    }

    public boolean isNewBestScore() {
        return currentScore > 0 && currentScore > initialBestScore;
    }

    public int getObstaclesPassed() {
        return obstaclesPassed;
    }

    public double getDifficultyMultiplier() {
        return difficultyMultiplier;
    }
}
