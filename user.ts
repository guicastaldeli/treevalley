import * as camera from './camera.js';
import * as mesh from './mesh.js';

let loaded: boolean = false;

const USER_ID = 5;
const USER_MESH = "cube";

/**
 * Set
 */
export function set(): void {
    mesh.load(USER_ID, USER_MESH);
    mesh.setPosition(USER_ID, 0.0, -2.0, -0.5);
    camera.setTargetPosition(0.0, -2.0, -0.5);
}

/**
 * Update
 */
export function update(): void {
    if(camera.CurrentMode === camera.Modes.USER_MODE) {
        const tp = camera.getTargetPosition();
        mesh.setPosition_(USER_ID, tp);
    }
}

/**
 * Render
 */
export function render(): void {
    if(!loaded) {
        set();
        loaded = true;
    }
}