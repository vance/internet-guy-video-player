/**
 * Player Page
 * 
 * Main video player grid with meta controls.
 */

import { useCallback, useEffect } from 'react';
import { useGetStreamsQuery } from '../store/api';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { resetAllTimes, clearAllStreams } from '../store/playerSlice';
import { MetaControls } from '../components/MetaControls';
import { VideoPlayer } from '../components/VideoPlayer';
import './Player.css';

export function PlayerPage() {
  const dispatch = useAppDispatch();
  const { data, isLoading, error, refetch } = useGetStreamsQuery();
  const { visibleStreams } = useAppSelector((state) => state.player);

  // Reset time to 0 on page load
  useEffect(() => {
    dispatch(resetAllTimes());
  }, [dispatch]);

  // Handle session mode or muxer change - need to reconnect streams
  const handleReconnect = useCallback(() => {
    // Clear all stream sessions to trigger reconnect
    dispatch(clearAllStreams());
    // Small delay then refetch to reinitialize
    setTimeout(() => {
      refetch();
    }, 100);
  }, [dispatch, refetch]);

  if (isLoading) {
    return (
      <div className="player-page">
        <div className="loading">Loading streams...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="player-page">
        <div className="error">
          <h2>Failed to load streams</h2>
          <p>Make sure the API server is running on {data?.config?.maxStreams || 'configured port'}.</p>
          <button onClick={() => refetch()}>Retry</button>
        </div>
      </div>
    );
  }

  const streams = data?.streams.slice(0, visibleStreams) || [];
  const gridCols = visibleStreams <= 4 ? 2 : 4;

  return (
    <div className="player-page">
      <MetaControls 
        onSessionModeChange={handleReconnect}
        onMuxerChange={handleReconnect}
        onTransportChange={handleReconnect}
      />
      
      <div className="player-grid" style={{ '--grid-cols': gridCols } as React.CSSProperties}>
        {streams.length === 0 ? (
          <div className="no-streams">
            <h2>No streams available</h2>
            <p>Configure video files in api-server/src/config.ts</p>
          </div>
        ) : (
          streams.map((stream) => (
            <VideoPlayer key={stream.id} stream={stream} />
          ))
        )}
      </div>

      {data && (
        <div className="player-footer">
          <span>
            Showing {streams.length} of {data.streams.length} streams
          </span>
          <span>
            Server FPS: {data.config.fps} | 
            Transport: {data.config.defaultTransport} | 
            Mode: {data.config.defaultSessionMode}
          </span>
        </div>
      )}
    </div>
  );
}
