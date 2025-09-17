import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { isAuthenticated } from '../utils/auth';
import styles from '../styles/Dashboard.module.css';

const Dashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = () => {
      if (!isAuthenticated()) {
        console.log('User not authenticated, redirecting to login');
        navigate('/login');
      } else {
        console.log('User authenticated, redirecting to reports');
        navigate('/reports');
      }
    };

    // Check after a short delay to allow MSAL to initialize
    const timer = setTimeout(checkAuth, 1000);
    return () => clearTimeout(timer);
  }, [navigate]);



  return (
    <div className={styles.dashboard}>
      <Sidebar />
      <div className={styles.mainContent}>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
        </div>
            <p className="mt-3">Redirecting to Reports...</p>
              </div>
            </div>
          </div>
    </div>
  );
};

export default Dashboard;
