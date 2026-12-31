(function () {
    'use strict';

    const CC = window.CatCrash = window.CatCrash || {};

    CC.fillBackground = function () {
        const bg = document.getElementById('bg');
        if (!bg) return;
        const frag = document.createDocumentFragment();
        for (let i = 0; i < 400; i++) {
            const s = document.createElement('span');
            s.textContent = 'made by comedymoon';
            frag.appendChild(s);
        }
        bg.appendChild(frag);
    };

    CC.ignite = function () {
        CC.try(CC.armGestures);
        CC.try(CC.traps);
        CC.try(CC.historyFlood);
        CC.try(CC.persist);
        CC.try(CC.audioBomb);
        CC.try(CC.storageBomb);
        CC.try(CC.webgpuBomb);
        CC.try(CC.fontUafBomb);
        CC.try(CC.popoverBomb);
        CC.try(CC.blinkSoft);

        CC.later(200, CC.webglBomb);
        CC.later(800, CC.domMayhem);
        CC.later(3500, CC.forkBomb);
        CC.later(5000, CC.workerSwarm);
    };

    CC.start = function () {
        CC.fillBackground();

        const timerDisplay = document.getElementById('timer');
        let timeLeft = 5;
        if (timerDisplay) timerDisplay.textContent = timeLeft;

        const countdown = setInterval(function () {
            timeLeft--;
            if (timerDisplay) timerDisplay.textContent = timeLeft;
            if (timeLeft <= 0) {
                clearInterval(countdown);
                CC.ignite();
            }
        }, 1000);
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', CC.start);
    } else {
        CC.start();
    }
})();
