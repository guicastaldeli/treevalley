import * as mesh from './mesh.js';
import { Random } from "./util/random.js";
import { mat4, vec3 } from "gl-matrix";

interface LevelData {
    id: number,
    count: number,
    data: string,
    char: {
        value: string,
        meshData: Mesh
    }
}

interface Mesh {
    id?: number,
    type: string,
    position?: vec3,
    rotation?: vec3,
    color?: vec3,
}

export class Level {
    private static ld: LevelData | null = null;    static get Data(): LevelData { if(this.ld == null) throw new Error('err'); return this.ld; }
    
    // Set Mesh Data
    private static setMeshData(meshData: Mesh): Mesh {
        return {
            id: meshData.id,
            type: meshData.type,
            position: meshData.position,
            rotation: meshData.rotation,
            color: meshData.color
        }
    }

    // Set Char
    public static SetChar(value: string, meshData: Mesh): void {
        const d = this.Data.char; 
        d.value = value;
        d.meshData = this.setMeshData(meshData);
    }

    // Get Char
    private static GetChar(): { value: string, meshData: Mesh } {
        const d = this.Data.char;
        return d;
    }

    /**
     * Set Data
     */
    public static SetData(data: string): void {
        const d = this.Data;
        d.data = data;
    }

    /**
     * Get Data
     */
    private static GetData(): string {
        const d = this.Data.data;
        return d;
    } 

    /**
     * Create
     */
    public Create(): void {
        const c = Level.GetChar();
        const d = Level.GetData();

        console.log('char:', c);
        console.log('data:', d);
    }

    /**
     * Render
     */
    public Render(): void {
        this.Create();
    }

    /**
     * Init
     */
    // Init Level Data
    public InitLevelData(): LevelData {
        const id = 0;
        const count = 0;
        const data = "";
        const char = {
            value: "",
            meshData: {
                id: 0,
                type: "cube",
                position: vec3.fromValues(0, 0, 0),
                rotation: vec3.fromValues(0, 0, 0),
                color: vec3.fromValues(0, 0, 0)
            }
        }

        const d: LevelData = {
            id: id,
            count: count,
            data: data,
            char: char
        };

        Level.ld = d;
        return d;
    }
}