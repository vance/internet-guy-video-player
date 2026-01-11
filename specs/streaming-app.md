
# Streaming Server

This is a server that streams high-bitrate h264 video streams to the client. Put in /api-server

tech:
 - nodejs with typescript
 - a fast api library like fastify or similar
 - a library to stream RAW h264 video. It needs to simulate a server with limited control and not package the stream in mp4 other containers and needs to be able to accept the streaming timecode to stream from (scrub playhead)
   - if no suitable library, the stream and playback control should be constructed as minimally as possible

## Config: specify a config.ts 
 - have a list of streams -> configure h264 or raw avi video file system paths to stream up to 8 videos simultaneously
 - maxStreams setting (up to 8 simlutaneous)
 - each stream should have an id field to identify it for the api
 - specify ports for API server and streaming server


 ## API Requirements
  - simulate role-based access control using a fake access token + json field of permissions
  - there should be a REST endpoint (GET /streams) to get a list of all available stream data 
     - it should return the stream url for four simultaneous streams, and metadata about the stream: duration, FPS, code etc.
     - it should support up to 8 streams at once
  - an endpoint called scrub that can take the the id of a stream and a timecode to enable the frontend to scrub the time to continue streaming the specified video by id
    -  there should be an option scrubAll that sets the streaming playhead for all videos to the same timecode
  - a startup script that launches both the streaming server and the API

## streaming requirements
  - even if it loads the same source video for a stream, open new handles to it so enable playback at different points
  - the stream framerate should be configurable (and the streamer needs to translate the scrub/jog timecode to map appropriately)
  - to simluate the real server, it needs to support and default to 120 FPS



# Streaming Player

Vite app using the latest react, and typescript. State and API requests should use redux + RTKQuery with appropriate slices.

## Config: specify a config.ts 
  - the ports of the api and streaming server
  - the port of the webserver itself
  - default user roles + permissions
  - which muxing library to use 

## User Interface
  - Basic website with a top-nav, profile button, simple profile page 
  - Add a route called /player
    - player route should load video stream data using RTKQuery + appropriate slice
    - there should be a bar above the video grid for meta controls
       - meta control button: sychronize should specify that scrubbging uses the `scrubAll` setting to set playback time to the same timecode for every stream
       - a dropdown to select the muxing library to use (may have to interrupt stream playback and start over)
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