import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import ReportEmbed from '../components/ReportEmbed';
import OtpVerification from '../components/OtpVerification';

const RecipientReport = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState('email'); // 'email', 'otp', 'report'
  const [email, setEmail] = useState('');
  const [embedToken, setEmbedToken] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get token and access from URL params
  const token = searchParams.get('token');
  const access = searchParams.get('access');

  useEffect(() => {
    // Validate URL parameters
    if (!token || access !== 'read') {
      setError('Invalid or missing access parameters');
      return;
    }
  }, [token, access]);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();

      if (response.ok) {
        setCurrentStep('otp');
      } else {
        setError(data.error || 'Failed to send OTP');
      }
    } catch (error) {
      setError('Error connecting to server');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpVerificationSuccess = async (verificationToken) => {
    try {
      // Get embed token for recipient with read-only access
      const response = await fetch(`http://localhost:5000/api/report/embed-token/recipient?token=${token}&access=${access}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (response.ok) {
        setEmbedToken(data.embedToken);
        setCurrentStep('report');
      } else {
        setError(data.error || 'Failed to get report access');
      }
    } catch (error) {
      setError('Error connecting to server');
    }
  };

  const handleBackToEmail = () => {
    setCurrentStep('email');
    setError('');
  };

  if (error && currentStep === 'email') {
    return (
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-4">
            <div className="card shadow">
              <div className="card-body p-4">
                <div className="text-center mb-4">
                  <i className="bi bi-exclamation-triangle text-danger" style={{ fontSize: '3rem' }}></i>
                  <h4 className="mt-3">Access Error</h4>
                </div>
                <div className="alert alert-danger">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {error}
                </div>
                <div className="text-center">
                  <button
                    className="btn btn-primary"
                    onClick={() => window.close()}
                  >
                    <i className="bi bi-x-circle me-2"></i>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'email') {
    return (
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-4">
            <div className="card shadow">
              <div className="card-body p-4">
                <div className="text-center mb-4">
                  <i className="bi bi-shield-check text-primary" style={{ fontSize: '3rem' }}></i>
                  <h4 className="mt-3">Access Shared Report</h4>
                  <p className="text-muted">
                    Enter your email to verify access to the shared Power BI report
                  </p>
                </div>

                {error && (
                  <div className="alert alert-danger">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {error}
                  </div>
                )}

                <form onSubmit={handleEmailSubmit}>
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label">
                      <i className="bi bi-envelope me-2"></i>
                      Email Address
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      required
                      disabled={isLoading}
                    />
                  </div>

                  <div className="d-grid gap-2">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={isLoading || !email.trim()}
                    >
                      {isLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Sending OTP...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-arrow-right me-2"></i>
                          Continue
                        </>
                      )}
                    </button>
                  </div>
                </form>

                <div className="alert alert-info mt-3">
                  <i className="bi bi-info-circle me-2"></i>
                  <small>
                    <strong>Note:</strong> You will receive a one-time password (OTP) 
                    to verify your email address and access the report.
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'otp') {
    return (
      <OtpVerification
        email={email}
        onVerificationSuccess={handleOtpVerificationSuccess}
        onBack={handleBackToEmail}
      />
    );
  }

  if (currentStep === 'report') {
    return (
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center p-3 bg-light border-bottom">
              <div>
                <h4 className="mb-0">
                  <i className="bi bi-file-earmark-bar-graph me-2"></i>
                  Shared Power BI Report
                </h4>
                <small className="text-muted">Read-only access • Expires in 1 hour</small>
              </div>
              <div className="d-flex gap-2">
                <span className="badge bg-warning">
                  <i className="bi bi-eye me-1"></i>
                  Read Only
                </span>
                <button
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => window.close()}
                >
                  <i className="bi bi-x-circle me-1"></i>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="row">
          <div className="col-12">
            {embedToken ? (
                                              <ReportEmbed
          embedToken={embedToken}
          reportId="257e6230-945a-48bb-aaf4-bea1a1566f4f"
          workspaceId="1dc95921-79dd-4a48-9e38-cc2b3defe1a5"
          accessLevel="View"
        />
            ) : (
              <div className="text-center p-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3">Loading shared report...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default RecipientReport;
