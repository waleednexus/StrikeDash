package com.strikedash.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

/**
 * Holds configurable settings for StrikeDash, including dynamic environment score thresholds.
 */
@Configuration
public class GameConfig {

    @Value("${strikedash.game.title:STRIKEDASH}")
    private String gameTitle;

    @Value("${strikedash.game.tagline:RUN THE CITY. BEAT THE SYSTEM.}")
    private String tagline;

    @Value("${strikedash.environment.cyber-world-threshold:100}")
    private int cyberWorldThreshold;

    @Value("${strikedash.environment.lava-dimension-threshold:200}")
    private int lavaDimensionThreshold;

    @Value("${strikedash.environment.cosmic-galaxy-threshold:300}")
    private int cosmicGalaxyThreshold;

    @Value("${strikedash.cors.allowed-origins:http://localhost:3000,http://127.0.0.1:3000}")
    private String allowedOrigins;

    public GameConfig() {
    }

    public GameConfig(int cyberWorldThreshold, int lavaDimensionThreshold, int cosmicGalaxyThreshold) {
        this.gameTitle = "STRIKEDASH";
        this.tagline = "RUN THE CITY. BEAT THE SYSTEM.";
        setEnvironmentThresholds(cyberWorldThreshold, lavaDimensionThreshold, cosmicGalaxyThreshold);
    }

    /**
     * Validates and sets strictly increasing environment score thresholds.
     */
    public void setEnvironmentThresholds(int cyberWorldThreshold, int lavaDimensionThreshold, int cosmicGalaxyThreshold) {
        if (cyberWorldThreshold <= 0
                || lavaDimensionThreshold <= cyberWorldThreshold
                || cosmicGalaxyThreshold <= lavaDimensionThreshold) {
            throw new IllegalArgumentException("Environment thresholds must be positive and strictly ascending.");
        }
        this.cyberWorldThreshold = cyberWorldThreshold;
        this.lavaDimensionThreshold = lavaDimensionThreshold;
        this.cosmicGalaxyThreshold = cosmicGalaxyThreshold;
    }

    public String getGameTitle() {
        return gameTitle;
    }

    public String getTagline() {
        return tagline;
    }

    public int getCyberWorldThreshold() {
        return cyberWorldThreshold;
    }

    public int getLavaDimensionThreshold() {
        return lavaDimensionThreshold;
    }

    public int getCosmicGalaxyThreshold() {
        return cosmicGalaxyThreshold;
    }

    public String getAllowedOrigins() {
        return allowedOrigins;
    }
}
