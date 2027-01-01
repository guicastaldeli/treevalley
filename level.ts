import * as mesh from './mesh.js';
import { Random } from "./util/random.js";

interface LevelData {
    id: number,
    count: number,
    char: {
        value: string,
        meshType: string   
    }
}

export class Level {
    private ld: LevelData | null = null;    static get Data(): LevelData { if(this.ld == null) throw new Error('err'); return this.ld; }
    
    // Set Char
    public static SetChar(value: string, meshType: string): void {
        const d = this.Data.char; 
        d.value = value;
        d.meshType = meshType;
    }

    // Get Char
    private static GetChar(): { value: string, meshType: string } {
        const d = this.Data.char;
        return d;
    }

    /**
     * Create
     */
    public Create(): void {
        const c = Char();
    }

    /**
     * Render
     */
    public Render(): void {

    }
}