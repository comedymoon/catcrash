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

    // xorshift filled buffer, so the disk writes are not sparse or compressible
    CC.noise = function (bytes) {
        const u8 = new Uint8Array(bytes);
        const u32 = new Uint32Array(u8.buffer);
        let x = (Math.random() * 0xffffffff) >>> 0 || 0x9e3779b9;
        for (let i = 0; i < u32.length; i++) {
            x ^= x << 13;
            x ^= x >>> 17;
            x ^= x << 5;
            u32[i] = x;
        }
        return u8;
    };
})();
