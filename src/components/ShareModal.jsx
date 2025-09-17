import React, { useState } from 'react';

const ShareModal = ({ isOpen, onClose, onShare, isSharing, message }) => {
  const [recipientEmail, setRecipientEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (recipientEmail.trim()) {
      onShare(recipientEmail);
    }
  };

  const handleClose = () => {
    setRecipientEmail('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className="bi bi-share me-2"></i>
              Share Power BI Report
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={handleClose}
              disabled={isSharing}
            ></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {message && (
                <div className={`alert ${message.includes('successfully') ? 'alert-success' : 'alert-danger'}`}>
                  <i className={`bi ${message.includes('successfully') ? 'bi-check-circle' : 'bi-exclamation-triangle'} me-2`}></i>
                  {message}
                </div>
              )}
              
              <div className="mb-3">
                <label htmlFor="recipientEmail" className="form-label">
                  <i className="bi bi-envelope me-2"></i>
                  Recipient Email
                </label>
                <input
                  type="email"
                  className="form-control"
                  id="recipientEmail"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="Enter recipient email address"
                  required
                  disabled={isSharing}
                />
                <div className="form-text">
                  The recipient will receive a secure link with read-only access to this report.
                </div>
              </div>

              <div className="alert alert-info">
                <i className="bi bi-info-circle me-2"></i>
                <strong>Sharing Details:</strong>
                <ul className="mb-0 mt-2">
                  <li>Recipient will get read-only access</li>
                  <li>Link expires in 1 hour</li>
                  <li>OTP verification required for access</li>
                </ul>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClose}
                disabled={isSharing}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSharing || !recipientEmail.trim()}
              >
                {isSharing ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Sharing...
                  </>
                ) : (
                  <>
                    <i className="bi bi-send me-2"></i>
                    Share Report
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;




