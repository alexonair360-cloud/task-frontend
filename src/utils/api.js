// API utilities for backend communication

const API_BASE_URL = 'http://localhost:5000/api';

// Generic API call function
const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
};

// Power BI Report API calls
export const getEmbedToken = async () => {
  return apiCall('/report/embed-token', {
    method: 'GET',
  });
};

export const getRecipientEmbedToken = async (token, access) => {
  return apiCall(`/report/embed-token/recipient?token=${token}&access=${access}`, {
    method: 'GET',
  });
};

export const shareReport = async (recipientEmail, reportId, workspaceId) => {
  return apiCall('/report/share', {
    method: 'POST',
    body: JSON.stringify({
      recipientEmail,
      reportId,
      workspaceId,
    }),
  });
};

// Authentication API calls
export const sendOtp = async (email) => {
  return apiCall('/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
};

export const verifyOtp = async (email, otp) => {
  return apiCall('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ email, otp }),
  });
};

// Frontend-only login (no backend call needed)
export const loginUser = async (email, password) => {
  // This would typically call the backend, but for frontend-only auth:
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email === 'admin@example.com' && password === 'admin123') {
        resolve({ success: true, user: { email } });
      } else {
        reject(new Error('Invalid credentials'));
      }
    }, 1000);
  });
};





