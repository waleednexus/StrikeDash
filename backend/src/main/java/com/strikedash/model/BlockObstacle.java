package com.strikedash.model;

/**
 * Solid futuristic cyber-barrier block obstacle placed on the track.
 */
public class BlockObstacle extends Obstacle {

    private final boolean tallVariant;

    public BlockObstacle(double x, double groundY, double speed, boolean tallVariant) {
        super(
                tallVariant ? "Cyber Monolith" : "Cyber Block",
                x,
                groundY - (tallVariant ? 62.0 : 42.0),
                42.0,
                tallVariant ? 62.0 : 42.0,
                speed,
                tallVariant ? 15 : 10
        );
        this.tallVariant = tallVariant;
    }

    @Override
    public void update(double deltaTime) {
        move(deltaTime);
    }

    @Override
    public String getObjectType() {
        return "BLOCK";
    }

    @Override
    public String getBehaviorDescription() {
        return "Solid rectangular barrier requiring full jump clearance.";
    }

    public boolean isTallVariant() {
        return tallVariant;
    }
}
