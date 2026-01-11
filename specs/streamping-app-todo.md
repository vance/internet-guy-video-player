# Streaming App TODO (Server + Player)

Generated: 2026-01-10 (local)
Source spec: `specs/streaming-app.md`

## Clarifying questions (please answer)
Resolved (2026-01-10):
- Transport is configurable: WebSocket raw H.264 (default) and HTTP streaming (also supported).
- Streaming endpoints are separate per transport (no HTTP upgrade requirement).
- WebSocket framing includes a configurable minimal header by default.
- Timecode is SMPTE (HH:MM:SS:FF).
- FFmpeg is allowed, but server must output unmuxed/elementary H.264 (raw NAL units), not MP4/fMP4.
- `GET /streams` returns up to 8 streams at a time.
- Auth defaults to secret m2m token (not JWT), with an option to support JWT later; m2m roles default to `read: true`, `write: false`.
- Auth is `Authorization: Bearer <token>`.
- Session mode is selectable but fixed per streaming session; switching mode requires reconnect; UI defaults to stateful.
- Player renders 4 streams by default with a toggle/button to show all 8.
- Metadata is best-effort; API/streaming are called cross-origin (enable CORS).
- No workspaces/monorepo: separate projects with a root startup script.
- Config is code-first for now (no env override requirement yet).

---

## TODO

### 1) Repo / structure
- [ ] Create `api-server/` Node.js + TypeScript project
- [ ] Create `web-client/` Vite + React + TypeScript project
- [ ] Add a root `README.md` with how to run both
- [ ] Add a root startup script to launch API + streaming servers together (no workspaces)

### 2) API server (Fastify + RBAC simulation)
- [ ] Implement config module `api-server/src/config.ts`
  - [ ] Streams list: `{ id, path, ... }` for up to 8
  - [ ] `maxStreams` (default <= 8)
  - [ ] Ports: API + streaming
  - [ ] Default streaming FPS (default 120)
  - [ ] Streaming transport config: enable WebSocket and/or HTTP; default WebSocket
  - [ ] WebSocket framing config: `rawNal` vs `headerPlusNal` (default header)
  - [ ] Auth config: m2m token secret; optional JWT toggle (future)
  - [ ] Session mode defaults: stateful vs reconnect
- [ ] Add fake auth middleware
  - [ ] Default: validate secret m2m token (not JWT)
    - [ ] Assign roles on backend: `read: true`, `write: false`
  - [ ] Optional: JWT support behind config flag (leave hooks/interfaces)
  - [ ] Use `Authorization: Bearer <token>`
  - [ ] Enforce permissions on endpoints (read for listing/streaming; decide if scrub is write)
- [ ] Implement `GET /streams`
  - [ ] Returns stream metadata: duration, fps, codec, etc.
  - [ ] Metadata is best-effort via ffprobe/ffmpeg
  - [ ] Returns streaming URL(s) for client for enabled transport(s)
- [ ] Implement scrub endpoint(s)
  - [ ] `POST /scrub` (or `POST /streams/:id/scrub`) with `{ timecodeSmpte: "HH:MM:SS:FF" }`
  - [ ] `POST /scrubAll` with `{ timecodeSmpte: "HH:MM:SS:FF" }`
  - [ ] Validate timecode format and range
  - [ ] Support session mode: stateful vs reconnect

### 3) Streaming server
- [ ] Implement configurable transport: WebSocket (default) and HTTP streaming, via separate endpoints
- [ ] Implement stream session handling (per-client / per-stream)
  - [ ] Support up to `maxStreams` concurrently (<= 8)
  - [ ] Ensure each stream opens independent file handles
  - [ ] Support session mode behaviors:
    - [ ] stateful: scrub updates an active session
    - [ ] reconnect: scrub returns reconnect info; client reconnects to resume
  - [ ] Fix session mode per streaming session (negotiate on connect; switching requires reconnect)
- [ ] Implement timecode → byte/packet mapping strategy
  - [ ] Define SMPTE (HH:MM:SS:FF) parsing and mapping to timebase
  - [ ] Define frame/timebase mapping for configurable FPS (default 120)
  - [ ] Handle scrubbing by seeking to nearest keyframe (if applicable)
- [ ] Implement raw H.264 data emission
  - [ ] Use FFmpeg to seek + output elementary stream (raw H.264 NAL units)
  - [ ] If pure Node: implement minimal demux/parser approach (riskier)

### 4) Web client (Vite + React + Redux + RTK Query)
- [ ] Implement `web-client/src/config.ts`
  - [ ] API + streaming ports
  - [ ] Default user roles/permissions
  - [ ] Default muxing library selection
  - [ ] Default session mode: stateful
  - [ ] Default streaming transport: WebSocket
- [ ] Set up Redux store + RTK Query API slice
  - [ ] `getStreams` query
  - [ ] `scrub` mutation (and `scrubAll` if needed)
- [ ] Implement routes + basic UI shell
  - [ ] Top nav + profile page
  - [ ] `/player` route
- [ ] Build `/player` grid
  - [ ] Render 4 video tiles by default
  - [ ] Add a button/toggle to show all 8
  - [ ] Meta-controls: synchronize toggle + muxer dropdown
  - [ ] Meta-controls: session mode dropdown (stateful vs reconnect)
  - [ ] On session mode change: reconnect/reload stream and update scrub/play behavior
  - [ ] Persist sync/pause state in Redux
- [ ] Implement per-stream player component
  - [ ] Custom scrubber (uses duration from metadata)
  - [ ] Click-to-toggle pause; if sync enabled, apply to all
  - [ ] Mute/unmute, fullscreen
  - [ ] On page reload: reset time to 0 (and optionally call scrub)

### 5) Client-side muxing interface
- [ ] Define `Muxer` interface (start/stop, feed, reset, setTimebase)
- [ ] Implement adapters for selected libraries (e.g., jMuxer / wfs.js)
- [ ] Implement muxer switching logic (stop current, reset video element, reconnect)

### 6) Validation / dev UX
- [ ] Add minimal logging + health endpoints
- [ ] Add CORS settings (API + streaming) for cross-origin dev
- [ ] Add a small sample config + instructions for adding local video files
- [ ] Smoke test: 1 stream, then 4 streams, then 8 streams
