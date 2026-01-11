/**
 * Scrubber Component
 * 
 * Custom scrubbing bar for video playback position.
 */

import { useCallback, useRef, useState } from 'react';
import './Scrubber.css';

interface ScrubberProps {
  /** Current time in seconds */
  currentTime: number;
  /** Total duration in seconds */
  duration: number;
  /** Called when user scrubs to a new time */
  onScrub: (time: number) => void;
  /** Whether the scrubber is disabled */
  disabled?: boolean;
}

/**
 * Format seconds to HH:MM:SS
 */
function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function Scrubber({ currentTime, duration, onScrub, disabled }: ScrubberProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const getTimeFromPosition = useCallback((clientX: number): number => {
    if (!trackRef.current) return 0;
    const rect = trackRef.current.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return percent * duration;
  }, [duration]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;
    setIsDragging(true);
    const time = getTimeFromPosition(e.clientX);
    onScrub(time);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const time = getTimeFromPosition(e.clientX);
    setHoverTime(time);
    
    if (isDragging && !disabled) {
      onScrub(time);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setHoverTime(null);
    setIsDragging(false);
  };

  return (
    <div className={`scrubber ${disabled ? 'disabled' : ''}`}>
      <span className="time current">{formatTime(currentTime)}</span>
      
      <div
        ref={trackRef}
        className="track"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      >
        <div className="track-bg" />
        <div className="track-progress" style={{ width: `${progress}%` }} />
        <div className="track-thumb" style={{ left: `${progress}%` }} />
        
        {hoverTime !== null && (
          <div 
            className="hover-tooltip" 
            style={{ left: `${(hoverTime / duration) * 100}%` }}
          >
            {formatTime(hoverTime)}
          </div>
        )}
      </div>
      
      <span className="time duration">{formatTime(duration)}</span>
    </div>
  );
}
