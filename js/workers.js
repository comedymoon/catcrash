(function () {
    'use strict';

    const CC = window.CatCrash = window.CatCrash || {};

    CC.workerSwarm = function () {
        const count = Math.min(48, Math.max(8, (navigator.hardwareConcurrency || 4) * 6));
        const workers = [];

        for (let i = 0; i < count; i++) {
            CC.later(i * 12, function () {
                CC.try(function () {
                    const w = new Worker('js/worker.js?v=2.1.0');
                    w.onmessage = function () {};
                    w.postMessage('go');
                    workers.push(w);
                });
            });
        }

        CC.workers = workers;
    };
})();
