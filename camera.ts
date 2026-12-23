/*********************************
 * 
 * Camera :)
 * 
 *******************/
import * as main from './main';
import * as shader from './shader';
import { mat4, vec3 } from "gl-matrix";

export interface Camera {
    position: vec3;
    front: vec3;
    up: vec3;
    right: vec3;
    worldUp: vec3;

    yaw: number;
    pitch: number;

    fov: number;
    near: number;
    far: number;
    aspect: number;

    viewMatrix: mat4;
    projectionMatrix: mat4;
}

let icam: Camera | null = null;

const POS_X = 0.0;
const POS_Y = 0.0;
const POS_Z = 0.0;

/**
 * Set
 */
export function set(pos: [number, number, number] = [0, 0, 0]): Camera {
    const p = vec3.fromValues(pos[0], pos[1], pos[2]);
    const fov = 90 * Math.PI / 180;
    const yaw = -90;
    const pitch = 0;
    const near = 0.1;
    const far = 1000.0;
    const front = vec3.fromValues(0, 0, -1);
    const up = vec3.fromValues(0, 1, 0);
    const worldUp = vec3.fromValues(0, 1, 0);
    const right = vec3.create();
    const aspect = main.AspectRatio();
    const viewMatrix = mat4.create();
    const projetionMatrix = mat4.create();
    vec3.cross(right, front, up);
    
    const cam: Camera = { position: pos, 
                            front: front, up: up, right: right, worldUp: worldUp,
                            yaw: yaw, pitch: pitch,
                            fov: fov,
                            near: near, far: far,
                            aspect: aspect,
                            viewMatrix: viewMatrix, projectionMatrix: projetionMatrix };
    icam = cam;
    return cam;
}

/**
 * Get
 */
export function get(): Camera {
    if(!icam) throw new Error('Camera not initialized.');
    return icam;
}

/**
 * Get Position
 */
export function getPosition(): vec3 {
    const cam = get();
    const val = cam.position;
    return val;
}

/**
 * Set Position
 */
export function setPosition(x: number, y: number, z: number): void {
    const cam = get();
    vec3.set(cam.position, x, y, z);
}

/**
 * 
 * Update
 * 
 */
// Update Vectors
export function updateVectors(): void {
    const cam = get();

    const f = vec3.create();
    const c = Math.PI / 180;
    f[0] = Math.cos(cam.yaw * c) * Math.cos(cam.pitch * Math.PI / 180);
    f[1] = Math.sin(cam.pitch * c);
    f[2] = Math.sin(cam.yaw * c) * Math.cos(cam.pitch * Math.PI / 180);

    vec3.normalize(cam.front, f);
    vec3.cross(cam.right, cam.front, cam.worldUp);
    vec3.cross(cam.up, cam.right, cam.front);
    vec3.normalize(cam.up, cam.up);
}

// Update Matrices
function updateMatrices(cam: Camera): void {
    const t = vec3.create();
    vec3.add(t, cam.position, cam.front);
    mat4.lookAt(cam.viewMatrix, cam.position, t, cam.up);
    
    mat4.perspective(cam.projectionMatrix, cam.fov, cam.aspect, cam.near, cam.far);

    const viewLoc = main.gl.getUniformLocation(shader.ShaderProgram(), 'uViewMatrix');
    const projLoc = main.gl.getUniformLocation(shader.ShaderProgram(), 'uProjectionMatrix');
    main.gl.uniformMatrix4fv(viewLoc, false, cam.viewMatrix);
    main.gl.uniformMatrix4fv(projLoc, false, cam.projectionMatrix);
}

// Update
export function update(): void {
    const cam = get();
    cam.aspect = main.AspectRatio();

    updateMatrices(cam);
}

/**
 * Init
 */
export function init() {
    let cam = get();
    if(!cam) {
        cam = set([POS_X, POS_Y, POS_Z]);
        console.log('Camera initialized!');
    }
}