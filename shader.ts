/*******************************
 * 
 * Main shader file for the shader pipeline :P
 * 
 ********/

interface Shader {
    readonly src: string;
    readonly type: number;
}

/**
 * Load
 */
function load(gl: WebGLRenderingContext): WebGLShader | null {
    const shaders: Shader[] = [
        { src: 'vert.glsl', type: gl.VERTEX_SHADER },
        { src: 'frag.glsl', type: gl.FRAGMENT_SHADER }
    ];

    shaders.forEach(s => {
        const shader = gl.createShader(s.type);     if(shader == null) throw new Error('shader null');
        gl.shaderSource(shader, s.src);
        gl.compileShader(shader);
        if(!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(`An error occured compiling the shaders: ${gl.getShaderInfoLog(shader)}`);
        
        return shader;
    });

    return null;
}

/**
 * Run
 */
function run() {

}