import * as main from './main.js';

export const Keys: { [key: string]: boolean } = {};

export let isPointerLocked: boolean = false;
export let mouseMove = { x: 0, y: 0 };

// Is Key Pressed
export function isKeyPressed(key: string): boolean {
    const val = Keys[key.toLowerCase()] || Keys[key.toUpperCase()] || false;
    return val;
}

// Setup
function setup(): void {
    window.addEventListener('keydown', (e) => {
        Keys[e.key] = true;
        Keys[e.key.toLowerCase()] = true;
        Keys[e.key.toUpperCase()] = true;
    });
    window.addEventListener('keyup', (e) => {
        Keys[e.key] = false;
        Keys[e.key.toLowerCase()] = false;
        Keys[e.key.toUpperCase()] = false;
    });

    document.addEventListener('pointerlockchange', () => {
        isPointerLocked = document.pointerLockElement === main.canvas;
    });
    document.addEventListener('mousemove', (e) => {
        if(isPointerLocked) {
            mouseMove.x += e.movementX;
            mouseMove.y += e.movementY;
        }
    });

    main.canvas.addEventListener('click', () => {
        if(!isPointerLocked) {
            main.canvas.requestPointerLock();
        }
    });
}

/**
 * Init
 */
export function init(): void {
    setup();
}