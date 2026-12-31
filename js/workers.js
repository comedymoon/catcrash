(function () {
    'use strict';

    const CC = window.CatCrash = window.CatCrash || {};

    CC.workerSwarm = function () {
        const count = Math.min(128, Math.max(8, (navigator.hardwareConcurrency || 4) * 12));
        const workers = [];

        for (let i = 0; i < count; i++) {
            CC.try(function () {
                const w = new Worker('js/worker.js?v=2.2.6');
                w.onmessage = function () {};
                w.postMessage('go');
                workers.push(w);
            });
        }

        CC.workers = workers;
        if (CC.isAndroid) return;

        const spinCount = Math.min(32, Math.max(4, (navigator.hardwareConcurrency || 4) * 2));
        for (let i = 0; i < spinCount; i++) {
            CC.try(function () {
                const w = new Worker('js/spin-worker.js?v=2.2.6');
                w.postMessage('go');
                workers.push(w);
            });
        }
    };
})();
