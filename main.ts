/***************************************************
 * 
 * Main entry point and stuff............
 * 
 ***********************************/
import * as tick from './tick.js';
import * as shader from './shader.js';

export const canvas = <HTMLCanvasElement>document.querySelector('#gl-canvas');
export const gl = <WebGL2RenderingContext>canvas.getContext('webgl2');

// Aspect Ratio
export function AspectRatio(): number {
    const val = canvas.width / canvas.height;
    return val;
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
 * Render
 */
function render() {
    if(gl === null) throw Error('Unable to initialize WebGL!.');

    gl.useProgram(shader.ShaderProgram());
    //resize();

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.clearColor(0.2, 0.4, 0.8, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);
}

/**
 * Run
 */
async function run(): Promise<void> {
    tick.update();
    render();
    requestAnimationFrame(run);
}

/**
 * Init
 */
async function init(): Promise<void> {
    await shader.init();
    run();
}

init();