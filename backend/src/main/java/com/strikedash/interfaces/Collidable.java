package com.strikedash.interfaces;

/**
 * Abstraction for entities that participate in axis-aligned bounding-box (AABB) collision detection.
 * Demonstrates the Abstraction pillar of OOP.
 */
public interface Collidable {

    /**
     * Checks whether this entity overlaps with another collidable entity.
     *
     * @param other another collidable object
     * @return true if hitboxes intersect, false otherwise
     */
    boolean collidesWith(Collidable other);

    double getHitboxX();

    double getHitboxY();

    double getHitboxWidth();

    double getHitboxHeight();
}
