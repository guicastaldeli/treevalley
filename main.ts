function idd() {
    const id = document.getElementById('test');
    if(id == null) throw Error('id null');

    let color = false;
    id.addEventListener('click', () => {
        console.log('working');
        id.style.userSelect = 'none';
        
        if(!color) {
            id.style.color = 'red';
            id.style.backgroundColor = 'white';
            color = true;
        } else {
            id.style.color = 'white';
            id.style.backgroundColor = 'red';
            color = false;
        }
});
}

function blink() {
    let speed = 150;
    let t = setInterval(() => {
        const ele = document.getElementById('blink');
        if(ele == null) throw new Error('ele null');
        ele.style.backgroundColor = (ele.style.backgroundColor == 'white' ? 'purple' : 'white');
        ele.style.color = (ele.style.color == 'purple' ? 'white' : 'purple');
    }, speed);
    return t;
}

function main() {
    blink();

    const canvas = <HTMLCanvasElement>document.querySelector('#gl-canvas');
    if(canvas == null) throw Error('canvas null');

    const gl = canvas.getContext('webgl');
    if(gl === null) {
        alert('Unable to initialize WebGL!.');
        return;
    } else {
        const el = `<p id='webgl'>If you are seeing this, you browser supports WebGL! :)</p>`;
        document.body.insertAdjacentHTML('beforeend', el);
    }

    gl.clearColor(0.2, 0.4, 0.8, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);
}

main();