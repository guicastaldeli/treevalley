/***********************************
 * 
 * Mesh main data.
 * 
 **********************************/

import * as main from './main';
import * as shader from './shader';
import { mat4, vec3 } from "gl-matrix";

const bufferMeshes: Map<string, any> = new Map();
const idToType: Map<number, string> = new Map();

/************
 * Buffer
 **********/
export interface Buffer {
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
/**
 * 
 */

/***************
 * MeshData
 **********/
export interface MeshData {
    vertices: Float32Array;
    indices: Uint16Array | Uint32Array;
    color?: [number, number, number];
    texCoords?: Float32Array;
    normals?: Float32Array;
    minBounds: [number, number, number];
    maxBounds: [number, number, number];
}

export const MeshData: Record<string, MeshData> = {
    // Cube
    ["cube"]: {
        vertices: new Float32Array([
            -0.5, -0.5, 0.5,
            0.5, -0.5, 0.5,
            0.5,  0.5, 0.5,
            -0.5,  0.5, 0.5,

            -0.5, -0.5, -0.5,
            0.5, -0.5, -0.5,
            0.5,  0.5, -0.5,
            -0.5,  0.5, -0.5,

            -0.5, 0.5, 0.5,
            0.5, 0.5, 0.5,
            0.5, 0.5, -0.5,
            -0.5, 0.5, -0.5,

            -0.5, -0.5, 0.5,
            0.5, -0.5, 0.5,
            0.5, -0.5, -0.5,
            -0.5, -0.5, -0.5,

            0.5, -0.5, 0.5,
            0.5, -0.5, -0.5,
            0.5,  0.5, -0.5,
            0.5,  0.5, 0.5,

            -0.5, -0.5, 0.5,
            -0.5, -0.5, -0.5,
            -0.5,  0.5, -0.5,
            -0.5,  0.5, 0.5
        ]),
        normals: new Float32Array([
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0,

            0.0, 0.0, -1.0,
            0.0, 0.0, -1.0,
            0.0, 0.0, -1.0,
            0.0, 0.0, -1.0,

            0.0, 1.0, 0.0,
            0.0, 1.0, 0.0,
            0.0, 1.0, 0.0,
            0.0, 1.0, 0.0,

            0.0, -1.0, 0.0,
            0.0, -1.0, 0.0,
            0.0, -1.0, 0.0,
            0.0, -1.0, 0.0,

            1.0, 0.0, 0.0,
            1.0, 0.0, 0.0,
            1.0, 0.0, 0.0,
            1.0, 0.0, 0.0,

            -1.0, 0.0, 0.0,
            -1.0, 0.0, 0.0,
            -1.0, 0.0, 0.0,
            -1.0, 0.0, 0.0
        ]),
        indices: new Uint16Array([
            0, 1, 2,
            0, 2, 3,

            4, 5, 6,
            4, 6, 7,

            8, 9, 10,
            8, 10, 11,

            12, 13, 14,
            12, 14, 15,

            16, 17, 18,
            16, 18, 19,

            20, 21, 22,
            20, 22, 23
        ]),
        color: [
            1.0, 0.0, 0.0
        ],
        texCoords: new Float32Array([
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0,
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0,
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0,
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0,
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0,
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0
        ]),
        minBounds: [ 
            -0.5, -0.5, -0.5 
        ],
        maxBounds: [ 
            0.5, 0.5, 0.5 
        ]
    }
};

// Get Data
export function getData(type: string): MeshData {
    const val = MeshData[type];
    return val;
}

// Get Type
export function getType(id: number) {
    const val = idToType.get(id);
    return val;
}

/**
 * 
 */

/**
 * Create
 */
function create(data: MeshData, type: string): void {
    const vao = main.gl.createVertexArray();
    if(!vao) throw new Error('Failed to create VAO');

    /* Setup Attribute */
    function SetupAttribute(name: string, size: number, data: Float32Array | undefined): WebGLShader | undefined {
        if(!data || data.length == 0) return undefined;

        const buf = main.gl.createBuffer();
        if(!buf) throw new Error(`Failed to create buffer for ${name}`);

        main.gl.bindBuffer(main.gl.ARRAY_BUFFER, buf);
        main.gl.bufferData(main.gl.ARRAY_BUFFER, data, main.gl.DYNAMIC_DRAW);

        const loc = main.gl.getAttribLocation(shader.ShaderProgram(), name);
        if(loc != -1) {
            main.gl.enableVertexAttribArray(loc);
            main.gl.vertexAttribPointer(loc, size, main.gl.FLOAT, false, 0, 0);
        }

        return buf;
    };
    /**
     * 
     */

    const positionBuffer = SetupAttribute('aPos', 3, data.vertices);
    // for later implementation... const normalBuffer = SetupAttribute('aNormal', 3, data.normals)
    // for later implementation... const texCoordBuffer = SetupAttribute('aTexCoord', 2, data.texCoords);
    const indexBuffer = main.gl.createBuffer();     if(!indexBuffer) throw new Error('Failed to create index buffer!');

    main.gl.bindBuffer(main.gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    main.gl.bufferData(main.gl.ELEMENT_ARRAY_BUFFER, data.indices, main.gl.DYNAMIC_DRAW);
    
    main.gl.bindVertexArray(null);
    main.gl.bindBuffer(main.gl.ARRAY_BUFFER, null);
    main.gl.bindBuffer(main.gl.ELEMENT_ARRAY_BUFFER, null);

    const bufferData = {
        vao: vao,
        positionBuffer: positionBuffer!,
        indexBuffer: indexBuffer,
        //normalBuffer: normalBuffer,
        //texCoordBuffer: texCoordBuffer
        indexCount: data.indices.length,
        data: {
            ...data,
            vertices: new Float32Array(data.vertices),
            indices: new Uint16Array(data.indices),
            //texCoords: data.texCoords ? new Float32Array(data.texCoords) : undefined,
            //normals: data.normals ? new Float32Array(data.normals) : undefined
        },
        modelMatrix: mat4.create(),
        rotation: vec3.create(),
        position: vec3.create(),
        scale: vec3.fromValues(1, 1, 1),
        color: vec3.fromValues(1, 1, 1)
    }
    if(Array.from(bufferMeshes.values()).includes(type)) {
        bufferMeshes.set(type, bufferData);
    }
}

/**
 * Render
 */
export function setRender(data: Buffer): void {
    //const colorLoc = main.gl.getUniformLocation(shader.ShaderProgram(), 'uColor');
    //main.gl.uniform3fv(colorLoc, data.color ? data.color : vec3.fromValues(0.5, 0.5, 0.5));

    const modelMatrix = main.gl.getUniformLocation(shader.ShaderProgram(), 'uModelMatrix'); 
    main.gl.uniformMatrix4fv(modelMatrix, false, data.modelMatrix);

    main.gl.bindVertexArray(data.vao);
    main.gl.drawElements(main.gl.TRIANGLES, data.indexCount, main.gl.UNSIGNED_SHORT, 0);
    main.gl.bindVertexArray(null);
}

export function render(): void {
    for(const [_, mesh] of bufferMeshes.entries()) {
        setRender(mesh);
    }
}

/**
 * Load
 */
export function load(id: number, type: string): void {
    if(!Array.from(bufferMeshes.values()).includes(type)) {
        const data = getData(type);
        create(data, type);
    }
    idToType.set(id, type);

    // Instanced Meshes soon!/
}