import React, { useState } from 'react';

const OtpVerification = ({ email, onVerificationSuccess, onBack }) => {
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isResending, setIsResending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!otp.trim()) {
      setMessage('Please enter the OTP');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          otp: otp.trim()
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('OTP verified successfully!');
        setTimeout(() => {
          onVerificationSuccess(data.token);
        }, 1000);
      } else {
        setMessage(data.error || 'Invalid OTP. Please try again.');
      }
    } catch (error) {
      setMessage('Error connecting to server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setIsResending(true);
    setMessage('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('OTP resent successfully! Check your email.');
      } else {
        setMessage(data.error || 'Failed to resend OTP');
      }
    } catch (error) {
      setMessage('Error connecting to server');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-4">
          <div className="card shadow">
            <div className="card-body p-4">
              <div className="text-center mb-4">
                <i className="bi bi-shield-check text-primary" style={{ fontSize: '3rem' }}></i>
                <h4 className="mt-3">Verify Your Email</h4>
                <p className="text-muted">
                  We've sent a verification code to<br />
                  <strong>{email}</strong>
                </p>
              </div>

              {message && (
                <div className={`alert ${message.includes('successfully') ? 'alert-success' : 'alert-danger'}`}>
                  <i className={`bi ${message.includes('successfully') ? 'bi-check-circle' : 'bi-exclamation-triangle'} me-2`}></i>
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="otp" className="form-label">
                    <i className="bi bi-key me-2"></i>
                    Enter OTP
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-lg text-center"
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit code"
                    maxLength="6"
                    required
                    disabled={isLoading}
                    style={{ letterSpacing: '0.5em', fontSize: '1.2rem' }}
                  />
                </div>

                <div className="d-grid gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary btn-lg"
                    disabled={isLoading || !otp.trim()}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Verifying...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle me-2"></i>
                        Verify OTP
                      </>
                    )}
                  </button>
                </div>
              </form>

              <div className="text-center mt-3">
                <button
                  type="button"
                  className="btn btn-link text-decoration-none"
                  onClick={handleResendOtp}
                  disabled={isResending}
                >
                  {isResending ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Resending...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-arrow-clockwise me-2"></i>
                      Resend OTP
                    </>
                  )}
                </button>
              </div>

              <div className="text-center mt-3">
                <button
                  type="button"
                  className="btn btn-link text-decoration-none"
                  onClick={onBack}
                  disabled={isLoading}
                >
                  <i className="bi bi-arrow-left me-2"></i>
                  Back to Email Entry
                </button>
              </div>

              <div className="alert alert-info mt-3">
                <i className="bi bi-info-circle me-2"></i>
                <small>
                  <strong>Note:</strong> The OTP is valid for 10 minutes. 
                  If you don't receive it, check your spam folder.
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OtpVerification;




