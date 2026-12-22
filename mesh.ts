/***********************************
 * 
 * Mesh main data.
 * 
 **********************************/

import * as main from './main';
import * as shader from './shader';
import { mat4, vec3 } from "gl-matrix";

/************
 * Buffer
 **********/
export interface Buffer {
    id: string;

    vao: WebGLVertexArrayObject;
    indexCount: number;
    data: MeshData;
    modelMatrix: mat4;

    position: vec3;
    rotation: vec3;
    scale: vec3;
    color: vec3;

    positionBuffer: WebGLBuffer;
    indexBuffer: WebGLBuffer;
    normalBuffer?: WebGLBuffer;
    texCoordBuffer?: WebGLBuffer;
}

/***************
 * MeshData
 **********/
export interface MeshData {
    vertices: Float32Array;
    indices: Uint16Array | Uint32Array;
    color?: [number, number, number];
    texCoords?: Float32Array;
    mormals?: Float32Array;
    minBounds: [number, number, number];
    maxBounds: [number, number, number];
}

/**
 * Render
 */
export function render() {
    if(!shader.shaderProgram) {
        console.error('Shader program not initialized');
        return;
    }

    // Setup Attribute
    function SetupAttribute(name: string, size: number, data: Float32Array | undefined): WebGLShader | undefined {
        if(!data || data.length == 0) return undefined;

        const buf = main.gl.createBuffer();
        if(!buf) throw new Error(`Failed to create buffer for ${name}`);

        main.gl.bindBuffer(main.gl.ARRAY_BUFFER, buf);
        main.gl.bufferData(main.gl.ARRAY_BUFFER, data, main.gl.DYNAMIC_DRAW);

        const loc = main.gl.getAttribLocation(shader.shaderProgram!, name);
        if(loc != -1) {
            main.gl.enableVertexAttribArray(loc);
            main.gl.vertexAttribPointer(loc, size, main.gl.FLOAT, false, 0, 0);
        }

        return buf;
    };
    //

    const modelMatrix = main.gl.getUniformLocation(shader.shaderProgram, 'uModelMatrix'); 
} 