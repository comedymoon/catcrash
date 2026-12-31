'use strict';

self.onmessage = function (event) {
    if (event.data !== 'go') return;
    let x = 0x9e3779b9;
    while (true) {
        x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
        x = (x ^ (x >>> 16)) >>> 0;
        x = Math.imul(x, 2246822519) >>> 0;
    }
};
