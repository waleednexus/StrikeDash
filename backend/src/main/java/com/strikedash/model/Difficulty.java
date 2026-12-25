package com.strikedash.model;

/**
 * Encapsulates gameplay tuning parameters for each difficulty tier.
 */
public enum Difficulty {
    EASY(
            "Easy",
            340.0,
            620.0,
            1.4,
            340.0,
            520.0,
            0.75,
            660.0,
            1750.0,
            1.0
    ),
    MEDIUM(
            "Medium",
            430.0,
            780.0,
            1.9,
            250.0,
            410.0,
            1.0,
            690.0,
            1950.0,
            1.2
    ),
    HARD(
            "Hard",
            530.0,
            960.0,
            2.4,
            190.0,
            330.0,
            1.3,
            720.0,
            2150.0,
            1.5
    );

    private final String displayName;
    private final double baseSpeed;
    private final double maxSpeed;
    private final double speedIncrementPerPoint;
    private final double minObstacleGap;
    private final double maxObstacleGap;
    private final double spawnFrequency;
    private final double jumpForce;
    private final double gravity;
    private final double scoreMultiplier;

    Difficulty(
            String displayName,
            double baseSpeed,
            double maxSpeed,
            double speedIncrementPerPoint,
            double minObstacleGap,
            double maxObstacleGap,
            double spawnFrequency,
            double jumpForce,
            double gravity,
            double scoreMultiplier
    ) {
        this.displayName = displayName;
        this.baseSpeed = baseSpeed;
        this.maxSpeed = maxSpeed;
        this.speedIncrementPerPoint = speedIncrementPerPoint;
        this.minObstacleGap = minObstacleGap;
        this.maxObstacleGap = maxObstacleGap;
        this.spawnFrequency = spawnFrequency;
        this.jumpForce = jumpForce;
        this.gravity = gravity;
        this.scoreMultiplier = scoreMultiplier;
    }

    /**
     * Parses a difficulty label safely, throwing an IllegalArgumentException for invalid values.
     *
     * @param value difficulty name (e.g. "Easy", "MEDIUM", "hard")
     * @return matching Difficulty enum constant
     */
    public static Difficulty fromString(String value) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException("Difficulty must not be blank.");
        }
        String normalized = value.trim().toUpperCase();
        for (Difficulty difficulty : values()) {
            if (difficulty.name().equals(normalized)) {
                return difficulty;
            }
        }
        throw new IllegalArgumentException("Invalid difficulty: " + value + ". Allowed values: EASY, MEDIUM, HARD.");
    }

    public String getDisplayName() {
        return displayName;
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
}
