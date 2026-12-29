/* 캠순이 서비스 워커(앱 2.14) — 신호가 없는 캠핑장에서도 앱을 열 수 있게 앱 파일만 이 기기에 보관한다.
   · 앱 화면(index.html): 인터넷 먼저 — 3.5초 안에 끝까지 못 받으면 보관본, 받을 때마다 보관본을 새것으로
   · Firebase 묶음(fb-sdk.<해시>.js)·아이콘: 보관본 먼저(이름에 해시가 있거나 거의 안 바뀜)
   · 장비 사진(gear/): 보관본 먼저, 3일 지난 보관본은 뒤에서 새로 받음 · 900장까지
   · ver.json(새 버전 확인)·다른 주소(Firebase 서버·날씨·글꼴·three.js)는 손대지 않음
   짐·배치 같은 자료는 여기서 보관하지 않는다(Firebase 가 이 기기 저장본에 따로 보관). */
'use strict';
const BUILD = "819c47c48d4e";
const SHELL = 'cs-shell-' + BUILD, IMG = 'cs-img';
const BASE = new URL('./', self.location.href).href;
const WALK = new URL('/camsuni-walk/', self.location.href).href; /* 산책 지도 자료(같은 주소의 따로 둔 공개 저장소) */
const SDK_RE = /fb-sdk\.[0-9a-f]{10}\.js/;
const T3_RE = /^tent\/[0-9a-f]{10}\.json$/; /* 실제 모양 텐트 자료 */
const W3_RE = /^walk(3d|4t?)\.[0-9a-f]{10}\.js$/, W4_RE = /^walk4a\/[0-9a-f]{10}\/[a-z_]+\.(webp|json|hdr)$/; /* 3D로 걸어 보기 코드: 처음 누를 때 받아 이 판 보관함에 */
const NAV_WAIT = 3500, IMG_MAX = 900, IMG_AGE = 3 * 864e5;
const W3_FIX = Date.parse('2026-12-28T12:00:00+09:00'), W3_WAIT = 8000, W3_PL = /\/camsuni-walk\/w3\/-?\d[\w.-]*\.json/; /* 2.91 이 올린 3D 자료에 건물이 빠져 있었음: 이때보다 먼저 저장한 것은 새것을 먼저 받아 봄 */
const ICONS = ['manifest.webmanifest', 'icon292-192.png', 'icon292-48.png', 'touch292.png'];
/* 같은 이름으로 사진을 바꾼 장비(앱 2.18 — 타프 4종 세트 사진 → 단품 사진): 새 판이 켜질 때 이 기기 보관본을 지워 바로 새 사진을 받음
   (사진은 '보관본 먼저'라 그대로 두면 3일 동안 옛 사진) · 다음에 같은 이름으로 사진을 바꾸면 이 목록만 바꿈 */
/* 새 그림(앱 2.88): pic/<내용 지문>.webp — 빌드가 채운 목록. 앞의 PICF 개(첫 화면)는 설치할 때, 나머지는 앱이 뜬 뒤(메시지 'pics') 조금씩. 이름이 내용 지문이라 보관본 먼저
   PICX = 철마다 따로인 그림(2.89) { 철: [설치 때 받을 개수, 그림…] } — 지금 철과 곧 올 철만 앱이 부탁(m.s)하고, 부탁에 없는 철은 지움 */
const PICS = ["803aa666be","1487420ad6","fe7c63067e","468dece3e1","2cacc4ae5c","13a3ae9b32","c68503400d","41a5ac6841","31a485250b","e4bbe12b76","66f55f221f","3d39c1bdb7","5eddcedd19","3dfefe8c7b","549942591d","6f0775b71f","0844bf2566","c59d802163","b960ba37c0","36657cdd36","bc7b763c24","b991ad909d","cc1e79be92","64e971a7ba","e275e7deed","9daf73940c","54d0f1f0dd","0709d7ad38","82c0ff0b27","d32348eed7","bfb9c20265","6037f58040","57b7404817","6f890a73fe","9dc862d929","36afffbb18","f3bed7eceb","c4783013a7","3e5e5d7efa","d49187f1fd","e617f95ad0","ed227136b3","5831ab2309","120908ffa0","3bec2ae2b4","75986bf355","cdd8072482","162c251767","652c32f932","8422668bac","07b8b5e88f","0fe13db421","63a61f245e","3fe232fbc1","bc6341b20e","10806120cd","63c1881382","151889ffc8","ebdbe3f953","ce4d337259","87639ae424","524207a861","665e904ee1","9ecd31e426","ef1547c2fc","192eeb0878","9928069693","39e3789a7d","9f6afbaca8","7a95242c51","4587fd795d","cb3ba2046d","f65b346618","2ee8cd96d1","cad326f566","7a921fcf27","7446a40dcf","84dfd985fb","03194899dd","7bc31339eb","517184a30c","ce931fb587","3c2a078113","4fc42333f1","287f61a800","45fcd3519a","d657d17ff3","82dd4ea6b4","d15f34023c","30aa2bc97c","464aeda205","83e17653f1","b72aaa8733","c9060495bc","32e18bb83f","649917356c","04e53dde2c","38a3e2d173","7fe5700837","9caaee49bf","d6d587129b","d93270a30b","910ca85b10","b121a29623","e81d7f8ac6","179897e9da","8a064d1c11","e51b582e10","208109b0f6","cfd37cff95","6d3b00ae63","4b3976b735","5e181adcf0","efc5ae1275","4733fd9349","f7d07cdc5d","7cadd953c8","d37fcae08e","7b2373c0ed","00df2e2775","8e74ec8e08","640cdb2f91","6216b59c10","4f4bb9a611","e5f2d0e4e3","457e66193d","96eb7d45a5","0f8fd593ba","4f40c3075e","2c54e70e89","4679379e62","86ac744158","a48a7b59fe","445729e37a","46180577f3","beb30c1a77","64853642db","425fea6bff","243aea0f75","f8e41d66ec","097e9851b3","d1630d0869","a946343ff1","3b73d06a12","c109204d85","5122e74b69","c3dae1fc69","da0e24ef48","6ff3707938","1c245f7979","4092db5871","a657fe294d","87fe6eba3e","b6587bae63","d907e5147e","4469e3bc7f","a6dd261516","915a8c757c","e6b355aa06","3ac8187a56","e590996618","d37ede91a1","fc9bdba3d6","c13608a215","61f62951dd","c442f4123e","b4e8e320aa","e85bdcd948","c32875c978","f849fea774","cf66d08aef","3aa8cdd425","1caa33d070","641ca05d57"], PICX = {"winter":[29,"ad4ea042ac","49d1dd9601","ca5ddd1606","3180f90a91","aa1a7d2cf2","33777acf61","665f7ede4b","29ca1e7f36","b752ce5972","0c5f148d93","1af81da9b8","dae79cfa07","f580e727c8","7318995cd6","a41df3d1d7","ff4b22b37b","62b4692472","645480bf0d","98458ed007","b760bf7239","dde6797039","31b509410c","6e68641177","829cca7eb7","ef1a1438ca","365b98ad6a","9ee957cba4","a4afbf3c29","c3311ba89f","5f5cbce15e","893839b248","0047c5703a","b1387fd4a8","7065a3da4b","aa6740eb5d","ccf9cbbe54","15e82b5908","2945c5e180","7ddbe9c729","7366c977e1","7e7ef3e0dc","9ebdb4aee8","490c6afa09","1521aa0fd4","1df463c5bd","56339b9dd7","7630a35348","929d31fdb0","32aabb5e1c"],"spring":[27,"a320ba2004","49d1dd9601","2d56ce2aaa","b7dfc2525a","3180f90a91","33777acf61","6b89c7cf0f","b53af66d31","f0871825b8","f2f214c8e4","b752ce5972","0c5f148d93","1af81da9b8","dae79cfa07","f580e727c8","7318995cd6","a41df3d1d7","645480bf0d","98458ed007","31b509410c","6e68641177","829cca7eb7","ef1a1438ca","365b98ad6a","9ee957cba4","707b549364","c1e4341b0d","17f83fe0b5","08cf7e7288","ff859918c4","51cfc584e6","1945ca884a","23a88d96b3","449463cc9b","f0289cec83","053b9b7931","126ab4bfe0","3eda6272bd","71ec0b8698","98ae0a31ff","91bbf7333b","b7bbe022fd","a0d637d2d6","e0fafcab35","e6d63895cd","f639256735","eef9cfcd28"],"summer":[27,"71f9bad1d6","49d1dd9601","5bccc47a12","606a1b4f87","3180f90a91","33777acf61","15aecc1c52","b1ad440f66","0100514b2f","8ff376bbf8","b752ce5972","0c5f148d93","1af81da9b8","dae79cfa07","f580e727c8","7318995cd6","a41df3d1d7","645480bf0d","98458ed007","31b509410c","6e68641177","829cca7eb7","ef1a1438ca","365b98ad6a","9ee957cba4","40fb38b08a","697c4e589b","a6177007df","e7db6c89b6","01413eb977","9f80484ef9","464a7cea74","3afb4e5e3e","0aa6404d17","de4c181352","778d036af7","fa88e7fd8a","f05f9b3641","a53254c044","a82a138f5a","b5819b072c","182279fe96","f1642fc85d","f88ed707ce","00370869ec","10cd2c99c5","e6acd27037"],"autumn":[29,"f00e5276ae","49d1dd9601","f5e5781af5","b9b3e5043c","3180f90a91","33777acf61","f082396fdb","392f4029a6","2770b57515","c78115681d","cd19bf2f89","f5d5d034a8","b752ce5972","0c5f148d93","1af81da9b8","dae79cfa07","f580e727c8","7318995cd6","a41df3d1d7","645480bf0d","98458ed007","31b509410c","6e68641177","829cca7eb7","ef1a1438ca","365b98ad6a","9ee957cba4","600f4ea6c0","c22759d995","99e317a429","39383c18fe","9d2b76560d","a6c1c28fdc","fb7657e360","3136a811d6","766c02c3a7","5140c65c7d","d02d96a7c5","4491872e3f","89407a7110","a4fb745138","06f10eb070","46ce4c8b5a","9b7ea3b4fd","1f4b40b678","2d63302ac6","207a95d12f","84ce194fff","8c15d6fde8"],"성탄":[22,"49d1dd9601","3180f90a91","33777acf61","00e5e37815","73a2779624","b752ce5972","0c5f148d93","1af81da9b8","dae79cfa07","f580e727c8","7318995cd6","a41df3d1d7","645480bf0d","98458ed007","31b509410c","6e68641177","829cca7eb7","ef1a1438ca","365b98ad6a","9ee957cba4","c6627498c3","165ab332b6","ba9cc040c7","072556d950","cf70f2e1a3","ccdb331b51","17e53f997f","4fdebb6f8a","8bdfe91bdf","1d0dc1fa62","fb754ffe69","7a6d51d744","41f78407bc","2dee8a1fce","00d46a2979","aff73af403","a45b5f6779","86f2555bda","134d30ba3e","122f76ad0f","467d52b5df","6794a296ed","3e68e985f8","9ff663c260","765c6bd7cd","72e572a556","d739c1def6"],"새해":[0,"94406d5da0","f1eded915c","413247f0ac","88c648f54a","da1194b316","dd0d0d6f55","24d06620f3","a70cb10ac6","a152cbf649","19d3c18f92","1c5b61f1b6","8a7bc78273","b4c837674d","a269abf1f7","e0f80eb543","c7ebfc8bd4"]}, PICF = 24, PIC = 'cs-pic';
/* 설치할 때의 계절(날짜로만 — core.js seaAuto 와 같게). 직접 고른 계절·성탄·새해는 앱이 뜬 뒤 부탁 */
function sea0() { const d = new Date(), n = (d.getMonth() + 1) * 100 + d.getDate(), x = PICX[n >= 1115 || n < 301 ? 'winter' : n < 601 ? 'spring' : n < 901 ? 'summer' : 'autumn'] || [0]; return x.slice(1, 1 + x[0]); }
/* 텐트 팁(앱 2.93): tip/<내용 지문>.json·.webp — 본 것만 보관. TIPS[0] = 글, 나머지는 그림 */
const TIPS = ["97495ff14d.json","8bdf8b2029.webp","5a4a1fa542.webp","82fb8fb947.webp","33d1b3b924.webp","2359ee32fd.webp","d7e3320122.webp","9bf3287879.webp","276404f66f.webp","9a3bc01bff.webp","11166b4142.webp","7465e4bef1.webp","be108a41fb.webp","6082f9bb7c.webp","4937624775.webp","e446661406.webp","289997f0e7.webp","155e9ca13e.webp","cba3241d85.webp","6327e657e7.webp","9fc954e1a4.webp","29ce766bfc.webp","f9d6053cfc.webp","f48b2032cf.webp","56cca8d8c4.webp","a2850c967e.webp","5ae51be511.webp","eeda14314f.webp","5fc086c160.webp","65995c680f.webp","93963a2123.webp","16a9b402c7.webp","289dc1e16b.webp","3b5222c82a.webp","0ca85da5f4.webp","06e4217caa.webp","bc965dfc4d.webp","3745e7dbd9.webp","df3ac9213c.webp","b24c2ce656.webp","864a8eed98.webp","87e8612f4f.webp","9e61903bcd.webp","a7828be45d.webp","99eb7de389.webp","6b5a292a83.webp","386857f931.webp","c6df739e37.webp","04930d958b.webp","baba9e51ae.webp","5fa60c6d2d.webp","9eed125595.webp","6f9cf289c4.webp","dd191a8476.webp","c222331c65.webp","41bd265bd4.webp","39b2878b63.webp","f158e7bc03.webp","bc4c73b698.webp","7d74991667.webp","720da2c474.webp","95682a00bc.webp","337116fc87.webp","84e1b9f85c.webp","2080ede9bf.webp","9c41251431.webp","a31c4df622.webp","11bdd73399.webp","48ca1dab20.webp","e5086e4d4a.webp","04990a6684.webp","4c5ede2301.webp","62e936572e.webp","9503bec7c0.webp","2cee34771a.webp","77149707dd.webp","7bb3c8bf41.webp","8c11f41af3.webp","5e268d95fa.webp","e3429902ed.webp","e4b909d61a.webp","2fa169adaa.webp","dfa0ede4e8.webp","c79c5da7d2.webp","749b71f09c.webp","3446e6837c.webp","c820c49c99.webp","9603616823.webp","087608d11e.webp","1a7cba593e.webp","7dcebb310c.webp","5f8f6b1b4f.webp","fb9404d7ab.webp","ea136221d5.webp","5913da87e2.webp","f6d2295d2f.webp","5c697a6124.webp","19232e4a32.webp","b1be0f3aaf.webp","789437d451.webp","2b2a3fda94.webp","3150180550.webp","97f569a0b5.webp","67dec8888b.webp","87bdcd56f6.webp","87648abfab.webp","7e0d5779c0.webp","b2051f044c.webp","571ef5298c.webp","62a61ddc45.webp","a8a60e0bb0.webp","123b6a2574.webp","691755d076.webp","4bbcae5e99.webp","ae81606f3d.webp","9c4cb2e3a5.webp","824655446c.webp"], TIP = 'cs-tip', TIP_RE = /^tip\/[0-9a-f]{10}\.(json|webp)$/;
/* 실사풍 걷기 그림(3.00): walk4a/<내용 지문>/ — 따로 보관하고 다시 받지 않음. 새 판이 켜지면 지금 지문이 아닌 것만 지움 */
const W4A = "walk4a/4091ba6175/", W4C = 'cs-walk4';
const RENEW = ['p_recta_l', 'p_recta_m', 'p_hexa_l', 'p_hexa_m'];

/* 같은 화면을 가리키는 주소는 한 칸에: ?j=초대코드·#…는 빼고 index.html 은 폴더 주소로 */
function navKey(url) {
  const u = new URL(url);
  u.search = ''; u.hash = '';
  if (/\/index\.html$/.test(u.pathname)) u.pathname = u.pathname.replace(/index\.html$/, '');
  return u.href;
}
/* 다른 곳을 거쳐 온 응답은 화면 열기에 쓸 수 없어(브라우저가 막음) 새 응답으로 다시 만듦 */
function plain(r) {
  if (!r.redirected) return Promise.resolve(r);
  return r.blob().then(function (b) { return new Response(b, { status: r.status, statusText: r.statusText, headers: r.headers }); });
}

function picFill(list) {
  return caches.open(PIC).then(function (c) {
    return c.keys().then(function (ks) {
      const have = {}; ks.forEach(function (k) { have[k.url] = 1; });
      const q = list.map(function (h) { return new URL('pic/' + h + '.webp', BASE).href; }).filter(function (u) { return !have[u]; });
      const one = function () { const u = q.shift(); return u ? c.add(u).catch(function () { /* 다음에 다시 */ }).then(one) : null; };
      return Promise.all([one(), one(), one()]);
    });
  });
}
/* 목록에 없는 옛 그림은 새 판이 다 받은 뒤에 지움 */
function picTidy(list) {
  const keep = {}; list.forEach(function (h) { keep[new URL('pic/' + h + '.webp', BASE).href] = 1; });
  return caches.open(PIC).then(function (c) { return c.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return !keep[k.url]; }).map(function (k) { return c.delete(k); })); }); });
}
self.addEventListener('message', function (e) {
  /* 판 번호가 같은 화면의 부탁만 들음 — 다른 판 화면과 엇갈려 그 판 그림을 지우지 않게 */
  const m = e.data; if (!m || m.b !== BUILD || m.t !== 'pics' || !PICS.length) return;
  const s = (m.s || []).filter(function (k) { return PICX[k]; }), all = s.reduce(function (a, k) { return a.concat(PICX[k].slice(1)); }, []).concat(PICS);
  e.waitUntil(picFill(all).then(function () { return picTidy(all); }).then(function () { return s.indexOf('새해') >= 0 && caches.open(PIC); }).then(function (c) {
    /* 새해 그림이 이 기기에 다 있을 때만 앱에 알림 — 없으면 앱이 겨울 그림을 씀 */
    return c && Promise.all(PICX['새해'].slice(1).map(function (h) { return c.match(new URL('pic/' + h + '.webp', BASE).href); })).then(function (r) { if (r.every(Boolean) && e.source) e.source.postMessage('ny-ok'); });
  }).catch(function () { /* 다음에 다시 */ }));
});

/* 팁을 본 적 있는 기기: 새 판의 팁 글을 미리 받아 둠(집에서 새 판을 받고 신호 없는 곳에서 열어도 보이게) · 새 판이 켜지면 없어진 것만 지움 */
function tipNext() {
  return Promise.resolve().then(function () { return caches.has(TIP); }).then(function (y) { return y && TIPS.length && caches.open(TIP).then(function (c) { const u = new URL('tip/' + TIPS[0], BASE).href; return c.match(u).then(function (h) { return h || Promise.race([c.add(u), new Promise(function (r) { setTimeout(r, 5000); })]); }); }); }).catch(function () { /* 다음에 열 때 */ });
}
function tipTidy() {
  const k = {}; TIPS.forEach(function (f) { k[new URL('tip/' + f, BASE).href] = 1; });
  return Promise.resolve().then(function () { return caches.has(TIP); }).then(function (y) { return y && caches.open(TIP).then(function (c) { return c.keys().then(function (ks) { return Promise.all(ks.filter(function (q) { return !k[q.url]; }).map(function (q) { return c.delete(q); })); }); }); }).catch(function () { /* 다음에 */ });
}
function w4Tidy() {
  const p = new URL(W4A, BASE).href;
  return Promise.resolve().then(function () { return caches.has(W4C); }).then(function (y) { return y && W4A && caches.open(W4C).then(function (c) { return c.keys().then(function (ks) { return Promise.all(ks.filter(function (q) { return q.url.indexOf(p) !== 0; }).map(function (q) { return c.delete(q); })); }); }); }).catch(function () { /* 다음에 */ });
}
self.addEventListener('install', function (e) {
  /* 앱 화면과 그 화면이 부르는 Firebase 묶음을 같이 보관 — 묶음 이름은 받은 화면에서 읽어 서로 어긋나지 않게 */
  e.waitUntil(caches.open(SHELL).then(function (c) {
    return fetch(BASE).then(function (r) {
      if (!r.ok) throw new Error('shell ' + r.status);
      return plain(r);
    }).then(function (r) {
      return r.clone().text().then(function (html) {
        const m = SDK_RE.exec(html), need = [c.put(BASE, r)];
        if (m) need.push(c.add(new URL(m[0], BASE).href));
        ICONS.forEach(function (f) { need.push(c.add(new URL(f, BASE).href).catch(function () { /* 아이콘은 없어도 앱은 열림 */ })); });
        return Promise.all(need);
      });
    });
  }).then(tipNext).then(function () { return Promise.race([picFill(PICS.slice(0, PICF).concat(sea0())).catch(function () { /* 그림은 없어도 앱은 열림 */ }), new Promise(function (r) { setTimeout(r, 8000); })]); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('cs-shell-') === 0 && k !== SHELL; }).map(function (k) { return caches.delete(k); }));
  }).then(function () {
    return caches.open(IMG).then(function (c) {
      return Promise.all(RENEW.reduce(function (a, id) { return a.concat(['gear/' + id + '.webp', 'gear/th/' + id + '.webp']); }, []).map(function (p) { return c.delete(new URL(p, BASE).href, { ignoreSearch: true }); }));
    });
  }).catch(function () { /* 보관 공간을 못 열면 3일 뒤 새로 받음 */ }).then(tipTidy).then(w4Tidy).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.url.indexOf(WALK) === 0) { const f = req.url.slice(WALK.length); if (/^(w[34]\/)?index\.json$/.test(f)) e.respondWith(walkIndex(e, req)); else if (/^((w[34]|n4)\/)?[\w.-]+\.json$/.test(f)) e.respondWith(img(e, req)); return; }
  if (req.url.indexOf(BASE) !== 0) return;
  const rel = req.url.slice(BASE.length).split(/[?#]/)[0];
  if (req.mode === 'navigate') { e.respondWith(nav(e, req)); return; }
  if (rel === 'ver.json' || rel === 'sw.js') return;
  if (SDK_RE.test(rel) && rel.indexOf('/') < 0) { e.respondWith(cacheFirst(req, SHELL)); return; }
  if (T3_RE.test(rel)) { e.respondWith(cacheFirst(req, SHELL)); return; }
  if (W3_RE.test(rel)) { e.respondWith(cacheFirst(req, SHELL)); return; }
  if (/^pic\/[0-9a-f]{10}\.webp$/.test(rel)) { e.respondWith(cacheFirst(req, PIC)); return; }
  if (TIP_RE.test(rel)) { e.respondWith(cacheFirst(req, TIP)); return; }
  if (ICONS.indexOf(rel) >= 0 || rel === 'icon292-512.png' || rel === 'icon292-512-mask.png') { e.respondWith(cacheFirst(req, SHELL)); return; }
  if (W4_RE.test(rel)) { e.respondWith(cacheFirst(req, W4C)); return; }
  if (/^(gear\/(th\/)?|plan\/)[\w.-]+\.webp$/.test(rel) || /^walk\/((w[34]|n4)\/)?[\w.-]+\.json$/.test(rel)) e.respondWith(img(e, req));
});

/* 앱 2.74: 화면은 끝까지 다 받은 것만 씀 — 예전엔 응답 머리만 오면 '받았다'고 보고 넘겨, 신호가 약해 본문이 멈추면 보관본이 있어도 빈 화면이었음.
   보관본이 있으면 3.5초(새로 고침 단추 ?u= 는 20초) 안에 다 못 받을 때 보관본을 보여 주고, 뒤에서 마저 받아 다음에 열 때 씀 · 보관본이 없으면(처음) 오는 대로 보여 줌.
   새 화면을 보관하기 전에 그 화면이 부르는 Firebase 묶음부터 보관(묶음이 없으면 끊긴 곳에서 새 화면이 안 열림) */
function keepShell(key, blob, r) {
  return caches.open(SHELL).then(function (c) {
    return blob.text().then(function (html) {
      const m = SDK_RE.exec(html), sdk = m && new URL(m[0], BASE).href;
      return (sdk ? c.match(sdk).then(function (h) { return h || c.add(sdk); }) : Promise.resolve()).then(function () { return c.put(key, new Response(blob, { status: r.status, statusText: r.statusText, headers: r.headers })); });
    });
  });
}
function nav(e, req) {
  const key = navKey(req.url), wait = /[?&]u=[0-9a-f]/.test(req.url) ? 20000 : NAV_WAIT;
  const usable = function (r) { return r.ok && r.type === 'basic' && !r.redirected; };
  const saved = caches.open(SHELL).then(function (c) { return c.match(key).then(function (r) { return r || c.match(BASE); }); }).catch(function () { return null; });
  const net = fetch(req);
  /* 뒤에서 끝까지 받아 보관(보여 준 것과 따로) */
  const full = net.then(function (r) { if (!usable(r)) return null; const cp = r.clone(); return cp.blob().then(function (b) { return { b: b, r: r }; }); });
  e.waitUntil(full.then(function (x) { return x && keepShell(key, x.b, x.r); }).catch(function () { /* 다음에 다시 */ }));
  return saved.then(function (old) {
    if (!old) return net;
    return new Promise(function (res) {
      const t = setTimeout(function () { res(old); }, wait);
      full.then(function (x) { clearTimeout(t); if (x) res(new Response(x.b, { status: x.r.status, statusText: x.r.statusText, headers: x.r.headers })); else net.then(res); }, function () { clearTimeout(t); res(old); });
    });
  });
}

function cacheFirst(req, name) {
  return caches.open(name).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(req).then(function (r) { if (r.ok && r.type === 'basic') c.put(req, r.clone()); return r; });
    });
  });
}

/* 산책 지도 색인은 새것 먼저(새 캠핑장이 바로 보이고, 자료를 내리면 카드도 바로 숨음) · 신호가 없을 때만 보관본 */
function walkIndex(e, req) {
  return caches.open(IMG).then(function (c) {
    return c.match(req).then(function (hit) {
      const g = fetch(req).then(function (r) {
        if (r.ok && r.type === 'basic') { const cp = r.clone(); e.waitUntil(c.put(req, cp).catch(function () { /* 저장 공간 부족 */ })); }
        else if (r.status === 404 || r.status === 410) e.waitUntil(c.delete(req));
        else if (hit) return hit; /* 5xx, 429 */
        return r;
      }, function (x) { if (hit) return hit; throw x; });
      if (!hit) return g;
      e.waitUntil(g.catch(function () { /* 다음에 */ })); return Promise.race([g, new Promise(function (ok) { setTimeout(function () { ok(hit); }, 4000); })]); /* 더디면 저장한 것 먼저, 받기는 이어 감 */
    });
  });
}
function img(e, req) {
  return caches.open(IMG).then(function (c) {
    const get = function () {
      return fetch(req).then(function (r) {
        if (r.ok && r.type === 'basic') { const cp = r.clone(); e.waitUntil(c.put(req, cp).then(function () { return trim(c); }).catch(function () { /* 저장 공간 부족 */ })); }
        return r;
      });
    };
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      if (!hit) return get();
      const d = Date.parse(hit.headers.get('date') || '') || 0;
      if (d < W3_FIX && W3_PL.test(req.url)) { /* 끝까지 받은 것만 새것으로. 8초가 넘으면 저장한 것을 먼저 보이고 받기는 이어 감 */
        const g = fetch(req).then(function (r) { if (!r.ok || r.type !== 'basic') return hit; const cp = r.clone(); return c.put(req, cp).catch(function () { return r.clone().arrayBuffer(); /* 저장 공간 부족 */ }).then(function () { return r; }); }).catch(function () { return hit; });
        e.waitUntil(g); return Promise.race([g, new Promise(function (ok) { setTimeout(function () { ok(hit); }, W3_WAIT); })]);
      }
      if (Date.now() - d > IMG_AGE) e.waitUntil(get().catch(function () { /* 오프라인 — 보관본 그대로 */ }));
      return hit;
    });
  });
}
function trim(c) {
  return c.keys().then(function (ks) { return ks.length > IMG_MAX ? Promise.all(ks.slice(0, ks.length - IMG_MAX).map(function (k) { return c.delete(k); })) : null; });
}
