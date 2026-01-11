/**
 * Profile Page
 */

import config from '../config';
import './Profile.css';

export function ProfilePage() {
  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="avatar">👤</div>
        <h1>User Profile</h1>
        
        <div className="profile-info">
          <div className="info-row">
            <label>Auth Mode:</label>
            <span>M2M Token</span>
          </div>
          <div className="info-row">
            <label>Token:</label>
            <code>{config.authToken.substring(0, 10)}...</code>
          </div>
          <div className="info-row">
            <label>Permissions:</label>
            <span>
              <span className="badge read">Read</span>
              <span className="badge write disabled">Write</span>
            </span>
          </div>
        </div>

        <div className="profile-section">
          <h2>Configuration</h2>
          <div className="info-row">
            <label>API Server:</label>
            <span>{config.apiUrl}</span>
          </div>
          <div className="info-row">
            <label>Streaming Server:</label>
            <span>{config.streamingWsUrl}</span>
          </div>
          <div className="info-row">
            <label>Default Muxer:</label>
            <span>{config.defaultMuxer}</span>
          </div>
          <div className="info-row">
            <label>Default Session Mode:</label>
            <span>{config.defaultSessionMode}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
