export const canvas = <HTMLCanvasElement>document.querySelector('#gl-canvas');
export const gl = <WebGL2RenderingContext>canvas.getContext('webgl');

/**
 * Render
 */
function render() {
    if(gl === null) throw Error('Unable to initialize WebGL!.');

    gl.clearColor(0.2, 0.4, 0.8, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);
}

/**
 * Run
 */
function run() {
    if(canvas == null) throw Error('canvas null');

    render();
}

run();