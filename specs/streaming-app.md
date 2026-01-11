
# Streaming Server

This is a server that streams high-bitrate h264 video streams to the client. Put in /api-server

tech:
 - nodejs with typescript
 - a fast api library like fastify or similar
 - a library/mechanism to stream RAW h264 video.
   - it needs to simulate a server with limited control and must not package the stream in mp4 or other containers
   - it must accept a streaming timecode to stream from (scrub playhead)
   - transport should be configurable and support both:
     - WebSocket (default): push raw H.264 NAL units
     - HTTP streaming: chunked response of raw H.264 NAL units (or similar minimal framing)
   - if no suitable library exists, construct the stream and playback control as minimally as possible

## Config: specify a config.ts 
 - have a list of streams -> configure h264 or raw avi video file system paths to stream up to 8 videos simultaneously
 - maxStreams setting (up to 8 simlutaneous)
 - each stream should have an id field to identify it for the api
 - specify ports for API server and streaming server
 - specify streaming transport(s) enabled and default transport (default WebSocket)
 - specify session mode defaults (stateful vs reconnect)
 - auth mode: m2m token (default) with option to use JWT later


 ## API Requirements
  - simulate role-based access control
    - default: secret m2m token (not JWT)
      - backend assigns roles/permissions for that token: `read: true`, `write: false`
    - keep the option open to use JWT in the future
  - there should be a REST endpoint (GET /streams) to get a list of all available stream data 
     - it should return up to 8 stream entries and include:
       - stream URLs (for the configured transport(s))
       - metadata: duration, FPS, codec, etc.
  - an endpoint called scrub that can take the id of a stream and a SMPTE timecode (HH:MM:SS:FF) to enable the frontend to scrub the time to continue streaming the specified video by id
    - there should be an option scrubAll that sets the streaming playhead for all videos to the same SMPTE timecode
    - session mode should be supported as a mode:
      - stateful: scrub changes an existing active streaming session
      - reconnect: scrub returns data needed for client to reconnect from a new playhead
  - a startup script that launches both the streaming server and the API

## streaming requirements
  - even if it loads the same source video for a stream, open new handles to it so enable playback at different points
  - the stream framerate should be configurable (and the streamer needs to translate the scrub/jog timecode to map appropriately)
  - to simluate the real server, it needs to support and default to 120 FPS
  - FFmpeg is allowed, but output must simulate the real server:
    - provide unmuxed/elementary H.264 to the transport (raw NAL units), not mp4/fMP4



# Streaming Player

Vite app using the latest react, and typescript. State and API requests should use redux + RTKQuery with appropriate slices.

## Config: specify a config.ts 
  - the ports of the api and streaming server
  - the port of the webserver itself
  - default user roles + permissions
  - which muxing library to use 
  - default session mode: stateful (with ability to switch)
  - default streaming transport: WebSocket (with ability to switch if enabled server-side)

## User Interface
  - Basic website with a top-nav, profile button, simple profile page 
  - Add a route called /player
    - player route should load video stream data using RTKQuery + appropriate slice
    - there should be a bar above the video grid for meta controls
       - meta control button: sychronize should specify that scrubbging uses the `scrubAll` setting to set playback time to the same timecode for every stream
       - a dropdown to select the muxing library to use (may have to interrupt stream playback and start over)
       - a dropdown to select streaming session mode: stateful vs reconnect (default stateful)
    - it should show an HTML5 video player with custom controls for each stream in a grid view that sizes to fit the browser
      - player should have a scrubbing bar (sub-component) that loads the full duration of the stream
      - when synchronize is selected, all scrubbers should move to the same position in the scrubbing bar   
      - clicking the video once should pause/unpause. if synchronize is true, they should all pause/unpause (use redux to manage the state)
      - mute/unmute button
      - fullscreen button
      - page reload should set time to zero


## Pre Muxing to support raw HTML5 Video

 - the paying client did not specify which muxer to use, so the muxing module should implement an interfacing module to preprocess the video stream data
 - The selection of muxing library should be set by config.
 - Via the interface module, mux the stream to the native HTML5 player using the config
 

### Recommended Pre-Muxing Libraries
jMuxer: This is a widely suggested and simple JavaScript/TypeScript library that takes raw H.264 video data (and/or AAC audio) and muxes it into MP4 fragments in the browser. It works by feeding the data to a standard HTML5 <video> element using MediaSource Extensions.
Pros: Communication protocol agnostic (works well with WebSockets), includes demo servers, and handles composition time offsets needed for B-frames.
Cons: Relies on the browser for the actual decoding, so browser support for H.265 might be a limitation if you need it.
More Info: jMuxer GitHub
h264-live-player (or ts-h264-live-player): This library is efficient and is often used for live H.264 streams, such as those from a Raspberry Pi camera. The original library is in JavaScript, and a TypeScript port is available. It works well with WebSocket servers that split the stream into NAL units on the server side.
Pros: Efficient for live, low-latency streaming.
Cons: The original JavaScript version only works with H.264 baseline profile.
More Info: ts-h264-live-player GitHub
wfs.js: This JavaScript library is designed to focus on raw H.264 live streams via WebSockets, working directly on top of the standard HTML5 element and MediaSource Extensions. It transmuxes H.264 NAL units into ISO BMFF (MP4) fragments.
Pros: Good focus on live streams and includes a demo server implementation to push video streams.
More Info: wfs.js GitHub 
General Approach
The standard method to play raw H.264 in a browser involves these steps:
Server-Side Processing: Your server needs to capture the raw H.264 stream (e.g., from a camera or file).
Transmuxing: The raw H.264 NAL units must be packaged into a fragmented MP4 (fMP4) container format. This can happen on either the server or client side.
Transmission: The fMP4 chunks are sent to the browser, typically over WebSockets for low latency, or via HTTP progressive download/DASH/HLS protocols.
Client-Side Playback: The chosen library (like jMuxer or h264-live-player) in your TypeScript application uses the browser's MediaSource Extensions API to feed these chunks into an HTML <video> element. 

# Questions Asked for clarity:

Transport: do you want the streaming server to send video over WebSocket (common for raw H.264 NAL feeding) or HTTP chunked (or something else)?
Timecode format: for scrub / scrubAll, should timecode be seconds, milliseconds, frame number, or SMPTE? Absolute vs relative?
Server dependencies: is using FFmpeg acceptable to seek/demux and output raw H.264, or must this be pure Node?
GET /streams shape: should it return all up to 8 stream entries (client chooses 4), or return only 4 at a time?
Fake auth: should permissions live in an Authorization: Bearer … token payload (JSON), and what are the exact permission flags you want?
Scrub behavior: should scrubbing require reconnect (stateless) or should it update an existing streaming session (stateful)?

1. i think WebSocket raw h.264 Can we make it configurable and run both types of streaming? It should have a default of WebSocket and specify in the config 
2. SMPTE
3. we can use ffmpeg, but we need to provide unmuxed video to the stream to simulate the real server
4. it should return up to 8 at a time
5. make it a secret m2m token, not JWT. But leave the option open to use JWT. For the fake m2m token, just assign roles on the backend for read: true and write: false
6. lets add stateful or reconnect as an option to the videoplayer and streaming API. the UI can have a dropdown to select which and default to stateful