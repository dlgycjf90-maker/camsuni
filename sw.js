/* 캠순이 서비스 워커(앱 2.14) — 신호가 없는 캠핑장에서도 앱을 열 수 있게 앱 파일만 이 기기에 보관한다.
   · 앱 화면(index.html): 인터넷 먼저 — 3.5초 안에 끝까지 못 받으면 보관본, 받을 때마다 보관본을 새것으로
   · Firebase 묶음(fb-sdk.<해시>.js)·아이콘: 보관본 먼저(이름에 해시가 있거나 거의 안 바뀜)
   · 장비 사진(gear/): 보관본 먼저, 3일 지난 보관본은 뒤에서 새로 받음 · 900장까지
   · ver.json(새 버전 확인)·다른 주소(Firebase 서버·날씨·글꼴·three.js)는 손대지 않음
   짐·배치 같은 자료는 여기서 보관하지 않는다(Firebase 가 이 기기 저장본에 따로 보관). */
'use strict';
const BUILD = "05d7796bd9d3";
const SHELL = 'cs-shell-' + BUILD, IMG = 'cs-img';
const BASE = new URL('./', self.location.href).href;
const WALK = new URL('/camsuni-walk/', self.location.href).href; /* 산책 지도 자료(같은 주소의 따로 둔 공개 저장소) */
const SDK_RE = /fb-sdk\.[0-9a-f]{10}\.js/;
const NAV_WAIT = 3500, IMG_MAX = 900, IMG_AGE = 3 * 864e5;
const ICONS = ['manifest.webmanifest', 'icon-192.png', 'favicon-48.png', 'icon.svg', 'apple-touch-icon.png'];
/* 같은 이름으로 사진을 바꾼 장비(앱 2.18 — 타프 4종 세트 사진 → 단품 사진): 새 판이 켜질 때 이 기기 보관본을 지워 바로 새 사진을 받음
   (사진은 '보관본 먼저'라 그대로 두면 3일 동안 옛 사진) · 다음에 같은 이름으로 사진을 바꾸면 이 목록만 바꿈 */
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
  }).then(function () { return self.skipWaiting(); }));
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
  if (req.url.indexOf(WALK) === 0) { const f = req.url.slice(WALK.length); if (f === 'index.json') e.respondWith(walkIndex(e, req)); else if (/^[\w.-]+\.json$/.test(f)) e.respondWith(img(e, req)); return; }
  if (req.url.indexOf(BASE) !== 0) return;
  const rel = req.url.slice(BASE.length).split(/[?#]/)[0];
  if (req.mode === 'navigate') { e.respondWith(nav(e, req)); return; }
  if (rel === 'ver.json' || rel === 'sw.js') return;
  if (SDK_RE.test(rel) && rel.indexOf('/') < 0) { e.respondWith(cacheFirst(req, SHELL)); return; }
  if (ICONS.indexOf(rel) >= 0 || rel === 'icon-512.png' || rel === 'icon-512-maskable.png') { e.respondWith(cacheFirst(req, SHELL)); return; }
  if (/^(gear\/(th\/)?|plan\/)[\w.-]+\.webp$/.test(rel) || /^walk\/[\w.-]+\.json$/.test(rel)) e.respondWith(img(e, req));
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
