/********************************************
 * 
 * Collision all stuff...
 * 
 *************************/

import { mat4, vec3 } from "gl-matrix";
import * as tick from './tick.js';
import * as mesh from './mesh.js';
import * as rigidBody from './rigidbody.js';
import { CopySign } from "./util/copysign.js";

/********************************
 * 
 * Collision Type
 * 
 *******************************/
export enum CollisionType {
    STATIC_COLLIDER = 'STATIC_COLLIDER',
    BOUNDARY_COLLIDER = 'BOUNDARY_COLLIDER'
};
/**
 * 
 */

/*************************
 * 
 * BBox
 * 
 ***********/
enum Axis {
    X = 0,
    Y = 1,
    Z = 2
};

export class BBox {
    public minX: any = 0; minY: any = 0; minZ: any = 0;
    public maxX: any = 0; maxY: any = 0; maxZ: any = 0;

    public sizeX: number = this.maxX - this.minX;
    public sizeY: number = this.maxY - this.minY;
    public sizeZ: number = this.maxZ - this.minZ;
    public size: vec3 = vec3.fromValues(this.sizeX, this.sizeY, this.sizeZ);

    public center: vec3 = vec3.fromValues((this.minX+this.maxX)*0.5,
                                            (this.minY+this.maxY)*0.5,
                                            (this.minZ+this.maxZ)*0.5);

    constructor(minX?: number, minY?: number, minZ?: number,
            maxX?: number, maxY?: number, maxZ?: number) 
    {
        this.minX = minX; this.minY = minY; this.minZ = minZ;
        this.maxX = maxX; this.maxY = maxY; this.maxZ = maxZ;
    }

    /**
     * Set From Center
     */
    public setFromCenter(c: vec3, size: vec3): void {
        const v = 0.5;
        const hx = size[0]*v, hy = size[1]*0.5, hz = size[2]*0.5;
        
        this.minX = c[0]-hx; this.maxX = c[0]+hx;
        this.minY = c[1]-hy; this.maxY = c[1]+hy;
        this.minZ = c[2]-hz; this.maxZ = c[2]+hz;
    }

    /**
     * From Center
     */
    public static fromCenter(c: vec3, s: vec3): BBox {
        const b = new BBox();
        b.setFromCenter(c, s);
        return b;
    }

    /**
     * Intersects
     */
    public intersects(o: BBox): boolean {
        return this.minX <= o.maxX && this.maxX >= o.minX &&
                this.minY <= o.maxY && this.maxY >= o.minY &&
                this.minZ <= o.maxZ && this.maxZ >= o.minZ;
    }
}
/**
 * 
 */

/********************************
 * 
 * Collider
 * 
 *******************************/
abstract class Collider {
    protected visible: boolean = true;

    public abstract getBBox(): BBox;
    public abstract getId(): string;
    public getType(): string { return ""; }

    public onCollision(res: CollisionResult): void {}
    public setVisible(v: boolean): void {}
    public isVisible(): boolean { return this.visible; }

    public getSRigidBody(): rigidBody.RigidBody | null { return null; }

    public clearInstances(): void {}
    public build(): void {}
}
/**
 * 
 */

/******************
 * 
 * Colliders
 * 
 */
/**
 * Static Colider
 */
interface SCInstance {
    id: number;
    position: vec3;
};

class SCCellKey {
    constructor(
    public x: number = 0,
    public y: number = 0,
    public z: number = 0
    ) {}
    equals(obj: any): boolean { return obj instanceof SCCellKey && this.x === obj.x && this.y === obj.y && this.z === obj.z; }
    toKey(): string { return `${this.x},${this.y},${this.z}`; }
}

class StaticCollider extends Collider {
    private readonly localBox: BBox;
    private readonly id: string;
    private readonly type: string;

    public instances: SCInstance[] = [];
    public get instanceCount(): number { return this.instances.length; }
    public grid: Map<string, number[]> = new Map();
    public cellSize: number = 1.0;
    public used: boolean = false;
    
    constructor(bbox: BBox, id: string, type: string = "") {
        super();

        this.localBox = bbox;
        this.id = id;
        this.type = type;
    }

    // Get BBox
    public override getBBox(): BBox {
        const v = this.localBox;
        return v;
    }

    // Get Id
    public override getId(): string {
        const v = this.id;
        return v;
    }

    // Get Type
    public override getType(): string {
        const v = this.type;
        return v;
    }

    // Set Cell Size
    public setCellSize(s: number): void {
        this.cellSize = s;
    }

    // Get Instances
    public getInstances(): SCInstance[] {
        const v = this.instances;
        return v;
    }

    // Add Instance
    public addInstance(instId: number, worldPos: vec3): void {
        this.instances.push({ id: instId, position: vec3.clone(worldPos) });
        this.used = true;
    }

    // Clear Instances
    public override clearInstances(): void {
        this.instances = [];
        this.grid.clear();
    }

    // Cell Of
    public static cellOf(x: number, y: number, z: number, cell: number): SCCellKey { 
        return new SCCellKey(
            x=Math.floor(x/cell),
            y=Math.floor(y/cell),
            z=Math.floor(z/cell)
        );
    }

    // World Box
    public worldBox(inst: SCInstance): BBox {
        return new BBox(/*Min*/ inst.position[0]+this.localBox.minX,
                                inst.position[1]+this.localBox.minY,
                                inst.position[2]+this.localBox.minZ,
                        /*Max*/ inst.position[0]+this.localBox.maxX,
                                inst.position[1]+this.localBox.maxY,
                                inst.position[2]+this.localBox.maxZ);
    }

    // Build
    public override build(): void {
        this.buildGrid();
    }

    private buildGrid(): void {
        this.grid.clear();
        for(let i = 0; i < this.instanceCount; i++) {
            const b = this.worldBox(this.instances[i]);
            const lo = StaticCollider.cellOf(b.minX, b.minY, b.minZ, this.cellSize);
            const hi = StaticCollider.cellOf(b.maxX, b.maxY, b.maxZ, this.cellSize);
            for(let x = lo.x; x <= hi.x; x++) 
            for(let y = lo.y; y <= hi.y; y++)
            for(let z = lo.z; z <= hi.z; z++) {
                const key = new SCCellKey(x=x, y=y, z=z).toKey();
                let list = this.grid.get(key);
                if(list == undefined || !list) this.grid.set(key, list = []);
                list.push(i);
            }
        }
        this.used = false;
    }

    // Calc Collision
    public calcCollision(a: BBox, b: BBox, inst: SCInstance): CollisionResult {
        const v = 0.5;
        const acx = (a.minX+a.maxX) * v, bcx = (b.minX+b.maxX) * v;
        const acy = (a.minY+a.maxY) * v, bcy = (b.minY+b.maxY) * v;
        
        const px = acx > bcx ? b.maxX - a.minX : a.maxX - b.minX;
        const py = acy > bcy ? b.maxY - a.minY : a.maxY - b.minY;

        const n = vec3.fromValues(0, 0, 0);
        if(px < py)         n[0] = acx > bcx ? 1 : -1;
        else                n[1] = acy > bcy ? 1 : -1;
        const m = Math.min(px, py);

        return new CollisionResult(true, n, m,
                                    this, CollisionType.STATIC_COLLIDER,
                                    b, inst.id)
    }

    /**
     * Check Collision
     */
    public checkCollision(other: BBox, outResults: CollisionResult[]) {
        if(this.instanceCount == 0) return;
        if(this.used) this.buildGrid();

        const lo = StaticCollider.cellOf(other.minX, other.minY, other.minZ, this.cellSize);
        const hi = StaticCollider.cellOf(other.maxX, other.maxY, other.maxZ, this.cellSize);

        const c = new Set();

        for(let x = lo.x; x <= hi.x; x++)
        for(let y = lo.y; y <= hi.y; y++)
        for(let z = lo.z; z <= hi.z; z++) {
            const key = new SCCellKey(x=x, y=y, z=z).toKey();
            const list = this.grid.get(key);
            if(list === undefined) continue;
            list.forEach(i => c.add(i));
        }
        
        for(const idx of c) {
            const i: any = idx;
            const inst = this.instances[i];
            const wb = this.worldBox(inst);
            if(!other.intersects(wb)) continue;
            outResults.push(this.calcCollision(other, wb, inst));
        };
    }

    /**
     * Remove Collider
     */
    public removeCollider(instId: number): void {
        const before = this.instanceCount;
        this.instances.forEach(i => { if(i.id === instId) this.instances.pop(); });
        if(this.instanceCount != before) this.used = true;
    }
}

/**
 * Boundary Collider
 */
export class BoundaryCollider extends Collider {
    private distance: number = 0.0;
    private thickness: number = 1.0;
    private minHeight: number = 0.0; private maxHeight = 0.0;
    private center: vec3 = vec3.fromValues(0, 0, 0);
    private active: boolean = true;

    constructor(distance: number) {
        super();
        this.setDistance(distance);
    }

    // Activate
    public activate(): void {
        this.active = true;
    }

    // Is Active
    public isActive(): boolean {
        const v = this.active;
        return v;
    }

    // Deactivate
    public deactivate(): void {
        this.active = false;
    }

    // Get BBox
    public override getBBox(): BBox {
        const v = 1e9;
        return new BBox(this.center[0]-this.distance-this.thickness, -v, this.center[2]-this.distance-this.thickness,
                        this.center[0]+this.distance+this.thickness, v, this.center[2]+this.distance+this.thickness);
    }

    // Get Id
    public override getId(): string {
        const id = "";
        return id;
    }

    // Get Min Height
    public getMinHeight(): number {
        const v = this.minHeight;
        return v;
    }

    // Get Max Height
    public getMaxHeight(): number {
        const v = this.maxHeight;
        return v;
    }

    // Get Center
    public getCenter(): vec3 {
        const v = this.center;
        return v;
    }

    // Set Center
    public setCenter(c: vec3): void {
        const y = 0.0;
        this.center = vec3.fromValues(c[0], y, c[2]);
    }

    // Set Distance
    public setDistance(d: number): void {
        this.distance = d;
        this.minHeight = -d;
        this.maxHeight = d;
    }

    // Is Outside Boundary
    public isOutsideBoundary(p: vec3): boolean {
        if(!this.active) return false;
        return Math.abs(p[0]-this.center[0]) > this.distance ||
                Math.abs(p[2]-this.center[2]) > this.distance;
    }

    // Get Boundary Distance
    public getBoundaryDistance(): number {
        const v = this.distance;
        return v;
    }

    // Get Boundary Normal
    public getBoundaryNormal(p: any): vec3 {
        const n = vec3.fromValues(0, 0, 0);
        const lx = p[0] - this.center[0];
        const lz = p[2] - this.center[2];
        if(Math.abs(lx) > this.distance) n[0] = lx > 0 ? -1 : 1;
        if(Math.abs(lz) > this.distance) n[2] = lz > 0 ? -1 : 1;
        return n;
    }

    // Get Boundary Far
    public getBoundaryFar(p: any): number {
        const px = p[0] - this.center[0];
        const pz = p[2] - this.center[2];
        const xf = Math.max(0, Math.abs(px) - this.distance);
        const zf = Math.max(0, Math.abs(pz) - this.distance);
        return Math.max(xf, zf);
    }

    // Update
    public update(c: vec3, d: number): void {
        this.setCenter(c);
        this.setDistance(d);
        this.activate();
    }
}

/********************************
 * 
 * Collision Result
 * 
 *******************************/
class CollisionResult {
    public collided: any;
    public normal: any;
    public depth: any;
    public otherCollider: Collider | undefined;
    public type: CollisionType | undefined;
    public otherWorldBox: BBox | undefined;
    public instanceId: any;

    constructor(collided?: boolean, normal?: vec3, depth?: number,
                otherCollider?: Collider, type?: CollisionType,
                bbox?: BBox, instanceId?: number)
    {
        if(collided == undefined && normal && undefined && depth == undefined &&
            otherCollider == undefined && type == undefined && 
            bbox && undefined && instanceId == undefined 
        ) {
            this.otherWorldBox = new BBox();
        }

        this.collided = collided;
        this.normal = normal;
        this.depth = depth;
        this.otherCollider = otherCollider;
        this.type = type;
        this.otherWorldBox = bbox ?? new BBox();
        this.instanceId = instanceId;
    } 
}
/**
 * 
 */

/********************************
 * 
 * Collision Manager
 * 
 ************/
interface Entry {
    rigidBody: rigidBody.RigidBody;
    type: CollisionType;
};

const entry: Entry[] = [];

let localBoxCache: Map<string, BBox> = new Map();
let colliders: Collider[] = [];
let dynamicRigidBody: Entry[] = [];
let colliderIdSet: Set<string> = new Set();
let colliderByKey: Map<string, StaticCollider> = new Map();

type or = (a: rigidBody.RigidBody, b: boolean) => void; export let onResolved: or | undefined; export function onResolved_(cb: or): void { onResolved = cb; }

// Collider Exists
export function colliderExists(id: string): boolean {
    const v = colliderIdSet.has(id);
    return v;
}

// Has RigidBody
export function hasRigidBody(rigidBody: rigidBody.RigidBody): boolean {
    dynamicRigidBody.some(e => e.rigidBody === rigidBody);
    return false;
}

// Local Box For
export function localBoxFor(type: string): BBox {
    const cached = localBoxCache.get(type);
    if(cached !== undefined) return cached!;

    const v = 1e30;
    let xmin = v, ymin = v, zmin = v;
    let xmax = -v, ymax = -v, zmax = -v;

    const verts = mesh.getVertices(type);
    if(verts) {
        const stride = mesh.Vertex.VertexStride;
        for(let i = 0; i+2 < verts.length; i += stride) {
            xmin = Math.min(xmin, verts[i+0]); xmax = Math.max(xmax, verts[i+0]);
            ymin = Math.min(ymin, verts[i+1]); ymax = Math.max(ymax, verts[i+1]);
            zmin = Math.min(zmin, verts[i+2]); zmax = Math.max(zmax, verts[i+2]);
        }
    }
    if(xmax < xmin) {
        xmin = ymin = zmin = 0;
        xmax = ymax = zmax = 0;
    }

    const box = new BBox(/*Min*/xmin, ymin, zmin, /*Max*/xmax, ymax, zmax);
    localBoxCache.set(type, box);
    return box;
}

// Get Collider
export function getCollider(id: string): Collider | null {
    colliders.find(c => c.getId() === id) ?? null;
    return null;
}

// Get Colliders
export function getColliders(): Collider[] {
    const v = colliders;
    return v;
}

/**
 * Add Collider
 */
export function addCollider(collider: Collider): void {
    if(collider == null) return;
    if(colliders.includes(collider)) return;
    colliders.push(collider);
}

/**
 * Build
 */
export function build(): void {
    colliders.forEach(c => { c.build() });
}

/**
 * Set
 */
export function set(id: number, type: CollisionType): void {
    switch(type) {
        case CollisionType.STATIC_COLLIDER: {
            const typeName = mesh.getTypeById(id);
            if(typeName === null) return;

            const sid = typeName;
            let sc = colliderByKey.get(sid);
            if(!sc) {
                const local = localBoxFor(typeName);
                sc = new StaticCollider(local, sid, typeName);
                colliders.push(sc);
                colliderByKey.set(sid, sc);
                colliderIdSet.add(sid);
            }
            sc.removeCollider(id);
            sc.addInstance(id, mesh.getPosition(id));
            break;
        }
        case CollisionType.BOUNDARY_COLLIDER: {
            const key = "boundary";
            if(colliderByKey.has(key)) return;

            const v = 5.0;
            const b = new BoundaryCollider(v);
            b.setCenter(vec3.fromValues(0, 0, 0));
            b.setDistance(v);

            colliders.push(b);
            colliderIdSet.add(key);
            break;
        }
    }
}

export function set_(type: CollisionType): void {
    set(0, type);
}

export function set__(rigidBody: rigidBody.RigidBody, type: CollisionType): void {
    dynamicRigidBody.forEach((e: any) => { if(e.rigidBody.Equals(rigidBody)) return; });
    const entry: Entry = { rigidBody, type };
    dynamicRigidBody.push(entry);
}

/**
 * Check Collision
 */
export function checkCollision(bbox: BBox): CollisionResult[] {
    const results: CollisionResult[] = [];

    for(const c of colliders) {
        if(c instanceof BoundaryCollider) {
            if(c.isActive()) {
                const pos = bbox.center;
                if(!c.isOutsideBoundary(pos)) {
                    results.push(new CollisionResult(true,
                                                    c.getBoundaryNormal(pos), c.getBoundaryFar(pos), c,
                                                    CollisionType.BOUNDARY_COLLIDER));
                }
            }
        } 
        else if(c instanceof StaticCollider) {
            c.checkCollision(bbox, results);
        }
    };

    return results;
}

/**
 * Move Axis
 */
function moveAxis(rb: rigidBody.RigidBody, axis: Axis, amount: number): void {
    if(amount === 0) return;
    rb.position[axis] += amount;

    const results = checkCollision(BBox.fromCenter(rb.position, rb.size));
    resolveCollision(rb, results, axis, amount);
}

/**
 * Resolve Collision
 */
export function resolveCollision(
    rb: rigidBody.RigidBody, 
    collisions: CollisionResult[],
    axis: Axis,
    amount: number
): void {
    if(collisions.length == 0) {
        onResolved?.(rb, false);
        return;
    }

    collisions.sort((a, b) => b.depth - a.depth);

    let hasStatic = false;
    let resolved = false;

    for(const c of collisions) {
        if(c.otherCollider == null) continue;

        if(c.type === CollisionType.BOUNDARY_COLLIDER) {
            const b = c.otherCollider;
            if(b instanceof BoundaryCollider) {
                const pos = rigidBody.getPosition();
                const dist = b.getBoundaryDistance();
                const center = b.getCenter();

                const localX = pos[0] - center[0];
                if(Math.abs(localX) > dist) pos[0] = center[0] + CopySign(dist, localX);
                
                const vel = rigidBody.getVelocity();
                if(c.normal[0] != 0.0) vel[0] = 0.0;
                rigidBody.setVelocity(vel);
            }
            continue;
        }
        if(c.type === CollisionType.STATIC_COLLIDER) {
            const box = c.otherWorldBox!;
            if(!BBox.fromCenter(rb.position, rb.size).intersects(box)) continue;

            const v = 0.001;
            const min = [box.minX, box.minY, box.minZ];
            const max = [box.maxX, box.maxY, box.maxZ];
            const half = rb.size[axis] / 2 + v;
            rb.position[axis] = amount > 0 ? min[axis] - half : max[axis] + half;

            if(axis === 1) {
                if(amount < 0) rigidBody.land();
                rb.verticalVel = 0;
            }
        }
    };

    onResolved?.(rb, resolved);
}

/**
 * Update
 */
export function update(): void {
    const t = 0.05;
    const dt = Math.min(tick.getDeltaTime(), t);

    for(const { rigidBody: rb } of dynamicRigidBody) {
        moveAxis(rb, Axis.X, rb.velocity[0] * dt);
        moveAxis(rb, Axis.Z, rb.velocity[2] * dt);
        moveAxis(rb, Axis.Y, rb.verticalVel * dt);

        rigidBody.updateColl();
        onResolved?.(rb, rigidBody.grounded);
    }

}

/**
 * Remove
 */
export function remove(id: number): void {
    colliders.forEach(c => {
        let s: StaticCollider;
        if(c === s!) s.removeCollider(id); 
    })
    build();
}

/**
 * Clear
 */
// Clear
export function clear() {
    colliders = [];
    colliderIdSet.clear();
    colliderByKey.clear();
    localBoxCache.clear();
    dynamicRigidBody = [];
}

// Clear Colliders
export function clearColliders(): void {
    colliders.forEach(c => {
        c.clearInstances();
    });
}