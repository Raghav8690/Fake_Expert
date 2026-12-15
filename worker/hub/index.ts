type Hub = { FAKE_EXPERT: { fetch(request: Request): Promise<Response> } }

export default {
  async fetch(request: Request, env: Hub) {
    const path = new URL(request.url).pathname
    if (path === '/api/rooms' || path.startsWith('/api/rooms/')) {
      try {
        // Preserve the public origin, path-scoped cookies and upgraded socket.
        return await env.FAKE_EXPERT.fetch(request)
      } catch {
        return new Response('Rooms are temporarily unavailable. Try again shortly.', {
          status: 503, headers: {'Cache-Control': 'no-store', 'Retry-After': '5'}
        })
      }
    }
    if (path.startsWith('/api/') || path === '/api') {
      return new Response('Unknown game API.', {status: 404})
    }
    return new Response('<!doctype html><title>Game not found</title><h1>Game not found</h1><a href="/">All games</a>', {
      status: 404, headers: {'Content-Type': 'text/html; charset=utf-8'}
    })
  },
}
