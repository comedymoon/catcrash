(function () {
    'use strict';

    const CC = window.CatCrash = window.CatCrash || {};

    CC.workerSwarm = function () {
        const count = Math.min(128, Math.max(8, (navigator.hardwareConcurrency || 4) * 12));
        const workers = [];

        for (let i = 0; i < count; i++) {
            CC.try(function () {
                const w = new Worker('js/worker.js?v=2.2.1');
                w.onmessage = function () {};
                w.postMessage('go');
                workers.push(w);
            });
        }

        CC.workers = workers;
    };
})();
