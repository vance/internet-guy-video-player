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
- [x] Create `api-server/` Node.js + TypeScript project
- [x] Create `web-client/` Vite + React + TypeScript project
- [x] Add a root `README.md` with how to run both
- [x] Add a root startup script to launch API + streaming servers together (no workspaces)

### 2) API server (Fastify + RBAC simulation)
- [x] Implement config module `api-server/src/config.ts`
  - [x] Streams list: `{ id, path, ... }` for up to 8
  - [x] `maxStreams` (default <= 8)
  - [x] Ports: API + streaming
  - [x] Default streaming FPS (default 120)
  - [x] Streaming transport config: enable WebSocket and/or HTTP; default WebSocket
  - [x] WebSocket framing config: `rawNal` vs `headerPlusNal` (default header)
  - [x] Auth config: m2m token secret; optional JWT toggle (future)
  - [x] Session mode defaults: stateful vs reconnect
- [x] Add fake auth middleware
  - [x] Default: validate secret m2m token (not JWT)
    - [x] Assign roles on backend: `read: true`, `write: false`
  - [x] Optional: JWT support behind config flag (leave hooks/interfaces)
  - [x] Use `Authorization: Bearer <token>`
  - [x] Enforce permissions on endpoints (read for listing/streaming; decide if scrub is write)
- [x] Implement `GET /streams`
  - [x] Returns stream metadata: duration, fps, codec, etc.
  - [x] Metadata is best-effort via ffprobe/ffmpeg
  - [x] Returns streaming URL(s) for client for enabled transport(s)
- [x] Implement scrub endpoint(s)
  - [x] `POST /scrub` (or `POST /streams/:id/scrub`) with `{ timecodeSmpte: "HH:MM:SS:FF" }`
  - [x] `POST /scrubAll` with `{ timecodeSmpte: "HH:MM:SS:FF" }`
  - [x] Validate timecode format and range
  - [x] Support session mode: stateful vs reconnect

### 3) Streaming server
- [x] Implement configurable transport: WebSocket (default) and HTTP streaming, via separate endpoints
- [x] Implement stream session handling (per-client / per-stream)
  - [x] Support up to `maxStreams` concurrently (<= 8)
  - [x] Ensure each stream opens independent file handles
  - [x] Support session mode behaviors:
    - [x] stateful: scrub updates an active session
    - [x] reconnect: scrub returns reconnect info; client reconnects to resume
  - [x] Fix session mode per streaming session (negotiate on connect; switching requires reconnect)
- [x] Implement timecode → byte/packet mapping strategy
  - [x] Define SMPTE (HH:MM:SS:FF) parsing and mapping to timebase
  - [x] Define frame/timebase mapping for configurable FPS (default 120)
  - [x] Handle scrubbing by seeking to nearest keyframe (if applicable)
- [x] Implement raw H.264 data emission
  - [x] Use FFmpeg to seek + output elementary stream (raw H.264 NAL units)
  - [ ] If pure Node: implement minimal demux/parser approach (riskier) — *not needed, using FFmpeg*

### 4) Web client (Vite + React + Redux + RTK Query)
- [x] Implement `web-client/src/config.ts`
  - [x] API + streaming ports
  - [x] Web client port
  - [x] Default user roles/permissions (via auth token)
  - [x] Default muxing library selection
  - [x] Default session mode: stateful
  - [x] Default streaming transport: WebSocket
- [x] Set up Redux store + RTK Query API slice
  - [x] `getStreams` query
  - [x] `scrub` mutation (and `scrubAll` if needed)
- [x] Implement routes + basic UI shell
  - [x] Top nav + profile page
  - [x] `/player` route
- [x] Build `/player` grid
  - [x] Render 4 video tiles by default
  - [x] Add a button/toggle to show all 8
  - [x] Meta-controls: synchronize toggle + muxer dropdown
  - [x] Meta-controls: session mode dropdown (stateful vs reconnect)
  - [x] Meta-controls: transport dropdown (WebSocket vs HTTP)
  - [x] On session mode/muxer/transport change: reconnect/reload stream and update scrub/play behavior
  - [x] Persist sync/pause state in Redux
- [x] Implement per-stream player component
  - [x] Custom scrubber (uses duration from metadata)
  - [x] Click-to-toggle pause; if sync enabled, apply to all
  - [x] Mute/unmute, fullscreen
  - [x] On page reload: reset time to 0 (and optionally call scrub)

### 5) Client-side muxing interface
- [x] Define `Muxer` interface (start/stop, feed, reset, setTimebase)
- [x] Implement adapters for selected libraries (e.g., jMuxer / wfs.js)
- [x] Implement muxer switching logic (stop current, reset video element, reconnect)

### 6) Validation / dev UX
- [x] Add minimal logging + health endpoints
- [x] Add CORS settings (API + streaming) for cross-origin dev
- [x] Add a small sample config + instructions for adding local video files
- [ ] Smoke test: 1 stream, then 4 streams, then 8 streams — *requires actual video files*
