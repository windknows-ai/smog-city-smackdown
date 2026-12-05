// Smog City Smackdown — tiny WebSocket relay (Cloudflare Worker + Durable Object).
// Each room is one Durable Object; every peer's latest "presence" object is relayed to the others.
const NAME_RE = /^[a-z0-9][a-z0-9_.-]{0,47}$/;
const ID_RE = /^[a-z0-9]{6,24}$/;
const MAX_PEERS = 8;
const MAX_MSG = 8192;
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/room\/([^/]+)$/);
    if (!m) return new Response('Smog City relay', { status: 200 });
    const name = decodeURIComponent(m[1]);
    if (!NAME_RE.test(name)) return new Response('bad room name', { status: 400 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('expected websocket', { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(name)).fetch(req);
  },
};
export class Room {
  constructor(state) { this.state = state; this.socks = new Map(); }
  send(ws, obj) { try { ws.send(JSON.stringify(obj)); } catch (e) {} }
  broadcast(from, obj) { for (const [id, s] of this.socks) if (id !== from) this.send(s.ws, obj); }
  async fetch(req) {
    // ?id= lets a peer keep the same id across reconnects
    const asked = new URL(req.url).searchParams.get('id') || '';
    const me = ID_RE.test(asked) ? asked : crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const old = this.socks.get(me);
    if (!old && this.socks.size >= MAX_PEERS) return new Response('room full', { status: 429 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    const entry = { ws: server, p: old ? old.p : {} };
    this.socks.set(me, entry);
    if (old) { try { old.ws.close(1000, 'replaced'); } catch (e) {} }
    this.send(server, { t: 'hi', you: me });
    for (const [id, s] of this.socks) if (id !== me) this.send(server, { t: 'p', peer: id, p: s.p });
    if (!old) this.broadcast(me, { t: 'p', peer: me, p: {} });
    server.addEventListener('message', ev => {
      if (typeof ev.data !== 'string' || ev.data.length > MAX_MSG) return;
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (!m || m.t !== 'p' || !m.p || typeof m.p !== 'object' || Array.isArray(m.p)) return;
      if (this.socks.get(me) !== entry) return;
      entry.p = m.p;
      this.broadcast(me, { t: 'p', peer: me, p: m.p });
    });
    const gone = () => {
      if (this.socks.get(me) !== entry) return;
      this.socks.delete(me);
      this.broadcast(me, { t: 'l', peer: me });
    };
    server.addEventListener('close', gone);
    server.addEventListener('error', gone);
    return new Response(null, { status: 101, webSocket: client });
  }
}
