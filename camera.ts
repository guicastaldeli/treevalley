/*********************************
 * 
 * Camera :)
 * 
 *******************/
import * as main from './main.js';
import * as tick from './tick.js';
import * as shader from './shader.js';
import * as input from './input.js';
import * as rigidBody from './rigidbody.js';
import * as collision from './collision.js';
import { Enum } from './util/enum.js';
import { mat4, vec3 } from "gl-matrix";

/**
 * 
 * Camera main
 * 
 */
export interface Camera {
    position: vec3;
    targetPosition: vec3;
    front: vec3;
    ufront: vec3;
    up: vec3;
    right: vec3;
    uright: vec3;
    worldUp: vec3;
    target: vec3;
    focus: vec3;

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

export const POS_X = 0.0;
export const POS_Y = 0.0;
export const POS_Z = 3.0;

const MOVE_SPEED = 7.0;
const FOLLOW_SPEED = MOVE_SPEED / 2.0;
const MOUSE_SENSV = 1.0;

export const rigidBodySize = vec3.fromValues(1.0, 3.0, 0.5);

/**
 * Set
 */
export function set(pos: [number, number, number] = [0, 0, 0]): Camera {
    const p = vec3.fromValues(pos[0], pos[1], pos[2]);
    const fov = 90.0 * Math.PI / 180;
    const yaw = -90.0;
    const pitch = 0.0;
    const near = 0.1;
    const far = 1000.0;
    const front = vec3.fromValues(0, 0, -1);
    const ufront = vec3.fromValues(0, 0, -1);
    const up = vec3.fromValues(0, 1, 0);
    const worldUp = vec3.fromValues(0, 1, 0);
    const target = vec3.create();
    const focus = vec3.create();
    const targetPosition = vec3.fromValues(pos[0], pos[1], pos[2]);
    const right = vec3.create();
    const uright = vec3.fromValues(1, 0, 0);
    const aspect = main.AspectRatio();
    const viewMatrix = mat4.create();
    const projetionMatrix = mat4.create();
    vec3.cross(right, front, up);
    
    const cam: Camera = { position: p, targetPosition: targetPosition,
                            front: front, ufront: ufront, up: up, right: right, uright: uright, worldUp: worldUp,
                            target: target, focus: focus,
                            yaw: yaw, pitch: pitch,
                            fov: fov,
                            near: near, far: far,
                            aspect: aspect,
                            viewMatrix: viewMatrix, projectionMatrix: projetionMatrix };
    icam = cam;
    return cam;
}

// Set Collision
function setCollision(): void {
    const b = rigidBody.get();
    collision.onResolved_((rb: any, g: any) => {
        if(rb === b) {
            rigidBody.jump(g);
           // rigidBody.isGrounded(g);
        }
    });
    console.log('tsts')
    collision.set__(b, collision.CollisionType.STATIC_COLLIDER);
}

/**
 * Get
 */
export function get(): Camera {
    const v = icam;
    if(v == null) throw new Error('Camera not initialized.');
    return v;
}

/**
 * Get Position
 */
// Get Position
export function getPosition(): vec3 {
    const cam = get();
    const v = cam.position;
    return v;
}

// Get Target Position
export function getTargetPosition(): vec3 {
    const cam = get();
    const v = cam.targetPosition;
    return v;
}

/**
 * Set Position
 */
// Set Position
export function setPosition(x: number, y: number, z: number): void {
    const cam = get();
    vec3.set(cam.position, x, y, z);
}

// Set Target Position
export function setTargetPosition(x: number, y: number, z: number): void {
    const cam = get();
    vec3.set(cam.focus, x, y, z);
    vec3.set(cam.targetPosition, x, y, z);
    rigidBody.setPosition(x, y, z);
}

/**
 * Follow Target
 */
export function followTarget(x: number, y: number, z: number, distance: number): void {
    const cam = get();
    const t = 1 - Math.exp(-FOLLOW_SPEED * tick.getDeltaTime());

    vec3.lerp(cam.focus, cam.focus, vec3.fromValues(x, y, z), t);
    vec3.scaleAndAdd(cam.position, cam.focus, cam.ufront, -distance);
}

/**
 * Move
 */
function move(): void {
    const cam = get();
    const clipMode = CurrentMode === Modes.CLIP_MODE;

    const speed = MOVE_SPEED * tick.getDeltaTime();
    const sensv = MOUSE_SENSV;

    const modeData = getMode(CurrentMode);
    const dir = vec3.create();
    /* Front */ if(input.KeyPressed('w'))     vec3.add(dir, dir, modeData.front);
    /* Back */  if(input.KeyPressed('s'))     vec3.subtract(dir, dir, modeData.front);
    /* Right */ if(input.KeyPressed('d'))     vec3.add(dir, dir, modeData.right);
    /* Left */  if(input.KeyPressed('a'))     vec3.sub(dir, dir, modeData.right);
    if(clipMode) {
                vec3.scaleAndAdd(modeData.position, modeData.position, dir, speed);
    /* Down */  if(input.KeyPressed('shift')) modeData.position[1] -= speed;
    /* Up */    if(input.KeyPressed(' '))     modeData.position[1] += speed;
    } else {
        jump();
        rigidBody.move(dir, MOVE_SPEED);
        rigidBody.update();
        vec3.copy(modeData.position, rigidBody.getPosition());
    }

    if(input.isPointerLocked && clipMode) {
        cam.yaw += input.mouseMove.x * sensv;
        cam.pitch -= input.mouseMove.y * sensv;

        const v = 89.0;
        if(cam.pitch > v) cam.pitch = v;
        if(cam.pitch < -v) cam.pitch = -v;

        updateVectors();
    }

    input.mouseMove.x = 0;
    input.mouseMove.y = 0;
}

/**
 * Jump
 */
function jump(): void {
    if(CurrentMode !== Modes.USER_MODE) return;
    if(input.KeyPressed(' ')) rigidBody.isWantsJump(true);
    if(rigidBody.grounded && !rigidBody.jumping && rigidBody.wantsJump) {
        rigidBody.get().verticalVel = rigidBody.JUMP_SPEED;
        rigidBody.isGrounded(false);
        rigidBody.isJumping(true);
    }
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
    f[0] = Math.cos(cam.yaw * c) * Math.cos(cam.pitch * c);
    f[1] = Math.sin(cam.pitch * c);
    f[2] = Math.sin(cam.yaw * c) * Math.cos(cam.pitch * c);

    vec3.normalize(cam.front, f);
    vec3.cross(cam.right, cam.front, cam.worldUp);
    vec3.cross(cam.up, cam.right, cam.front);
    vec3.normalize(cam.up, cam.up);
}

// Update Matrices
function updateMatrices(cam: Camera): void {
    vec3.add(cam.target, cam.position, cam.front);
    mat4.lookAt(cam.viewMatrix, cam.position, cam.target, cam.up);
    updateTargetView(cam);

    mat4.perspective(cam.projectionMatrix, cam.fov, cam.aspect, cam.near, cam.far);

    const viewLoc = main.gl.getUniformLocation(shader.ShaderProgram(), 'uViewMatrix');
    const projLoc = main.gl.getUniformLocation(shader.ShaderProgram(), 'uProjectionMatrix');
    main.gl.uniformMatrix4fv(viewLoc, false, cam.viewMatrix);
    main.gl.uniformMatrix4fv(projLoc, false, cam.projectionMatrix);
}

// Update Target View
function updateTargetView(cam: Camera): void {
    if(CurrentMode !== Modes.USER_MODE) return;
    mat4.lookAt(cam.viewMatrix, cam.position, cam.focus, cam.worldUp);
}

// Update
export function update(): void {
    const cam = get();
    cam.aspect = main.AspectRatio();
    
    updateMode();
    move();
    updateMatrices(cam);
}

/**
 * Init
 */
export function init() {
    console.log('tst')
    set([POS_X, POS_Y, POS_Z]);
    rigidBody.init();
    rigidBody.setSize(rigidBodySize[0], rigidBodySize[1], rigidBodySize[2]);
    setCollision();
    //console.log('Camera initialized!');
}

// Front
function cfront(): vec3 {
    const cam = get();
    const f = vec3.clone(cam.front);
    f[1] = 0;
    vec3.normalize(f, f);
    return f;
}

function zfront(): vec3 {
    const v = vec3.fromValues(0, 0, 0);
    return v;
}

// Right
function cright(): vec3 {
    const cam = get();
    const r = vec3.clone(cam.right);
    r[1] = 0;
    vec3.normalize(r, r);
    return r;
}

function uright(): vec3 {
    const cam = get();
    const v = cam.uright;
    return v;
}
/**
 * 
 */

/**
 * 
 * Mode
 * 
 */
export enum Modes {
    CLIP_MODE = 'CLIP_MODE',
    USER_MODE = 'USER_MODE'
};

interface ModeData {
    position: vec3;
    front: vec3;
    right: vec3;
};

export let CurrentMode: Modes = Modes.CLIP_MODE;
let fw: boolean = false;

// Toggle Mode
function toggleMode(mode: Modes): void {
    if(CurrentMode == mode) return;

    const v = rigidBody.getVelocity();
    v[1] = 0.0;
    rigidBody.setVelocity(v);
    rigidBody.get().verticalVel = 0.0;
    rigidBody.isGrounded(false);

    console.log(`Mode changed: ${CurrentMode} -> ${mode}`);
    CurrentMode = mode;
}

// Next Mode
function nextMode(): void {
    const keys = Enum.Keys(Modes) as (keyof typeof Modes)[];
    const curr = keys.findIndex(k => Modes[k] == CurrentMode);
    const next = (curr+1) % keys.length;
    toggleMode(Modes[keys[next]]);
}

// Update Mode
function updateMode(): void {
    const fd = input.KeyPressed('f');
    if(fd && !fw) nextMode();
    fw = fd;
}

/**********************
 * Modes
 *****************/
const ModeSet: Record<Modes, ModeData> = {
    // Clip Mode
    [Modes.CLIP_MODE]: {
        get position()          { return getPosition() },
        get front()             { return cfront() },
        get right()             { return cright() }
    },
    // User Mode
    [Modes.USER_MODE]: {
        get position()          { return getTargetPosition() },
        get front()             { return zfront() },
        get right()             { return uright() }
    }
}

// Get Mode
function getMode(mode: Modes): ModeData {
    const v = ModeSet[mode];
    return v;
}
/** */

/**
 * 
 */
