import * as mesh from './mesh.js';

let loaded: boolean = false;

/**
 * Set
 */
export function set(): void {
    mesh.load(1, "cube");
}

/**
 * Update
 */
export function update(): void {
    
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