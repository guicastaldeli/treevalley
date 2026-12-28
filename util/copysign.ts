/*******************************
 * 
 * Copysign-equivalent util class.
 * 
 **********************/

export function CopySign(v: number, s: number): number {
    const r = s < 0 || Object.is(s, -0) ? -Math.abs(v) : Math.abs(v);
    return r;
}