/**
 * Meta Controls Component
 * 
 * Controls above the video grid: sync, muxer, session mode, visible streams.
 */

import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  setSynchronized,
  setSessionMode,
  setMuxer,
  setTransport,
  setVisibleStreams,
  type SessionMode,
  type MuxerType,
  type TransportType,
} from '../store/playerSlice';
import './MetaControls.css';

interface MetaControlsProps {
  onSessionModeChange?: () => void;
  onMuxerChange?: () => void;
  onTransportChange?: () => void;
}

export function MetaControls({ onSessionModeChange, onMuxerChange, onTransportChange }: MetaControlsProps) {
  const dispatch = useAppDispatch();
  const { synchronized, sessionMode, muxer, transport, visibleStreams } = useAppSelector(
    (state) => state.player
  );

  const handleSyncToggle = () => {
    dispatch(setSynchronized(!synchronized));
  };

  const handleSessionModeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    dispatch(setSessionMode(e.target.value as SessionMode));
    onSessionModeChange?.();
  };

  const handleMuxerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    dispatch(setMuxer(e.target.value as MuxerType));
    onMuxerChange?.();
  };

  const handleTransportChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    dispatch(setTransport(e.target.value as TransportType));
    onTransportChange?.();
  };

  const handleVisibleStreamsToggle = () => {
    dispatch(setVisibleStreams(visibleStreams === 4 ? 8 : 4));
  };

  return (
    <div className="meta-controls">
      <div className="control-group">
        <button
          className={`sync-btn ${synchronized ? 'active' : ''}`}
          onClick={handleSyncToggle}
          title="Synchronize playback across all streams"
        >
          <span className="icon">🔗</span>
          Synchronize {synchronized ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="control-group">
        <label>
          Session Mode:
          <select value={sessionMode} onChange={handleSessionModeChange}>
            <option value="stateful">Stateful</option>
            <option value="reconnect">Reconnect</option>
          </select>
        </label>
      </div>

      <div className="control-group">
        <label>
          Muxer:
          <select value={muxer} onChange={handleMuxerChange}>
            <option value="jmuxer">jMuxer</option>
            <option value="wfs">wfs.js</option>
            <option value="h264-live-player">h264-live-player</option>
          </select>
        </label>
      </div>

      <div className="control-group">
        <label>
          Transport:
          <select value={transport} onChange={handleTransportChange}>
            <option value="websocket">WebSocket</option>
            <option value="http">HTTP</option>
          </select>
        </label>
      </div>

      <div className="control-group">
        <button
          className="streams-toggle"
          onClick={handleVisibleStreamsToggle}
        >
          <span className="icon">📺</span>
          Show {visibleStreams === 4 ? 'All 8' : 'Only 4'}
        </button>
      </div>
    </div>
  );
}
