import * as mesh from './mesh';
import * as camera from './camera';

/**
 * Update
 */
export function update(): void {
    camera.update();
}

/**
 * Render
 */
export function render(): void {
    camera.init();
    mesh.render();

    mesh.load(1, "cube");
}