import * as camera from './camera.js';
import * as mesh from './mesh.js';

let loaded: boolean = false;

const User = {
    id: 0,          // User ID
    mesh: "cube",   // User Mesh
    x: -5.0,         // Position X
    y: -1.0,        // Position Y
    z: -0.5,        // Position Z
    w: 1.0,         // Width
    h: 3.0,         // Height
    d: 0.5,         // Depth
    cy: 2.0,        // Camera Y
    cdist: 5.0      // Camera Distance
};

/**
 * Set
 */
export function set(): void {
    mesh.load(User.id, User.mesh);
    mesh.setPosition(User.id, User.x, User.y, User.z);
    mesh.setScale(User.id, User.w, User.h, User.d);
    camera.setTargetPosition(User.x, User.y, User.z);
}

/**
 * Update
 */
export function update(): void {
    if(camera.CurrentMode !== camera.Modes.USER_MODE) return;

    const tp = camera.getTargetPosition();
    mesh.setPosition_(User.id, tp);

    const pos = mesh.getPosition(User.id);
    const px = pos[0];
    const py = pos[1]+User.cy;
    const pz = pos[2];
    camera.followTarget(px, py, pz, User.cdist);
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