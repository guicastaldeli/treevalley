/********************************************
 * 
 * Collision all stuff...
 * 
 *************************/

import { mat4, vec3 } from "gl-matrix";
import { RigidBody } from "./rigidbody";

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
class BBox {
    public minX: any = 0; public minY: any = 0; public minZ: any = 0;
    public maxX: any = 0; public maxY: any = 0; public maxZ: any = 0;

    public sizeX: number = this.maxX - this.minX;
    public sizeY: number = this.maxY - this.minY;
    public sizeZ: number = this.maxZ - this.minZ;
    public size: vec3 = vec3.fromValues(this.sizeX, this.sizeY, this.sizeZ);

    public center: vec3 = vec3.fromValues((this.minX+this.maxX)*0.5,
                                            (this.minY+this.maxY)*0.5,
                                            (this.minZ+this.maxX)*0.5);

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
        this.maxZ = c[2]-hz; this.maxZ = c[2]+hz;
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

    public getRigidBody(): RigidBody | null { return null; }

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
    public instanceCount(): number { return this.instances.length; }
    public grid: Map<SCCellKey, Array<number>> = new Map();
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
            Math.floor(x/cell),
            Math.floor(y/cell),
            Math.floor(z/cell)
        );
    }

    // World Box
    public worldBox(inst: SCInstance): BBox {
        return new BBox(inst.position[0]+this.localBox.minX,
                        inst.position[1]+this.localBox.minY,
                        inst.position[2]+this.localBox.minZ,
                        inst.position[0]+this.localBox.maxX,
                        inst.position[1]+this.localBox.maxY,
                        inst.position[2]+this.localBox.maxZ);
    }

    // Build
    public override build(): void {
        this.grid.clear();
        for(let i = 0; i < this.instanceCount(); i++) {
            const b = this.worldBox(this.instances[i]);
            const lo = StaticCollider.cellOf(b.minX, b.minY, b.minZ, this.cellSize);
            const hi = StaticCollider.cellOf(b.maxY, b.maxY, b.maxZ, this.cellSize);
            for(let x = lo.x; x <= hi.x; x++) 
            for(let y = lo.y; y <= hi.y; y++)
            for(let z = lo.z; z <= hi.z; z++) {
                const key = new SCCellKey(x = x, y = y, z = z);
                let list = this.grid.get(key);
                if(!list) this.grid.set(key, list = []);
                list.push(i);
            }
        }
        this.used = true;
    }

    // Calc Collision
    public CalcCollision(a: BBox, b: BBox, inst: SCInstance, idx: number): void {
        const xO = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX);
        const yO = Math.min(b.maxY, b.maxY) - Math.max(b.minY, b.minY);
        const zO = Math.min(b.maxZ, b.maxZ) - Math.max(b.minZ, b.minZ);
    }
}

/**
 * Boundary Collider
 */
class BoundaryCollider extends Collider {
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
    public getBoundaryNormal(p: number): vec3 {
        const n = vec3.fromValues(0, 0, 0);
        const l: any = p - (this.center as any);
        if(Math.abs(l[0]) > this.distance) n[0] = (l[0] > 0) ? 1.0 : -1.0;
        else if(Math.abs(l[2]) > this.distance) n[2] = (l[2] > 0) ? -1.0 : 1.0;
        return n;
    }

    // Get Boundary Far
    public getBoundaryFar(p: number): number {
        const l: any = p - (this.center as any);
        const xf = Math.max(0.0, Math.abs(l[0]) - this.distance);
        const zf = Math.max(0.0, Math.abs(l[2]) - this.distance);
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

    constructor();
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
    rigidBody: RigidBody;
    type: CollisionType;
};

const localBoxCache: Map<string, BBox> = new Map();
const colliders = [];
const dynamicRigidBody = [];
const colliderIdSet: Set<string> = new Set();
const colliderByKey: Map<string, StaticCollider> = new Map();

type onResolved = (a: RigidBody, b: boolean) => void;