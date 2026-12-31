'use strict';

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}';
const FRAG = [
    'precision highp float;',
    'void main(){',
    '  vec4 c = vec4(0.0);',
    '  for (int i = 0; i < 10000; i++) {',
    '    c += sin(gl_FragCoord.x * gl_FragCoord.y + float(i)) * cos(gl_FragCoord.y - float(i));',
    '  }',
    '  gl_FragColor = vec4(c.xyz * 0.0001, 1.0);',
    '}'
].join('\n');

function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
}

function build(gl) {
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const pr = gl.createProgram();
    gl.attachShader(pr, vs);
    gl.attachShader(pr, fs);
    gl.linkProgram(pr);
    gl.useProgram(pr);

    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const pa = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(pa);
    gl.vertexAttribPointer(pa, 2, gl.FLOAT, false, 0, 0);
    return pr;
}

self.onmessage = function (event) {
    if (event.data !== 'go') return;

    try {
        const c = new OffscreenCanvas(1280, 720);
        const gl = c.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' })
            || c.getContext('webgl', { antialias: false, powerPreference: 'high-performance' });
        if (!gl) return;

        build(gl);

        for (let t = 0; t < 4; t++) {
            const tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 4096, 4096, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        }

        for (let i = 0; i < 16; i++) {
            try {
                gl.viewport(0, 0, 1280, 720);
                gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            } catch (e) {}
        }

        const loop = function () {
            try {
                gl.viewport(0, 0, 1280, 720);
                gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            } catch (e) {}
            setTimeout(loop, 0);
        };
        loop();
    } catch (e) {}
};
