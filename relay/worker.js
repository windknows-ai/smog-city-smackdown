// Smog City Smackdown — tiny WebSocket relay (Cloudflare Worker + Durable Object).
// Each room is one Durable Object; every peer's latest "presence" object is relayed to the others.
// It also forwards WebRTC signals ({t:'s', to, d}) so players can connect peer-to-peer; once they do,
// game traffic skips the relay and the room's Durable Object sleeps (WebSocket Hibernation), which
// keeps Durable Object duration (the free-tier daily cap) close to zero.
const NAME_RE = /^[a-z0-9][a-z0-9_.-]{0,47}$/;
const ID_RE = /^[a-z0-9]{6,24}$/;
const MAX_PEERS = 8;
const MAX_MSG = 8192;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/turn') return turn(env);
    const m = url.pathname.match(/^\/room\/([^/]+)$/);
    if (!m) return new Response('Smog City relay', { status: 200 });
    const name = decodeURIComponent(m[1]);
    if (!NAME_RE.test(name)) return new Response('bad room name', { status: 400 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('expected websocket', { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(name)).fetch(req);
  },
};

// ICE servers for players' direct links. With a Cloudflare TURN key (secrets TURN_KEY_ID / TURN_KEY_TOKEN)
// it adds short-lived TURN credentials, so players behind strict NATs (mobile networks) can still connect.
// Plain Worker request: no Durable Object involved.
async function turn(env) {
  let ice = [{ urls: 'stun:stun.cloudflare.com:3478' }];
  if (env.TURN_KEY_ID && env.TURN_KEY_TOKEN) {
    try {
      const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.TURN_KEY_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ttl: 86400 }),
      });
      const j = await r.json();
      if (j && j.iceServers) ice = Array.isArray(j.iceServers) ? j.iceServers : [j.iceServers];
    } catch (e) {}
  }
  return new Response(JSON.stringify({ iceServers: ice }), {
    headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': 'no-store' },
  });
}

export class Room {
  constructor(state) {
    this.state = state;
    this.pres = new Map();   // peer id -> latest presence (lost when the object sleeps; peers are asked to resend)
    this.map = null;         // peer id -> socket, rebuilt from the hibernation attachments
    // keep-alive pings are answered without waking the object
    state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"k"}', '{"t":"k"}'));
  }
  peers() {
    if (this.map) return this.map;
    const m = new Map();
    for (const ws of this.state.getWebSockets()) {
      let a = null; try { a = ws.deserializeAttachment(); } catch (e) {}
      if (a && a.id) m.set(a.id, ws);
    }
    return (this.map = m);
  }
  send(ws, obj) { try { ws.send(typeof obj === 'string' ? obj : JSON.stringify(obj)); } catch (e) {} }
  broadcast(from, obj) { const s = JSON.stringify(obj); for (const [id, ws] of this.peers()) if (id !== from) this.send(ws, s); }

  async fetch(req) {
    const asked = new URL(req.url).searchParams.get('id') || '';
    const me = ID_RE.test(asked) ? asked : crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const all = this.peers();
    const old = all.get(me);
    if (!old && all.size >= MAX_PEERS) return new Response('room full', { status: 429 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.state.acceptWebSocket(server);
    server.serializeAttachment({ id: me });
    if (old) { try { old.serializeAttachment({ id: null }); old.close(1000, 'replaced'); } catch (e) {} }
    all.set(me, server);
    this.send(server, { t: 'hi', you: me });
    for (const [id, ws] of all) {
      if (id === me) continue;
      const p = this.pres.get(id);
      this.send(server, { t: 'p', peer: id, p: p || {} });
      if (!p) this.send(ws, { t: 'rs' });   // we slept and forgot it: ask that peer to send it again
    }
    if (!old) this.broadcast(me, { t: 'p', peer: me, p: {} });
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, data) {
    if (typeof data !== 'string' || data.length > MAX_MSG) return;
    let a = null; try { a = ws.deserializeAttachment(); } catch (e) {}
    const me = a && a.id; if (!me || this.peers().get(me) !== ws) return;
    let m; try { m = JSON.parse(data); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'p') {
      if (!m.p || typeof m.p !== 'object' || Array.isArray(m.p)) return;
      this.pres.set(me, m.p);
      this.broadcast(me, { t: 'p', peer: me, p: m.p });
    } else if (m.t === 's') {
      if (typeof m.to !== 'string' || !m.d || typeof m.d !== 'object') return;
      const to = this.peers().get(m.to);
      if (to) this.send(to, { t: 's', peer: me, d: m.d });
    }
  }
  async webSocketClose(ws, code) { this.gone(ws); try { ws.close(1000, 'bye'); } catch (e) {} }
  async webSocketError(ws) { this.gone(ws); }
  gone(ws) {
    let a = null; try { a = ws.deserializeAttachment(); } catch (e) {}
    const me = a && a.id;
    const all = this.peers();
    if (!me || all.get(me) !== ws) return;
    all.delete(me); this.pres.delete(me);
    try { ws.serializeAttachment({ id: null }); } catch (e) {}
    this.broadcast(me, { t: 'l', peer: me });
  }
}
