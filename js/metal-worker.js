'use strict';

const COMPUTE = `
@group(0) @binding(0) var<storage, read_write> data : array<u32>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) gid: vec3u) {
    var x: u32 = gid.x;
    for (var i: u32 = 0u; i < 4096u; i++) {
        for (var j: u32 = 0u; j < 4096u; j++) {
            x = (x * 1664525u + 1013904223u) ^ (i + j);
        }
    }
    data[gid.x % 1024u] = x;
}
`;

const VERT = `
@vertex fn vs(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4f {
    var p = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(0.0, 1.0));
    return vec4f(p[vi], 0.0, 1.0);
}
@fragment fn fs() -> @location(0) vec4f {
    return vec4f(0.1, 0.0, 0.0, 1.0);
}
`;

self.onmessage = async function (event) {
    const canvas = event.data && event.data.canvas;
    if (!canvas || !navigator.gpu) return;

    let adapter;
    try {
        adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
    } catch (e) {
        return;
    }
    if (!adapter) return;

    let device;
    try {
        device = await adapter.requestDevice();
    } catch (e) {
        return;
    }

    device.lost.catch(function () {});
    if (device.addEventListener) device.addEventListener('uncapturederror', function () {});

    let ctx;
    let format = 'bgra8unorm';
    try {
        format = navigator.gpu.getPreferredCanvasFormat ? navigator.gpu.getPreferredCanvasFormat() : format;
        ctx = canvas.getContext('webgpu');
        if (!ctx) return;
        ctx.configure({ device: device, format: format, alphaMode: 'opaque' });
    } catch (e) {
        return;
    }

    let computePipe;
    let bg;
    let renderPipe;
    try {
        const buf = device.createBuffer({
            size: 4096,
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
        });
        const cmod = device.createShaderModule({ code: COMPUTE });
        computePipe = await device.createComputePipelineAsync({
            layout: 'auto',
            compute: { module: cmod, entryPoint: 'main' }
        });
        bg = device.createBindGroup({
            layout: computePipe.getBindGroupLayout(0),
            entries: [{ binding: 0, resource: { buffer: buf } }]
        });
        self._metalKeep = [device, buf, computePipe, bg];

        const rmod = device.createShaderModule({ code: VERT });
        renderPipe = device.createRenderPipeline({
            layout: 'auto',
            vertex: { module: rmod, entryPoint: 'vs' },
            fragment: {
                module: rmod,
                entryPoint: 'fs',
                targets: [{ format: format }]
            }
        });
    } catch (e) {
        return;
    }

    const present = function () {
        try {
            const view = ctx.getCurrentTexture().createView();
            const enc = device.createCommandEncoder();
            const pass = enc.beginRenderPass({
                colorAttachments: [{
                    view: view,
                    loadOp: 'clear',
                    storeOp: 'store',
                    clearValue: { r: 0, g: 0, b: 0, a: 1 }
                }]
            });
            pass.setPipeline(renderPipe);
            pass.draw(3);
            pass.end();
            device.queue.submit([enc.finish()]);
        } catch (e) {}
        if (typeof self.requestAnimationFrame === 'function') {
            self.requestAnimationFrame(present);
        } else {
            setTimeout(present, 16);
        }
    };

    const longSubmit = function () {
        try {
            const enc = device.createCommandEncoder();
            const pass = enc.beginComputePass();
            pass.setPipeline(computePipe);
            pass.setBindGroup(0, bg);
            pass.dispatchWorkgroups(2048);
            pass.end();
            device.queue.submit([enc.finish()]);
        } catch (e) {}
    };

    present();
    setTimeout(function () {
        longSubmit();
        setInterval(longSubmit, 750);
    }, 2000);
};
