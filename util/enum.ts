/*******************************
 * 
 * Get Enum Keys and Values util class.
 * 
 **********************/

export class Enum {
    constructor() {}

    /**
     * Get Enum Keys
     */
    public static Keys(type: any): any {
        return Object.keys(type);
    }

    /**
     * Get Enum Values
     */
    public static Values(type: any): any {
        return type[Enum.Keys(type).filter((key: any) => {
            const v = type[key];
            return v;
        })];
    }

    /**
     * Get Enum Value
     */
    public static Value(type: any, key: any): any {
        return type[Enum.Keys(type).filter((k: any) => {
            const v = key === k;
            return v;
        })];
    }
}




