(function () {
    'use strict';

    const CC = window.CatCrash = window.CatCrash || {};

    CC.try = function (fn) {
        try {
            return fn.apply(null, Array.prototype.slice.call(arguments, 1));
        } catch (e) {
            return undefined;
        }
    };

    CC.rand = function (n) {
        return Math.floor(Math.random() * n);
    };

    CC.later = function (ms, fn) {
        return setTimeout(function () { CC.try(fn); }, ms);
    };

    CC.every = function (ms, fn) {
        const loop = function () {
            CC.try(fn);
            setTimeout(loop, ms);
        };
        setTimeout(loop, ms);
    };

    CC.sleep = function (ms) {
        return new Promise(function (resolve) { setTimeout(resolve, ms); });
    };

    CC.onGesture = function (fn) {
        CC._gestures = CC._gestures || [];
        CC._gestures.push(fn);
        if (CC._gestureFired) CC.try(fn);
    };
})();
