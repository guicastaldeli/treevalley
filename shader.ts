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
async function load(): Promise<WebGLShader | null> {
    try {
        const shaders: Shader[] = [
            { src: 'shader/vert.glsl', type: main.gl.VERTEX_SHADER },
            { src: 'shader/frag.glsl', type: main.gl.FRAGMENT_SHADER }
        ];
    
        shaders.forEach(async (s) => {
            const shader = main.gl.createShader(s.type);        if(shader == null) throw new Error('shader null');
            const src = await fetch(s.src);                     if(src == null) throw new Error('shader src null');
            if(src.ok) {
                const res = await src.text();
                main.gl.shaderSource(shader, res);
                main.gl.compileShader(shader);
                if(!main.gl.getShaderParameter(shader, main.gl.COMPILE_STATUS)) throw new Error(`An error occured compiling the shaders: ${main.gl.getShaderInfoLog(shader)}`);
            }
        });

        return shaders;
    } catch {
        console.error('shader load error');
        return null;
    }
}

/**
 * Set
 */
async function set(): Promise<WebGLProgram | null> {
    const shader = await load();
    if(shader !== null) {
        shaderProgram = main.gl.createProgram();
        if(shaderProgram !== null) {
            console.log('Shader progam not null');
            
            main.gl.attachShader(shaderProgram, shader);
            main.gl.linkProgram(shaderProgram);
            if(!main.gl.getProgramParameter(shaderProgram, main.gl.LINK_STATUS)) console.error(`Enable to initialize shader program: ${main.gl.getProgramInfoLog(shaderProgram)}`);
            
            return shaderProgram;
        } else {
            console.error('program null!');
            return null;
        }
    } else {
        console.error('set error');
    }

    return null;
}

/**
 * Init
 */
export async function init(): Promise<void> {
    if(main.gl == null) {
        console.error('gl null error');
        return;
    }

    try {
        shaderProgram = await set();
        console.log('Shader program created');
    } catch(err) {
        console.error(err);
        return;
    }
}