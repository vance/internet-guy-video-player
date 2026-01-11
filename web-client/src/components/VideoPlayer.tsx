/**
 * Video Player Component
 * 
 * Individual stream player with controls, muxing, and WebSocket connection.
 */

import { useEffect, useRef, useCallback, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  initStream,
  setStreamSession,
  togglePause,
  toggleMute,
  setCurrentTime,
} from '../store/playerSlice';
import { useScrubMutation, useScrubAllMutation } from '../store/api';
import { createMuxer, type Muxer } from '../muxers';
import { Scrubber } from './Scrubber';
import type { StreamInfo } from '../types/api';
import config from '../config';
import './VideoPlayer.css';

interface VideoPlayerProps {
  stream: StreamInfo;
}

/**
 * Convert seconds to SMPTE timecode
 */
function secondsToSmpte(seconds: number, fps: number): string {
  const totalFrames = Math.floor(seconds * fps);
  const f = totalFrames % fps;
  const totalSecs = Math.floor(totalFrames / fps);
  const s = totalSecs % 60;
  const totalMins = Math.floor(totalSecs / 60);
  const m = totalMins % 60;
  const h = Math.floor(totalMins / 60);

  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
}

export function VideoPlayer({ stream }: VideoPlayerProps) {
  const dispatch = useAppDispatch();
  const videoRef = useRef<HTMLVideoElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const muxerRef = useRef<Muxer | null>(null);
  
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { synchronized, sessionMode, muxer: muxerType } = useAppSelector(
    (state) => state.player
  );
  const streamState = useAppSelector(
    (state) => state.player.streams[stream.id]
  );

  const [scrub] = useScrubMutation();
  const [scrubAll] = useScrubAllMutation();

  const fps = stream.metadata.configuredFps || 120;

  // Initialize stream state in Redux
  useEffect(() => {
    dispatch(initStream({ streamId: stream.id }));
  }, [dispatch, stream.id]);

  // Connect to WebSocket and set up muxer
  const connect = useCallback((startTime = 0) => {
    if (!videoRef.current) return;

    // Clean up existing connection
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (muxerRef.current) {
      muxerRef.current.destroy();
      muxerRef.current = null;
    }

    setError(null);
    setIsConnected(false);

    // Create muxer
    const muxer = createMuxer(muxerType, {
      videoElement: videoRef.current,
      fps,
      hasHeader: true, // Server sends header by default
    });
    muxer.init();
    muxerRef.current = muxer;

    // Build WebSocket URL
    const wsUrl = stream.urls.websocket || 
      `${config.streamingWsUrl}/ws/${stream.id}`;
    const url = new URL(wsUrl);
    url.searchParams.set('startTime', startTime.toString());
    url.searchParams.set('mode', sessionMode);

    // Connect WebSocket
    const ws = new WebSocket(url.toString());
    ws.binaryType = 'arraybuffer';
    wsRef.current = ws;

    ws.onopen = () => {
      console.log(`[VideoPlayer] Connected to ${stream.id}`);
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      if (typeof event.data === 'string') {
        // JSON message (session info, scrub confirmation, etc.)
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'session') {
            dispatch(setStreamSession({ streamId: stream.id, sessionId: msg.sessionId }));
          } else if (msg.type === 'scrubbed') {
            dispatch(setCurrentTime({ streamId: stream.id, time: msg.timeSecs }));
          }
        } catch {
          // Ignore parse errors
        }
      } else {
        // Binary data - feed to muxer
        const data = new Uint8Array(event.data);
        muxerRef.current?.feed(data);
      }
    };

    ws.onerror = (event) => {
      console.error(`[VideoPlayer] WebSocket error for ${stream.id}:`, event);
      setError('Connection error');
    };

    ws.onclose = (event) => {
      console.log(`[VideoPlayer] Disconnected from ${stream.id}:`, event.code, event.reason);
      setIsConnected(false);
      if (event.code !== 1000) {
        setError(`Disconnected: ${event.reason || 'Unknown error'}`);
      }
    };
  }, [stream, muxerType, sessionMode, fps, dispatch]);

  // Initial connection
  useEffect(() => {
    connect(0);

    return () => {
      wsRef.current?.close();
      muxerRef.current?.destroy();
    };
  }, [connect]);

  // Handle pause/play sync with video element
  useEffect(() => {
    if (!videoRef.current) return;
    
    if (streamState?.paused) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => {
        // Autoplay might be blocked
      });
    }
  }, [streamState?.paused]);

  // Handle mute sync with video element
  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.muted = streamState?.muted ?? true;
  }, [streamState?.muted]);

  // Handle video click (toggle pause)
  const handleVideoClick = () => {
    dispatch(togglePause({ streamId: stream.id }));
  };

  // Handle scrub
  const handleScrub = async (time: number) => {
    const timecodeSmpte = secondsToSmpte(time, fps);

    if (synchronized) {
      // Scrub all streams
      await scrubAll({ timecodeSmpte });
      // For reconnect mode, reconnect all streams (simplified: just this one for now)
      if (sessionMode === 'reconnect') {
        connect(time);
      } else if (wsRef.current?.readyState === WebSocket.OPEN) {
        // Stateful mode: send scrub command over WebSocket
        wsRef.current.send(JSON.stringify({ type: 'scrub', timeSecs: time }));
      }
    } else {
      // Scrub single stream
      await scrub({ streamId: stream.id, timecodeSmpte, sessionId: streamState?.sessionId ?? undefined });
      
      if (sessionMode === 'reconnect') {
        connect(time);
      } else if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'scrub', timeSecs: time }));
      }
    }

    dispatch(setCurrentTime({ streamId: stream.id, time }));
  };

  // Handle mute toggle
  const handleMuteToggle = () => {
    dispatch(toggleMute({ streamId: stream.id }));
  };

  // Handle fullscreen
  const handleFullscreen = () => {
    if (videoRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        videoRef.current.requestFullscreen();
      }
    }
  };

  return (
    <div className="video-player">
      <div className="video-header">
        <span className="stream-name">{stream.name}</span>
        <span className={`status ${isConnected ? 'connected' : 'disconnected'}`}>
          {isConnected ? '● Live' : '○ Offline'}
        </span>
      </div>

      <div className="video-container" onClick={handleVideoClick}>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
        />
        {error && <div className="video-error">{error}</div>}
        {streamState?.paused && <div className="pause-overlay">⏸</div>}
      </div>

      <div className="video-controls">
        <Scrubber
          currentTime={streamState?.currentTime ?? 0}
          duration={stream.metadata.duration}
          onScrub={handleScrub}
          disabled={!isConnected}
        />

        <div className="control-buttons">
          <button
            className={`control-btn ${streamState?.paused ? '' : 'active'}`}
            onClick={() => dispatch(togglePause({ streamId: stream.id }))}
            title={streamState?.paused ? 'Play' : 'Pause'}
          >
            {streamState?.paused ? '▶' : '⏸'}
          </button>

          <button
            className={`control-btn ${streamState?.muted ? '' : 'active'}`}
            onClick={handleMuteToggle}
            title={streamState?.muted ? 'Unmute' : 'Mute'}
          >
            {streamState?.muted ? '🔇' : '🔊'}
          </button>

          <button
            className="control-btn"
            onClick={handleFullscreen}
            title="Fullscreen"
          >
            ⛶
          </button>
        </div>
      </div>

      <div className="video-meta">
        <span>{stream.metadata.codec.toUpperCase()}</span>
        <span>{stream.metadata.width}×{stream.metadata.height}</span>
        <span>{fps} FPS</span>
      </div>
    </div>
  );
}
