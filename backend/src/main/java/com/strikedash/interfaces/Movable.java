package com.strikedash.interfaces;

/**
 * Abstraction for any entity that moves horizontally or vertically across the game world.
 * Demonstrates the Abstraction pillar of OOP.
 */
public interface Movable {

    /**
     * Advances the entity's position based on elapsed frame time.
     *
     * @param deltaTime elapsed time in seconds
     */
    void move(double deltaTime);

    /**
     * Returns the current horizontal movement speed.
     *
     * @return speed in pixels per second
     */
    double getSpeed();

    /**
     * Updates the movement speed with validation in implementing classes.
     *
     * @param speed non-negative speed in pixels per second
     */
    void setSpeed(double speed);
}
