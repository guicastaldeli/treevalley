
import * as tick from './tick.js';
import * as camera from './camera.js';
import { mat4, vec3, vec4 } from "gl-matrix";

/**
 * 
 * RigidBody
 * 
 */
export interface RigidBody {
    position: vec3,
    velocity: vec3,
    verticalVel: number,
    size: vec3,
}

let irb: RigidBody | null = null;           export function rb(): RigidBody { if(irb == null) throw new Error('err'); return irb; }

export const GRAVITY: number = 30.0;
export const JUMP_SPEED: number = 19.0;

export let grounded: boolean = false;      export function isGrounded(g: boolean) { grounded = g; }     export function land(): void { isGrounded(true); isJumping(false); isWantsJump(false); }
export let jumping: boolean = false;       export function isJumping(j: boolean) { jumping = j; }
export let wantsJump: boolean = false;     export function isWantsJump(j: boolean) { wantsJump = j; }

const floorY = -2.0; // temp ground!

/**
 * Set
 */
export function set(pos: [number, number, number] = [0, 0, 0]): RigidBody {
    const p = vec3.fromValues(pos[0], pos[1], pos[2]);
    const velocity = vec3.create();
    const verticalVel = 0.0;
    const size = vec3.create();

    const rb: RigidBody = {
        position: p,
        velocity: velocity,
        verticalVel: verticalVel,
        size: size
    };
    irb = rb;
    return rb;
}

/**
 * Get Position
 */
export function getPosition(): vec3 {
    const v = rb().position;
    return v;
}

/**
 * Set Position
 */
export function setPosition(x: number, y: number, z: number): void {
    vec3.set(rb().position, x, y, z);
}

export function setPosition_(pos: vec3): void {
    vec3.set(rb().position, pos[0], pos[1], pos[2]);
}

/**
 * Get Velocity
 */
export function getVelocity(): vec3 {
    const v = rb().velocity;
    return v;
}

/**
 * Set Velocity
 */
export function setVelocity(vel: vec3): void {
    vec3.copy(rb().velocity, vel);
}

/**
 * Get Size
 */
export function getSize(): vec3 {
    const v = rb().size;
    return v;
}

/**
 * Set Size
 */
export function setSize(w: number, h: number, d: number): void {
    vec3.set(rb().size, w, h, d);
}

/**
 * Set Gravity
 */
export function setGravity() {
    const MAX_FALL = -50.0;
    const grav = GRAVITY * tick.getDeltaTime();
    rb().verticalVel = Math.max(rb().verticalVel - grav, MAX_FALL);
}

/**
 * Move
 */
// Move
export function move(dir: vec3, speed: number): void {
    const vel = rb().velocity;
    const d = vec3.fromValues(dir[0], 0, dir[2]);

    vec3.normalize(d, d);
    vel[0] = d[0] * speed;
    vel[2] = d[2] * speed;
}

/**
 * Jump
 */
export function jump(g: boolean) {
    if(jumping && g) {
        if(rb().verticalVel < 0.0) {
            jumping = false;
            grounded = false;
            wantsJump = false;
        }
    }
} 

/**
 * Update
 */
// Update
export function update(): void {
    grounded = false;
    setGravity();
    rb().velocity[1] = rb().verticalVel;
}

// Update Ground
export function updateColl(): void {
    if(rb().position[1] <= floorY) {
        rb().position[1] = floorY;
        rb().verticalVel = 0.0;
        land();
    }
}

/**
 * Init
 */
export function init(): void {
    set();
}