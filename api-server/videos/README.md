# Sample Videos

Place your H.264 video files here.

## Supported formats

- `.mp4` - MPEG-4 container with H.264 video
- `.mov` - QuickTime container with H.264 video
- `.avi` - AVI container with H.264 video
- `.h264` / `.264` - Raw H.264 elementary streams

## Configuration

Update `api-server/src/config.ts` to point to your video files:

```typescript
streams: [
  { id: 'stream-1', name: 'Camera 1', path: './videos/your-video-1.mp4' },
  { id: 'stream-2', name: 'Camera 2', path: './videos/your-video-2.mp4' },
  // ... up to 8 streams
]
```

## Notes

- FFmpeg will extract raw H.264 from containers automatically
- For best results, use H.264 Baseline or Main profile videos
- Videos should be encoded at or near the configured FPS (default 120)
