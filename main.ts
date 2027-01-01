/***************************************************
 * 
 * Main entry point and stuff............
 * 
 ***********************************/
import * as tick from './tick.js';
import * as shader from './shader.js';
import * as input from './input.js';
import * as camera from './camera.js';
import * as mesh from './mesh.js';
import * as collision from './collision.js';
import * as scene from './scene.js';

export const canvas = <HTMLCanvasElement>document.querySelector('#gl-canvas');
export const gl = <WebGL2RenderingContext>canvas.getContext('webgl2');

// Aspect Ratio
export function AspectRatio(): number {
    const v = canvas.width / canvas.height;
    return v;
}

// Resize
function resize(): void {
    const dw = canvas.clientWidth;
    const dh = canvas.clientHeight;
    const dpr = window.devicePixelRatio || 1;

    const width = Math.floor(dw * dpr);
    const height = Math.floor(dh * dpr);
    if(canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;

        if(gl) gl.viewport(0, 0, width, height);
    }
}

/**
 * Setup
 * runs once!!!!
 */
function setup() {
    if(gl === null) throw Error('Unable to initialize WebGL!.');

    gl.useProgram(shader.ShaderProgram());
    //resize();

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.clearColor(0.2, 0.2, 0.2, 1.0);

    input.init();
    camera.init();
    scene.init();
    scene.render();
}

/**
 * Frame
 * runs every (!!!) frame
 */
function frame(): void {
    tick.update();
    camera.update();
    scene.update();
    collision.update();

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    mesh.render();
    
    requestAnimationFrame(frame);
}

/**
 * Run
 */
async function init(): Promise<void> {
    await shader.init();
    setup();
    frame();
}

init();