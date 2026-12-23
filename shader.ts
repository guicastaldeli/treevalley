/*******************************
 * 
 * Main shader file for the shader pipeline :P
 * 
 ********/
import * as main from './main.js';

interface Shader {
    readonly src: string;
    readonly type: number;
}

let shaderProgram: WebGLProgram | null = null;   export function ShaderProgram(): WebGLProgram { return shaderProgram!; }

/**
 * Load
 */
async function load(): Promise<WebGLShader[]> {
    try {
        const shaders: Shader[] = [
            { src: 'shader/vert.glsl', type: main.gl.VERTEX_SHADER },
            { src: 'shader/frag.glsl', type: main.gl.FRAGMENT_SHADER }
        ];
    
        return await Promise.all(shaders.map(async (s) => {
            const src = await fetch(s.src);                 if(!src.ok) throw new Error(`Failed to fetch ${s.src}: ${src.status})`);
            const shader = main.gl.createShader(s.type);    if(!shader) throw new Error('Shader null'); 
            const res = await src.text();
            
            main.gl.shaderSource(shader, res);
            main.gl.compileShader(shader);
            if(!main.gl.getShaderParameter(shader, main.gl.COMPILE_STATUS)) throw new Error(`An error occured compiling the shaders: ${main.gl.getShaderInfoLog(shader)}`);
            
            console.log(`compiled ${s.src}`);
            return shader;
        }));
    } catch(err) {
        console.error('shader load error', err);
        return [];
    }
}

/**
 * Set
 */
async function set(): Promise<WebGLProgram> {
    const shaders = await load();
    const program = main.gl.createProgram();    if(!program) throw new Error('Program null');

    shaders.forEach(s => main.gl.attachShader(program, s));
    main.gl.linkProgram(program);
    if(!main.gl.getProgramParameter(program, main.gl.LINK_STATUS)) throw new Error(`Link failed: ${main.gl.getProgramInfoLog(program)}`);

    return program;
}

/**
 * Init
 */
export async function init(): Promise<void> {
    try {
        shaderProgram = await set();
    } catch(err) {
        console.error(err);
        return;
    }
}