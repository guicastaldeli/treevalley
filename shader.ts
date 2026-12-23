/*******************************
 * 
 * Main shader file for the shader pipeline :P
 * 
 ********/
import * as main from './main';

interface Shader {
    readonly src: string;
    readonly type: number;
}

let shaderProgram: WebGLShader | null = null;

// Get Program
export function getProgram(): WebGLShader {
    if(shaderProgram == null) throw new Error('program null');
    const val = shaderProgram;
    return val;
}

/**
 * Load
 */
async function load(): Promise<WebGLShader | null> {
    try {
        const shaders: Shader[] = [
            { src: 'shader/vert.glsl', type: main.gl.VERTEX_SHADER },
            { src: 'shader/frag.glsl', type: main.gl.FRAGMENT_SHADER }
        ];
    
        shaders.forEach(async (s) => {
            const shader = main.gl.createShader(s.type);     if(shader == null) throw new Error('shader null');
            const src = await fetch(s.src);             if(src == null) throw new Error('shader src null');
            if(src.ok) {
                const res = await src.text();
                main.gl.shaderSource(shader, res);
                main.gl.compileShader(shader);
                if(!main.gl.getShaderParameter(shader, main.gl.COMPILE_STATUS)) throw new Error(`An error occured compiling the shaders: ${main.gl.getShaderInfoLog(shader)}`);
            }
            
            return shader;
        });
    } catch {
        console.error('shader load error');
        return null;
    }

    return null;
}

/**
 * Init
 */
async function init() {
    const shader = await load();
    if(shader == null) throw new Error('shader load null');

    shaderProgram = main.gl.createProgram();
    main.gl.attachShader(shaderProgram, shader);
    main.gl.linkProgram(shaderProgram);
    if(!main.gl.getProgramParameter(shaderProgram, main.gl.LINK_STATUS)) console.error(`Enable to initialize shader program: ${main.gl.getProgramInfoLog(shaderProgram)}`);
    return shaderProgram;
}