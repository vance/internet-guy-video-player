# Internet Guy Video Player

High-bitrate H.264 streaming server + web player.

## Project Structure

```
├── api-server/       # Fastify API + streaming server (Node.js/TypeScript)
├── web-client/       # Vite + React player app (TypeScript)
├── specs/            # Specification documents
├── start.ps1         # Windows startup script
└── start.sh          # Unix startup script
```

## Quick Start

### Prerequisites

- Node.js 18+
- FFmpeg installed and available in PATH

### Install Dependencies

```bash
cd api-server && npm install
cd ../web-client && npm install
```

### Configure

1. Edit `api-server/src/config.ts` to set video file paths for up to 8 streams.
2. Edit `web-client/src/config.ts` to set API/streaming server URLs if needed.

### Run

**Windows:**
```powershell
.\start.ps1
```

**Unix/Mac:**
```bash
./start.sh
```

Or run each server manually:

```bash
# Terminal 1: API + Streaming server
cd api-server && npm run dev

# Terminal 2: Web client
cd web-client && npm run dev
```

### Access

- Web Player: http://localhost:5173
- API Server: http://localhost:3000
- Streaming (WS): ws://localhost:3001
- Streaming (HTTP): http://localhost:3001

## Features

- Up to 8 simultaneous H.264 streams
- WebSocket and HTTP streaming transports
- SMPTE timecode scrubbing (HH:MM:SS:FF)
- Stateful or reconnect session modes
- Synchronize playback across streams
- Configurable muxer (jMuxer, wfs.js, etc.)
- Simulated RBAC with m2m token auth

## Auth

Default m2m token: `secret-m2m-token-12345`

Pass via header: `Authorization: Bearer secret-m2m-token-12345`
