const CACHE = 'sermon-library-v29';
const NEW_LESSONS = [
  "./data/romans-23.json",
  "./source/romans-23/Romans-23-zh-Hant.md",
  "./source/romans-23/english-transcript.txt",
  "./source/romans-23/original-transcript.txt",
  "./data/romans-22.json",
  "./source/romans-22/Romans-22-zh-Hant.md",
  "./source/romans-22/english-transcript.txt",
  "./source/romans-22/original-transcript.txt",
  "./source/what-is-torah/what-is-torah-en.md",
  "./source/what-is-torah/what-is-torah-zh-Hant.md",
  "./source/what-is-torah/original-transcript.txt",
  "./source/what-is-torah/translation-notes.md",
  "./data/what-is-torah.json",
  "./source/what-is-torah/english-transcript.txt",
  "./data/romans-21.json",
  "./source/romans-21/Romans-21-zh-Hant.md",
  "./source/romans-21/english-transcript.txt",
  "./source/romans-21/original-transcript.txt",
  "./data/romans-20.json",
  "./source/romans-20/Romans-20-zh-Hant.md",
  "./source/romans-20/english-transcript.txt",
  "./source/romans-20/original-transcript.txt",
  "./data/romans-19.json",
  "./source/romans-19/Romans-19-zh-Hant.md",
  "./source/romans-19/english-transcript.txt",
  "./source/romans-19/original-transcript.txt",
  "./data/romans-18.json",
  "./source/romans-18/Romans-18-zh-Hant.md",
  "./source/romans-18/english-transcript.txt",
  "./source/romans-18/original-transcript.txt",
  "./data/romans-17.json",
  "./source/romans-17/Romans-17-zh-Hant.md",
  "./source/romans-17/english-transcript.txt",
  "./source/romans-17/original-transcript.txt",
  "./data/romans-16.json",
  "./source/romans-16/Romans-16-zh-Hant.md",
  "./source/romans-16/english-transcript.txt",
  "./source/romans-16/original-transcript.txt",
  "./data/romans-13.json",
  "./source/romans-13/Romans-13-zh-Hant.md",
  "./source/romans-13/english-transcript.txt",
  "./source/romans-13/original-transcript.txt",
  "./data/romans-15.json",
  "./source/romans-15/Romans-15-zh-Hant.md",
  "./source/romans-15/english-transcript.txt",
  "./source/romans-15/original-transcript.txt",
  "./data/romans-14.json",
  "./source/romans-14/Romans-14-zh-Hant.md",
  "./source/romans-14/english-transcript.txt",
  "./source/romans-14/original-transcript.txt",
  "./data/romans-12.json",
  "./source/romans-12/Romans-12-zh-Hant.md",
  "./source/romans-12/english-transcript.txt",
  "./source/romans-12/original-transcript.txt",
  "./data/romans-11.json",
  "./source/romans-11/Romans-11-zh-Hant.md",
  "./source/romans-11/english-transcript.txt",
  "./source/romans-11/original-transcript.txt",
  "./data/romans-10.json",
  "./source/romans-10/Romans-10-zh-Hant.md",
  "./source/romans-10/english-transcript.txt",
  "./source/romans-10/original-transcript.txt",
  "./data/romans-09.json",
  "./source/romans-09/Romans-09-zh-Hant.md",
  "./source/romans-09/english-transcript.txt",
  "./source/romans-09/original-transcript.txt",
  "./data/romans-08.json",
  "./source/romans-08/Romans-08-zh-Hant.md",
  "./source/romans-08/english-transcript.txt",
  "./source/romans-08/original-transcript.txt",
  "./data/romans-07.json",
  "./source/romans-07/Romans-07-zh-Hant.md",
  "./source/romans-07/english-transcript.txt",
  "./source/romans-07/original-transcript.txt",
  "./data/romans-06.json",
  "./source/romans-06/Romans-06-zh-Hant.md",
  "./source/romans-06/english-transcript.txt",
  "./source/romans-06/original-transcript.txt",
  "./data/romans-05.json",
  "./source/romans-05/Romans-05-zh-Hant.md",
  "./source/romans-05/english-transcript.txt",
  "./source/romans-05/original-transcript.txt",
  "./data/romans-04.json",
  "./source/romans-04/Romans-04-zh-Hant.md",
  "./source/romans-04/english-transcript.txt",
  "./source/romans-04/original-transcript.txt"
];
const CORE = [...NEW_LESSONS, './', './app.js', './listen.js', './style.css', './manifest.webmanifest',
  './assets/icon-192.png', './assets/icon-512.png', './data/catalog.json'];

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(CORE.map(path => new Request(path, {cache: 'reload'})));
  await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith('sermon-library-') && key !== CACHE) await caches.delete(key);
  }
  await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const root = new URL('./', self.location.href);
  const page = url.pathname === root.pathname || url.pathname === root.pathname + 'index.html';
  event.respondWith((async () => {
    const sermon = url.pathname.startsWith(root.pathname + 'data/') &&
      url.pathname.endsWith('.json') && !url.pathname.endsWith('/catalog.json');
    const bundled = NEW_LESSONS.includes('./'+url.pathname.slice(root.pathname.length));
    const cache = await caches.open(sermon && !bundled ? 'opened-sermons-v1' : CACHE);
    const hit = await cache.match(page ? root.href : request);
    if (hit) return hit;
    const response = await fetch(request);
    if (response.status === 200 && (sermon || ['assets/', 'source/'].some(dir => url.pathname.startsWith(root.pathname + dir)))) {
      event.waitUntil(cache.put(request, response.clone()).catch(console.warn));
    }
    return response;
  })());
});
