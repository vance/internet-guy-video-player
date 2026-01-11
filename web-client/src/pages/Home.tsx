/**
 * Home Page
 */

import { Link } from 'react-router-dom';
import './Home.css';

export function HomePage() {
  return (
    <div className="home-page">
      <div className="hero">
        <h1>Internet Guy Video Player</h1>
        <p>High-bitrate H.264 streaming with up to 8 simultaneous streams</p>
        
        <div className="cta-buttons">
          <Link to="/player" className="btn primary">
            Open Player
          </Link>
          <Link to="/profile" className="btn secondary">
            View Profile
          </Link>
        </div>
      </div>

      <div className="features">
        <div className="feature">
          <span className="icon">📺</span>
          <h3>Multi-Stream</h3>
          <p>View up to 8 video streams simultaneously in a responsive grid</p>
        </div>
        <div className="feature">
          <span className="icon">🔗</span>
          <h3>Synchronized</h3>
          <p>Lock playback across all streams for synchronized viewing</p>
        </div>
        <div className="feature">
          <span className="icon">⚡</span>
          <h3>Low Latency</h3>
          <p>WebSocket streaming with client-side muxing for minimal delay</p>
        </div>
        <div className="feature">
          <span className="icon">🎛️</span>
          <h3>SMPTE Scrubbing</h3>
          <p>Frame-accurate seeking with SMPTE timecode support</p>
        </div>
      </div>
    </div>
  );
}
