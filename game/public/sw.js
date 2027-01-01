// Lightweight Service Worker for PWA installability & bounded static asset caching (prod only)
const CACHE_NAME = 'kktv-v2'
const MAX_MEDIA_CACHE_ENTRIES = 160
const PRECACHE = ['./', './index.html', './manifest.webmanifest', './favicon.png', './icon-192.png']

async function trimCache(cache, maxEntries) {
	try {
		const keys = await cache.keys()
		if (keys.length <= maxEntries) return
		const extra = keys.length - maxEntries
		for (let i = 0; i < extra; i++) {
			await cache.delete(keys[i])
		}
	} catch { /* ignore */ }
}

self.addEventListener('install', (ev) => {
	ev.waitUntil(
		caches.open(CACHE_NAME).then((c) => c.addAll(PRECACHE)).catch(() => {})
	)
	self.skipWaiting()
})

self.addEventListener('activate', (ev) => {
	ev.waitUntil(
		caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
	)
	self.clients.claim()
})

self.addEventListener('fetch', (ev) => {
	const req = ev.request
	if (req.method !== 'GET') return
	const url = new URL(req.url)
	if (url.origin !== self.location.origin) return

	// Skip caching huge MP4 range streams directly so seeking/streaming stays snappy
	if (url.pathname.endsWith('.mp4')) return

	const isMedia = /\.(webp|png|jpg|jpeg|mp3|json|woff2)$/i.test(url.pathname)
	if (isMedia) {
		ev.respondWith(
			caches.match(req).then((cached) => {
				if (cached) return cached
				return fetch(req).then((res) => {
					if (res && res.ok) {
						const copy = res.clone()
						caches.open(CACHE_NAME).then(async (c) => {
							await c.put(req, copy)
							await trimCache(c, MAX_MEDIA_CACHE_ENTRIES)
						}).catch(() => {})
					}
					return res
				})
			})
		)
		return
	}

	// Network-first for HTML/JS/CSS
	ev.respondWith(
		fetch(req)
			.then((res) => {
				if (res && res.ok) {
					const copy = res.clone()
					caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {})
				}
				return res
			})
			.catch(() => caches.match(req))
	)
})
