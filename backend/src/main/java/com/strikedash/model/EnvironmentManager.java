package com.strikedash.model;

import com.strikedash.config.GameConfig;

import java.util.List;

/**
 * Determines the active futuristic environment based on configurable score thresholds.
 */
public class EnvironmentManager {

    public static class EnvironmentTheme {
        private final String code;
        private final String name;
        private final int minScore;
        private final Integer maxScore;
        private final String primaryColor;
        private final String secondaryColor;
        private final String accentColor;
        private final String description;

        public EnvironmentTheme(
                String code,
                String name,
                int minScore,
                Integer maxScore,
                String primaryColor,
                String secondaryColor,
                String accentColor,
                String description
        ) {
            this.code = code;
            this.name = name;
            this.minScore = minScore;
            this.maxScore = maxScore;
            this.primaryColor = primaryColor;
            this.secondaryColor = secondaryColor;
            this.accentColor = accentColor;
            this.description = description;
        }

        public String getCode() {
            return code;
        }

        public String getName() {
            return name;
        }

        public int getMinScore() {
            return minScore;
        }

        public Integer getMaxScore() {
            return maxScore;
        }

        public String getPrimaryColor() {
            return primaryColor;
        }

        public String getSecondaryColor() {
            return secondaryColor;
        }

        public String getAccentColor() {
            return accentColor;
        }

        public String getDescription() {
            return description;
        }
    }

    private final GameConfig config;

    public EnvironmentManager(GameConfig config) {
        this.config = config;
    }

    /**
     * Resolves the current environment for the given score using configurable thresholds.
     */
    public EnvironmentTheme determineEnvironment(int score) {
        int safeScore = Math.max(0, score);
        if (safeScore >= config.getCosmicGalaxyThreshold()) {
            return new EnvironmentTheme(
                    "COSMIC_GALAXY",
                    "Cosmic Galaxy",
                    config.getCosmicGalaxyThreshold(),
                    null,
                    "#090418",
                    "#9d4edd",
                    "#e0aaff",
                    "Deep space stars, glowing planets, and purple nebula clouds."
            );
        }
        if (safeScore >= config.getLavaDimensionThreshold()) {
            return new EnvironmentTheme(
                    "LAVA_DIMENSION",
                    "Lava Dimension",
                    config.getLavaDimensionThreshold(),
                    config.getCosmicGalaxyThreshold() - 1,
                    "#1a0605",
                    "#ff4500",
                    "#ff9e00",
                    "Volcanic futuristic spires and glowing molten magma channels."
            );
        }
        if (safeScore >= config.getCyberWorldThreshold()) {
            return new EnvironmentTheme(
                    "CYBER_WORLD",
                    "Cyber World",
                    config.getCyberWorldThreshold(),
                    config.getLavaDimensionThreshold() - 1,
                    "#031226",
                    "#00f5ff",
                    "#3b82f6",
                    "Digital vector grids and holographic data structures."
            );
        }
        return new EnvironmentTheme(
                "NEON_CITY",
                "Neon City",
                0,
                config.getCyberWorldThreshold() - 1,
                "#06091f",
                "#7c3aed",
                "#00d9ff",
                "Futuristic skyline bathed in neon blue and purple city lights."
        );
    }

    public boolean hasEnvironmentChanged(int previousScore, int newScore) {
        return !determineEnvironment(previousScore).getCode()
                .equals(determineEnvironment(newScore).getCode());
    }

    public List<EnvironmentTheme> getAllEnvironments() {
        return List.of(
                determineEnvironment(0),
                determineEnvironment(config.getCyberWorldThreshold()),
                determineEnvironment(config.getLavaDimensionThreshold()),
                determineEnvironment(config.getCosmicGalaxyThreshold())
        );
    }
}
