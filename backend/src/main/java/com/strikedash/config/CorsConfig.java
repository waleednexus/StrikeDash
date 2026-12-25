package com.strikedash.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Configures CORS so the Next.js frontend can communicate with the Spring Boot REST API.
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    private final GameConfig gameConfig;

    public CorsConfig(GameConfig gameConfig) {
        this.gameConfig = gameConfig;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        String[] origins = gameConfig.getAllowedOrigins().split(",");
        registry.addMapping("/api/**")
                .allowedOriginPatterns(origins)
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*");
    }
}
