package com.strikedash.interfaces;

/**
 * Abstraction for any game entity capable of jumping.
 * Demonstrates the Abstraction pillar of OOP.
 */
public interface Jumpable {

    /**
     * Initiates a jump if the entity is currently allowed to jump.
     */
    void jump();

    /**
     * Checks whether the entity is currently airborne in a jump.
     *
     * @return true if currently jumping, false if grounded
     */
    boolean isJumping();

    /**
     * Returns the upward vertical impulse applied when jumping.
     *
     * @return jump force magnitude
     */
    double getJumpForce();
}
