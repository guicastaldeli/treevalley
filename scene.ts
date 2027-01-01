import * as tick from './tick.js';
import * as mesh from './mesh.js';
import * as user from './user.js';
import * as collision from './collision.js';
import { mat4, vec3 } from "gl-matrix";
import { Level } from './level.js';

let level: Level;

let loaded: boolean = false;

/**
 * Set
 */
export function set(): void {
    /*const boundary = new collision.BoundaryCollider(5.0);
    collision.addCollider(boundary);

    mesh.load(1, "cube");
    mesh.setPosition(1, 0.0, -2.5, -0.5);
    mesh.setColor(1, [0.3, 0.8, 0.5]);
    collision.set(1, collision.CollisionType.STATIC_COLLIDER);

    mesh.load(2, "cube");
    mesh.setPosition(2, 1.0, -2.5, -0.5);
    mesh.setColor(2, [0.3, 0.0, 1.0]);
    collision.set(2, collision.CollisionType.STATIC_COLLIDER);
    
    mesh.load(3, "cube");
    mesh.setPosition(3, 2.0, -2.5, -0.5);
    mesh.setColor(3, [0.5, 0.0, 0.3]);
    collision.set(3, collision.CollisionType.STATIC_COLLIDER);*/
}

/**
 * Update
 */
// Update
let angle = 0;
export function update(): void {
    /*angle+=0.01;
    mesh.setRotation(1, angle, 0, 0);
    mesh.setRotation(2, 0, angle, 0);
    mesh.setRotation(3, 0, 0, angle);
    */
    user.update();
}

/**
 * Render
 */
export function render(): void {
    if(!loaded) {
        set();
        level.Render();
        user.render();
        loaded = true;
    }
}

/**
 * Init
 */
export function init(): void {
    level = new Level();
    level.InitLevelData();
}