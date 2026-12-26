let lastTime = 0;
let deltaTime = 0;

// Get Delta TIme
export function getDeltaTime(): number {
    const v = deltaTime;
    return v;
}

/**
 * Update
 */
export function update(): number {
    const currentTime = performance.now();
    deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;
    return deltaTime;
}