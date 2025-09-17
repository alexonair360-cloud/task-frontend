import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, isAuthenticated } from '../utils/auth';
import styles from '../styles/Login.module.css';

const Login = () => {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already authenticated
    const checkAuth = () => {
      if (isAuthenticated()) {
        console.log('User already authenticated, redirecting to dashboard');
        navigate('/dashboard');
      }
    };

    // Check after a short delay to allow MSAL to initialize
    const timer = setTimeout(checkAuth, 1000);
    return () => clearTimeout(timer);
  }, [navigate]);


  const handleAzureLogin = async () => {
    setIsLoading(true);
    setError('');

    try {
      console.log('Attempting Azure AD login...');
      const result = await login();
      
      if (result.success && result.user) {
        // User is already logged in
        console.log('User already logged in, navigating to dashboard...');
        navigate('/dashboard');
      } else {
        // Redirect flow initiated, user will be redirected to Azure AD
        console.log('Redirect flow initiated, user will be redirected...');
        // Don't set loading to false here as the page will redirect
      }
    } catch (error) {
      console.error('Login failed:', error);
      setError(`Login failed: ${error.message}`);
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginCard}>
        <div className="text-center mb-4">
          <h2 className={styles.title}>Power BI Sharing App</h2>
          <p className="text-muted">Sign in with your Azure AD account</p>
        </div>
        
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}
        
        <div className="text-center">
          <button 
            onClick={handleAzureLogin}
            className={`btn btn-primary w-100 ${styles.loginButton}`}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Signing In...
              </>
            ) : (
              <>
                <i className="bi bi-microsoft me-2"></i>
                Sign in with Microsoft
              </>
            )}
          </button>
        </div>
        
        
        <div className="mt-3 text-center">
          <small className="text-muted">
            You will be redirected to Microsoft login page
          </small>
        </div>
      </div>
    </div>
  );
};

export default Login;
