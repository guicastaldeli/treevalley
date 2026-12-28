/***********************************
 * 
 * Mesh main data.
 * 
 **********************************/

import * as main from './main.js';
import * as shader from './shader.js';
import { mat4, vec3 } from "gl-matrix";


const meshCache: Map<number, Buffer> = new Map();

/************
 * Buffer
 **********/
export interface Buffer {
    type?: string;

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

/************
 * Vertex
 **********/
export class Vertex {
    public static px: number; py: number; pz: number;
    public static nx: number; ny: number; nz: number;
    public static u: number; v: number;
    public static r: number; g: number; b: number;
    
    public static VertexStride: number = 11;
    public static Stride = Float32Array.BYTES_PER_ELEMENT * this.VertexStride;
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
export function getData(id: number): Buffer | null {
    const v = meshCache.get(id) ?? null;
    return v;
}

// Get Data Type
export function getDataByType(type: string): MeshData {
    const v = MeshData[type];
    return v;
}
/**
 * 
 */

// Get Type
export function getType(id: number): Buffer | number {
    const v = meshCache.get(id) ?? null;
    if(v === null) throw new Error('type err');
    return v;
}

export function getTypeById(id: number): string {
    const data = getData(id);
    if(!data) throw new Error('no data'); 
    if(!data.type) throw new Error('no type');
    return data.type;
}

// Set Type
export function setType(id: number, type: string): void {
    const data = getData(id);
    if(!data) return;
    data.type = type;
}

// Get All
export function getAll(): Buffer[] {
    const v = Array.from(meshCache.values());
    return v;
}

// Get Id
export function getId(data: Buffer): number | null {
    for(const [id, d] of meshCache.entries()) {
        if(d === data) return id;
    }

    return null;
}

// Get Vertices
export function getVertices(type: string): Float32Array {
    const v = MeshData[type];
    if(!v) throw new Error('vert err');
    return v.vertices;
}

// Set Rotation
export function setRotation(id: number, x: number, y: number, z: number): void {
    const data = getData(id);
    if(!data) return;

    vec3.set(data.rotation, x, y, z);
    updateModelMatrix(data);
}

// Set Position
export function setPosition(id: number, x: number, y: number, z: number): void {
    const data = getData(id);
    if(!data) return;

    vec3.set(data.position, x, y, z);
    updateModelMatrix(data);
}

export function setPosition_(id: number, pos: vec3): void {
    const data = getData(id);
    if(!data) return;

    vec3.set(data.position, pos[0], pos[1], pos[2]);
    updateModelMatrix(data);
}

// Get Position
export function getPosition(id: number): vec3 {
    const data = getData(id);
    if(!data) return vec3.fromValues(0, 0, 0);
    
    const v = data.position;
    return v;
}

// Set Color
export function setColor(id: number, color: vec3): void  {
    const data = getData(id);
    if(!data) return;
    vec3.copy(data.color, color);
}

// Set Scale
export function setScale(id: number, w: number, h: number, d: number): void {
    const data = getData(id);
    if(!data) return;

    vec3.set(data.scale, w, h, d);
    updateModelMatrix(data);
}

// Remove
export function remove(id: number): void {
    const data = meshCache.get(id);
    if(!data) return;
    meshCache.delete(id);
}

// Update Model Matrix
function updateModelMatrix(mesh: Buffer): void {
    const modelMatrix = mat4.create();

    mat4.translate(modelMatrix, modelMatrix, mesh.position);
    
    mat4.rotateX(modelMatrix, modelMatrix, mesh.rotation[0]);
    mat4.rotateY(modelMatrix, modelMatrix, mesh.rotation[1]);
    mat4.rotateZ(modelMatrix, modelMatrix, mesh.rotation[2]);

    mat4.scale(modelMatrix, modelMatrix, mesh.scale);

    mesh.modelMatrix = modelMatrix;
}

/**
 * Create
 */
function create(data: MeshData): Buffer {
    const vao = main.gl.createVertexArray();    if(!vao) throw new Error('Failed to create VAO');
    main.gl.bindVertexArray(vao);

    /* Setup Attribute */
    function SetupAttribute(name: string, size: number, data: Float32Array | undefined): WebGLBuffer | undefined {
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
    /** */

    const positionBuffer = SetupAttribute('aPos', 3, data.vertices);    if(!positionBuffer) throw new Error('Failed to create position buffer!');
    // for later implementation... const normalBuffer = SetupAttribute('aNormal', 3, data.normals)
    // for later implementation... const texCoordBuffer = SetupAttribute('aTexCoord', 2, data.texCoords);
    const indexBuffer = main.gl.createBuffer();                         if(!indexBuffer) throw new Error('Failed to create index buffer!');

    main.gl.bindBuffer(main.gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    main.gl.bufferData(main.gl.ELEMENT_ARRAY_BUFFER, data.indices, main.gl.DYNAMIC_DRAW);

    main.gl.bindVertexArray(null);
    main.gl.bindBuffer(main.gl.ARRAY_BUFFER, null);
    main.gl.bindBuffer(main.gl.ELEMENT_ARRAY_BUFFER, null);

    return {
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
}

/**
 * Render
 */
// Set Render
export function setRender(data: Buffer): void {
    const colorLoc = main.gl.getUniformLocation(shader.ShaderProgram(), 'uColor');
    main.gl.uniform3fv(colorLoc, data.color ? data.color : vec3.fromValues(0.5, 0.5, 0.5));
    
    const modelMatrix = main.gl.getUniformLocation(shader.ShaderProgram(), 'uModelMatrix'); 
    main.gl.uniformMatrix4fv(modelMatrix, false, data.modelMatrix);

    main.gl.bindVertexArray(data.vao);
    main.gl.drawElements(main.gl.TRIANGLES, data.indexCount, main.gl.UNSIGNED_SHORT, 0);
    main.gl.bindVertexArray(null);
}

// Render
export function render(): void {
    for(const [_, mesh] of meshCache.entries()) {
        setRender(mesh);
    }
}

/**
 * Load
 */
export function load(id: number, type: string): Buffer {
    if(meshCache.has(id)) return meshCache.get(id)!;
    setType(id, type);

    const dtype = getDataByType(type);
    const data = create(dtype);
    meshCache.set(id, data);

    console.log('mesh loaded');

    return data;
}