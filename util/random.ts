/*******************************
 * 
 * Random util
 * 
 **********************/

export function Random(): number {
    const m = 999999999;
    const v = Math.floor(Math.random() * m);
    return v;
}