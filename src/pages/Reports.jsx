import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ReportEmbed from '../components/ReportEmbed';
import ShareModal from '../components/ShareModal';
import { getAccessToken } from '../utils/auth';
import styles from '../styles/Dashboard.module.css';

const Reports = () => {
  const [embedToken, setEmbedToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareMessage, setShareMessage] = useState('');
  const navigate = useNavigate();

  // Power BI configuration
  const POWER_BI_CONFIG = {
  reportId: '257e6230-945a-48bb-aaf4-bea1a1566f4f',
  workspaceId: '1dc95921-79dd-4a48-9e38-cc2b3defe1a5',
};

  useEffect(() => {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    // Fetch embed token for full access
    fetchEmbedToken();
  }, [navigate]);

  const fetchEmbedToken = async () => {
    try {
      // Get user's access token for delegated permissions
      const userAccessToken = await getAccessToken();
      
      console.log('Frontend - Access token received:', userAccessToken ? 'Token received' : 'No token');
      console.log('Frontend - Token length:', userAccessToken ? userAccessToken.length : 0);
      
      const response = await fetch('http://localhost:5000/api/report/embed-token', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userAccessToken}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setEmbedToken(data.embedToken);
      } else {
        setError(data.error || 'Failed to get embed token');
      }
    } catch (error) {
      console.error('Error fetching embed token:', error);
      setError(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleShare = async (recipientEmail) => {
    setIsSharing(true);
    setShareMessage('');

    try {
      // Get user's access token to include in share request
      const userAccessToken = await getAccessToken();
      
      const response = await fetch('http://localhost:5000/api/report/share', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userAccessToken}`,
        },
        body: JSON.stringify({
          recipientEmail,
          reportId: POWER_BI_CONFIG.reportId,
          workspaceId: POWER_BI_CONFIG.workspaceId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setShareMessage('Report shared successfully! Check your email.');
        setShowShareModal(false);
      } else {
        setShareMessage(data.error || 'Failed to share report');
      }
    } catch (error) {
      setShareMessage('Error connecting to server');
    } finally {
      setIsSharing(false);
    }
  };

  if (isLoading) {
    return (
      <div className={styles.dashboard}>
        <Sidebar />
        <div className={styles.mainContent}>
          <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
            <div className="text-center">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3">Loading Power BI report...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.dashboard}>
        <Sidebar />
        <div className={styles.mainContent}>
          <div className="alert alert-danger m-4" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
            <strong>Error:</strong> {error}
            <div className="mt-3">
              <button className="btn btn-outline-primary me-2" onClick={fetchEmbedToken}>
                <i className="bi bi-arrow-clockwise me-2"></i>
                Retry
              </button>
              <button className="btn btn-outline-warning" onClick={() => {
                localStorage.removeItem('isLoggedIn');
                localStorage.removeItem('userEmail');
                navigate('/login');
              }}>
                <i className="bi bi-box-arrow-right me-2"></i>
                Login Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      <Sidebar />
      
      <div className={styles.mainContent}>
        <div className={styles.header}>
          <h2>
            <i className="bi bi-graph-up me-2"></i>
            Power BI Reports
          </h2>
          <button
            className="btn btn-primary"
            onClick={() => setShowShareModal(true)}
          >
            <i className="bi bi-share me-2"></i>
            Share Report
          </button>
        </div>

        <div className={styles.content}>
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="bi bi-file-earmark-bar-graph me-2"></i>
                Performance Analytics Dashboard
              </h5>
            </div>
            <div className="card-body p-0">
              {embedToken ? (
                                          <ReportEmbed
                            embedToken={embedToken}
                            reportId={POWER_BI_CONFIG.reportId}
                            workspaceId={POWER_BI_CONFIG.workspaceId}
                            accessLevel="Create"
                          />
              ) : (
                <div className="text-center p-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-3">Loading report...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        onShare={handleShare}
        isSharing={isSharing}
        message={shareMessage}
      />
    </div>
  );
};

export default Reports;
