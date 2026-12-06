// 패드용 웹앱 만들기: _site 폴더에 웹사이트를 만들고 오프라인/업데이트용 서비스 워커를 생성
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, '_site');
const pkg = require(path.join(ROOT, 'package.json'));

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(ROOT, 'src'), path.join(OUT, 'src'), { recursive: true });
fs.cpSync(path.join(ROOT, 'assets'), path.join(OUT, 'assets'), {
  recursive: true,
  filter: (src) => !src.endsWith('lines.json')
});

// 첫 화면 → 앱으로 이동
fs.writeFileSync(path.join(OUT, 'index.html'), `<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8">
<meta http-equiv="refresh" content="0; url=src/index.html"><link rel="manifest" href="src/manifest.webmanifest">
<title>Hello Friends 화상영어</title></head><body><a href="src/index.html">Hello Friends 화상영어 시작하기</a></body></html>`);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

// 미리 저장해 둘 파일 목록 (음성 mp3는 필요할 때 저장)
const list = [];
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) { if (!p.includes(path.join('assets', 'voices'))) walk(p); }
  else list.push(path.relative(OUT, p).split(path.sep).join('/'));
});
walk(path.join(OUT, 'src'));
walk(path.join(OUT, 'assets'));
list.push('index.html');

const hash = crypto.createHash('sha1');
list.forEach((f) => hash.update(f).update(fs.readFileSync(path.join(OUT, f))));
const voiceManifest = path.join(OUT, 'assets', 'voices', 'manifest.json');
if (fs.existsSync(voiceManifest)) hash.update(fs.readFileSync(voiceManifest));
const build = pkg.version + '-' + hash.digest('hex').slice(0, 8);

fs.writeFileSync(path.join(OUT, 'version.json'), JSON.stringify({ version: pkg.version, build }));

const sw = `/* Hello Friends 서비스 워커 (자동 생성) */
const BUILD = ${JSON.stringify(build)};
const APP_CACHE = 'hf-app-' + BUILD;
const RUNTIME = 'hf-runtime-v1';
const PRECACHE = ${JSON.stringify(list)};

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(APP_CACHE).then((c) => c.addAll(PRECACHE)));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('hf-app-') && k !== APP_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('/version.json') || url.pathname.endsWith('/voices/manifest.json')) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
    return;
  }
  if (url.pathname.includes('/assets/voices/')) {
    e.respondWith(caches.open(RUNTIME).then(async (c) => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok) c.put(e.request, r.clone());
      return r;
    }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
`;
fs.writeFileSync(path.join(OUT, 'sw.js'), sw);
console.log(`웹앱 준비 완료: _site (${list.length}개 파일, build ${build})`);
