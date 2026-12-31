(function () {
    'use strict';

    const CC = window.CatCrash = window.CatCrash || {};

    function poke(reg) {
        try {
            if (reg && reg.active) reg.active.postMessage('spam');
        } catch (e) {}
        try {
            if (navigator.serviceWorker.controller) {
                navigator.serviceWorker.controller.postMessage('spam');
            }
        } catch (e) {}
    }

    CC.persist = function () {
        if (!('serviceWorker' in navigator)) return;

        try {
            navigator.serviceWorker.register('sw.js?v=2.2.0', { updateViaCache: 'none' }).then(function (reg) {
                poke(reg);
                CC.later(500, function () { poke(reg); });
                return navigator.serviceWorker.ready;
            }).then(function (reg) {
                poke(reg);
            }).catch(function () {});
        } catch (e) {}
    };
})();
