import * as tick from './tick.js';
import * as mesh from './mesh.js';
import * as user from './user.js';

let loaded: boolean = false;

/**
 * 
 * Scene main
 * 
 */
/**
 * Set
 */
export function set(): void {
    mesh.load(1, "cube");
    mesh.load(2, "cube");
    mesh.load(3, "cube");

    mesh.setPosition(1, -2.0, 0, 0);
    mesh.setPosition(2, 0.0, 0, 0);
    mesh.setPosition(3, 2.0, 0, 0);

    mesh.setColor(1, [0.3, 0.8, 0.5]);
    mesh.setColor(2, [0.3, 0.0, 1.0]);
    mesh.setColor(3, [0.5, 0.0, 0.3]);
}

/**
 * Update
 */
let angle = 0;
export function update(): void {
    angle+=0.01;
    mesh.setRotation(1, angle, 0, 0);
    mesh.setRotation(2, 0, angle, 0);
    mesh.setRotation(3, 0, 0, angle);

    user.update();
}

/**
 * Render
 */
export function render(): void {
    if(!loaded) {
        set();
        user.render();
        loaded = true;
    }
}
/**
 * 
 */