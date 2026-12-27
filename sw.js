/* 캠순이 서비스 워커(앱 2.14) — 신호가 없는 캠핑장에서도 앱을 열 수 있게 앱 파일만 이 기기에 보관한다.
   · 앱 화면(index.html): 인터넷 먼저 — 3.5초 안에 끝까지 못 받으면 보관본, 받을 때마다 보관본을 새것으로
   · Firebase 묶음(fb-sdk.<해시>.js)·아이콘: 보관본 먼저(이름에 해시가 있거나 거의 안 바뀜)
   · 장비 사진(gear/): 보관본 먼저, 3일 지난 보관본은 뒤에서 새로 받음 · 900장까지
   · ver.json(새 버전 확인)·다른 주소(Firebase 서버·날씨·글꼴·three.js)는 손대지 않음
   짐·배치 같은 자료는 여기서 보관하지 않는다(Firebase 가 이 기기 저장본에 따로 보관). */
'use strict';
const BUILD = "cc03167b2272";
const SHELL = 'cs-shell-' + BUILD, IMG = 'cs-img';
const BASE = new URL('./', self.location.href).href;
const WALK = new URL('/camsuni-walk/', self.location.href).href; /* 산책 지도 자료(같은 주소의 따로 둔 공개 저장소) */
const SDK_RE = /fb-sdk\.[0-9a-f]{10}\.js/;
const W3_RE = /^walk3d\.[0-9a-f]{10}\.js$/; /* 3D로 걸어 보기 코드: 처음 누를 때 받아 이 판 보관함에 */
const NAV_WAIT = 3500, IMG_MAX = 900, IMG_AGE = 3 * 864e5;
const ICONS = ['manifest.webmanifest', 'icon290-192.png', 'icon290-48.png', 'touch290.png'];
/* 같은 이름으로 사진을 바꾼 장비(앱 2.18 — 타프 4종 세트 사진 → 단품 사진): 새 판이 켜질 때 이 기기 보관본을 지워 바로 새 사진을 받음
   (사진은 '보관본 먼저'라 그대로 두면 3일 동안 옛 사진) · 다음에 같은 이름으로 사진을 바꾸면 이 목록만 바꿈 */
/* 새 그림(앱 2.88): pic/<내용 지문>.webp — 빌드가 채운 목록. 앞의 PICF 개(첫 화면)는 설치할 때, 나머지는 앱이 뜬 뒤(메시지 'pics') 조금씩. 이름이 내용 지문이라 보관본 먼저
   PICX = 철마다 따로인 그림(2.89) { 철: [설치 때 받을 개수, 그림…] } — 지금 철과 곧 올 철만 앱이 부탁(m.s)하고, 부탁에 없는 철은 지움 */
const PICS = ["0690622fbf","ea7030bb21","c9abc2a98b","23abad8459","9a62c5b4bc","1feb73b775","b22ccfdacd","63ea4d5076","8c2f12749c","fe990edebe","58aaeb7d09","352816e4d3","dbca4f4437","f68f04b7f0","57a699790f","a17838a4be","1cd5268d5d","55fe6f5772","5ca48c6e2d","09acfcff48","9449098568","1eeb240ce9","8e8fb01566","c167a5c26e","679c6fb4e4","c048599121","94d9f4c2e7","a897e7caac","e2eac2f938","57759c95df","4b83b05b50","ae6aaee561","04431b2ae6","4bdbd7815c","3b674fbb2a","f76b6caa29","5f06919c72","b301266b0e","e9a4212118","02092219ea","9de796db6a","ffa548a1a8","a8499c5b9f","395df87ea2","d94b32cb08","a6ac7097f2","6a0bd495f5","539dee7996","53646c1e5c","50bfbe36b3","0812cf756b","3906097008","e54d460c7b","b8a2ebbd29","d92e7e75c2","27be910677","1b2bfb6df6","765491b31a","f307af47f2","dd5b15bdf6","d7240b150b","b790885e27","fc8a5a39d4","0f38b0419f","b5dadb9e27","f3a4bd1450","893c14aaef","768dcf66a3","75cad3744a","85de841db5","1b3d6c27ca","7b27ab6602","771a37459a","800c5fe65f","89f114d146","3e1faf22ee","714561d2be","e95ad66d7a","0883ff2480","1fbc687af7","3433d03507","7243997d6f","b1c86bf5da","d2e05e3c37","6b34eb4b43","1cbd61cd6b","9bac53c707","e677e5d31a","6a39d0c306","81f72f480a","44224a6325","70628db1ac","67ff3264e5","dbc2de5140","7272df9f06","73de8af96d","7372d49776","be49c1305e","b629459e66","2dc453a7e3","efd93bac17","90008c05ca","23c3569910","f0ef988d1c","a9a25c2c0d","372664f00b","ebe77bc31a","179cdb1bc5","58a0bcaefb","41b0e5bfac","15f94e9fa8","e5a653d038","d0d98c0131","396fcf6524","b10c93fa98","3d1c087532","6821c8d930","9c6821c8a5","191cfb32f7","57bc20ba2e","c70435d7e4","66744d0ea5","dcca1bcc1f","df75d6612d","00d231f9ad","07c624ea9d","dddd179bc4","347c72c857","74abdf7ba0","b8e10cfe55","8c7621bdec","87d66ca0af","2f00932dd3","1aa5a03e32","b94dace08d","be50c1a29e","a0f4c2c8e1","89af155d04","d303bed307","a7e364fd48","501283e1f7","9eb922395f","26305f539a","012e9f7f46","d99deb5362","73a89b51b6","532e5fd6ce","e9ce35e55c","69a8f821f4","4dfd009705","f088655359","f4988eb302","19afe63cf0","601785bfaa","5bc2f749c1","d7752677b6","b0f328c288","c9b78fa2ed","0b38819afd","905a6d261e","4a55813f3b","0cdee85cd1","a2339504b1","5f116c84fd","5744800f7f","e1dbd3fdff","90f980f960","609e23fac9","78e9762723","59f02248c5","f4debe4d99","7d70b6afce","40f43f5e90","a09444d4ff","2a868a713b","9bb996755e","637542289e","2493398773","20f029a8dc","514fb68f04","926bbd5aa7","9fc4442241","a29224efe1","55614416a2","f230c6b560","d8a72e0f8d","ce4c158fcb","a184ae22cf","34287ef9e3","c7cdf7ab40","7e70217877","9d43d8deb5","63f1bbdf26","4125875ef4","f6c4b386d9","ef3817e34f","7ec257c796","78b2e56414","0f54f06143","4f9f1c0c88","f3a5523e9a","65acfa973e","f0644b3c23","9c9cb7b6b1","b919a6b6dd","dfaf3ea7ae","172937f2d0"], PICX = {"winter":[11,"838a635cf2","e704e544e5","faf560cfc0","ae1d696b04","7fd9fc7614","c7f4f18d00","6ba514f747","f82e83214e","8e08c77d6a","02ac6a7297","99d2631e9c","1fcc067ba0","1cd37d0bb0","9800fbbb0a","08cc3bbc46","884b4acf03","40ce6a7e09","4eedd07bb3","a8bf893116","dbb178d5a5","5c71678e76","b7160eab89","5d6e3de2e9","20dd84da4e","51b866d2ec"],"spring":[7,"a4d375c9af","a6bc9c9a48","3d06356a82","a6fa6784f6","38d88cdb9e","73360d2c97","a5840ae1e7","8992cd3e7f","701d8ea769","44bfcf89f7","2f493c593e","1f68a7401b","7847f90a14","64d09915d5","9c5323090f","72dee0a313","ff47fe48da","17d09074a9","cf3d36b845","ef26d19d3c","95e54e6be7"],"summer":[7,"baef30bfe2","83cda9ac2f","f4645f5e19","bdb02e4b54","c39dd5a43b","03f7d28ced","c4d70e855a","fcdd6614ef","5f6360b1e5","70686209c7","49cc598908","e3d0087fe0","396f620609","abbb7864fc","7bbafe3903","eae3a608a3","f801ea0d92","6cf31e5c3c","b859383674","784ddd885e","5239a652cb"],"autumn":[9,"a1dd3ac540","87c2f73cf5","5f864a48d3","eb817b90d9","c6113dea3a","3541a5660b","f1b85b3041","fa433635c6","6efac257f4","e3ed07c020","5003c2b5df","60b5d1746a","148fc13c75","a17fa3ab8c","295a562fac","66bbee81bd","75a1c901cb","251b51ce42","568b8c9313","b3bc27fce0","66c6b28d27","9dc995f4e6","835019ccf6"],"성탄":[2,"9cc79cdb0b","44a3d09164","96594b5cf4","cc61ebb1d4","68a93d2267","9a5e57a21d","b750338c41","5195936236","db0652bf19","2c93706966","2e15f6ccdc","af63947108","6c1d86b3a7","54a5e09498","d0f196a59c","450410f40c","a7fe3609d7","d8daebe8ee","19ccc3fad9","79ece551bc","30fad9c6bf","7da1625932","5c1f9187f5"],"새해":[0,"aa1318c487","d9b8ceb9ce","3d89480b6e","57c33d6df0","203ccd7a6c","6140a51809","502f350f1b","5043ea4965","408914bf22","3b90b812f5"]}, PICF = 43, PIC = 'cs-pic';
/* 설치할 때의 계절(날짜로만 — core.js seaAuto 와 같게). 직접 고른 계절·성탄·새해는 앱이 뜬 뒤 부탁 */
function sea0() { const d = new Date(), n = (d.getMonth() + 1) * 100 + d.getDate(), x = PICX[n >= 1115 || n < 301 ? 'winter' : n < 601 ? 'spring' : n < 901 ? 'summer' : 'autumn'] || [0]; return x.slice(1, 1 + x[0]); }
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
  }).then(function () { return Promise.race([picFill(PICS.slice(0, PICF).concat(sea0())).catch(function () { /* 그림은 없어도 앱은 열림 */ }), new Promise(function (r) { setTimeout(r, 8000); })]); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('cs-shell-') === 0 && k !== SHELL; }).map(function (k) { return caches.delete(k); }));
  }).then(function () {
    return caches.open(IMG).then(function (c) {
      return Promise.all(RENEW.reduce(function (a, id) { return a.concat(['gear/' + id + '.webp', 'gear/th/' + id + '.webp']); }, []).map(function (p) { return c.delete(new URL(p, BASE).href, { ignoreSearch: true }); }));
    });
  }).catch(function () { /* 보관 공간을 못 열면 3일 뒤 새로 받음 */ }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.url.indexOf(WALK) === 0) { const f = req.url.slice(WALK.length); if (/^(w3\/)?index\.json$/.test(f)) e.respondWith(walkIndex(e, req)); else if (/^(w3\/)?[\w.-]+\.json$/.test(f)) e.respondWith(img(e, req)); return; }
  if (req.url.indexOf(BASE) !== 0) return;
  const rel = req.url.slice(BASE.length).split(/[?#]/)[0];
  if (req.mode === 'navigate') { e.respondWith(nav(e, req)); return; }
  if (rel === 'ver.json' || rel === 'sw.js') return;
  if (SDK_RE.test(rel) && rel.indexOf('/') < 0) { e.respondWith(cacheFirst(req, SHELL)); return; }
  if (W3_RE.test(rel)) { e.respondWith(cacheFirst(req, SHELL)); return; }
  if (/^pic\/[0-9a-f]{10}\.webp$/.test(rel)) { e.respondWith(cacheFirst(req, PIC)); return; }
  if (ICONS.indexOf(rel) >= 0 || rel === 'icon290-512.png' || rel === 'icon290-512-mask.png') { e.respondWith(cacheFirst(req, SHELL)); return; }
  if (/^(gear\/(th\/)?|plan\/)[\w.-]+\.webp$/.test(rel) || /^walk\/(w3\/)?[\w.-]+\.json$/.test(rel)) e.respondWith(img(e, req));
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
    return fetch(req).then(function (r) {
      if (r.ok && r.type === 'basic') { const cp = r.clone(); e.waitUntil(c.put(req, cp).catch(function () { /* 저장 공간 부족 */ })); }
      else if (r.status === 404 || r.status === 410) e.waitUntil(c.delete(req));
      return r;
    }, function (x) { return c.match(req).then(function (hit) { if (hit) return hit; throw x; }); });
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
      if (Date.now() - d > IMG_AGE) e.waitUntil(get().catch(function () { /* 오프라인 — 보관본 그대로 */ }));
      return hit;
    });
  });
}
function trim(c) {
  return c.keys().then(function (ks) { return ks.length > IMG_MAX ? Promise.all(ks.slice(0, ks.length - IMG_MAX).map(function (k) { return c.delete(k); })) : null; });
}
