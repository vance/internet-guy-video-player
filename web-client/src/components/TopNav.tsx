/**
 * Top Navigation Component
 */

import { Link, useLocation } from 'react-router-dom';
import './TopNav.css';

export function TopNav() {
  const location = useLocation();

  return (
    <nav className="top-nav">
      <div className="nav-brand">
        <Link to="/">Internet Guy Video Player</Link>
      </div>
      
      <div className="nav-links">
        <Link 
          to="/player" 
          className={location.pathname === '/player' ? 'active' : ''}
        >
          Player
        </Link>
      </div>

      <div className="nav-profile">
        <Link 
          to="/profile" 
          className={`profile-btn ${location.pathname === '/profile' ? 'active' : ''}`}
        >
          <span className="profile-icon">👤</span>
          Profile
        </Link>
      </div>
    </nav>
  );
}
