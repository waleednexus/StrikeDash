package com.strikedash.dto;

import com.strikedash.model.EnvironmentManager.EnvironmentTheme;

import java.util.List;
import java.util.Map;

public class GameConfigResponse {
    private String title;
    private String tagline;
    private List<DifficultyPresetDto> difficulties;
    private List<EnvironmentTheme> environments;
    private Map<String, Integer> thresholds;

    public static class DifficultyPresetDto {
        private String id;
        private String displayName;
        private double baseSpeed;
        private double maxSpeed;
        private double speedIncrementPerPoint;
        private double minObstacleGap;
        private double maxObstacleGap;
        private double spawnFrequency;
        private double jumpForce;
        private double gravity;
        private double scoreMultiplier;

        public DifficultyPresetDto(
                String id,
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
            this.id = id;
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

        public String getId() {
            return id;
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

    public GameConfigResponse(
            String title,
            String tagline,
            List<DifficultyPresetDto> difficulties,
            List<EnvironmentTheme> environments,
            Map<String, Integer> thresholds
    ) {
        this.title = title;
        this.tagline = tagline;
        this.difficulties = difficulties;
        this.environments = environments;
        this.thresholds = thresholds;
    }

    public String getTitle() {
        return title;
    }

    public String getTagline() {
        return tagline;
    }

    public List<DifficultyPresetDto> getDifficulties() {
        return difficulties;
    }

    public List<EnvironmentTheme> getEnvironments() {
        return environments;
    }

    public Map<String, Integer> getThresholds() {
        return thresholds;
    }
}
