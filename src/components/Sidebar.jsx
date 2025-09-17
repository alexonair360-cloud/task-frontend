import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../utils/auth';
import styles from '../styles/Dashboard.module.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      // Use the proper logout function from auth.js
      await logout();
      // Navigate to login page
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      // Even if logout fails, clear local storage and navigate
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('userEmail');
      navigate('/login');
    }
  };

  const handleReportsClick = () => {
    navigate('/reports');
  };

  return (
    <div className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <h4 className={styles.logo}>Power BI Sharing</h4>
      </div>
      
      <nav className={styles.sidebarNav}>
        <ul className="nav flex-column">
          <li className="nav-item">
            <button 
              className={`nav-link ${styles.navLink} ${location.pathname === '/reports' ? 'active' : ''}`}
              onClick={handleReportsClick}
              style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}
            >
              <i className="bi bi-graph-up me-2"></i>
              Reports
            </button>
          </li>
        </ul>
      </nav>
      
      <div className={styles.sidebarFooter}>
        <button 
          onClick={handleLogout}
          className={`btn btn-outline-light w-100 ${styles.logoutButton}`}
        >
          <i className="bi bi-box-arrow-right me-2"></i>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
