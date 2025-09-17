import React, { useState, useEffect } from 'react';
import { PublicClientApplication } from '@azure/msal-browser';

const DebugInfo = () => {
  const [debugInfo, setDebugInfo] = useState({});
  const [msalInstance, setMsalInstance] = useState(null);

  useEffect(() => {
    const msalConfig = {
      auth: {
        clientId: 'cbce1dff-c19e-4822-b9a1-6200b350c12d',
        authority: 'https://login.microsoftonline.com/b0a71bc6-0907-4db1-8147-498a7e7373b8',
        redirectUri: window.location.origin // This will be http://localhost:5173 for Vite
      },
      cache: {
        cacheLocation: 'sessionStorage',
        storeAuthStateInCookie: false,
      }
    };

    const msal = new PublicClientApplication(msalConfig);
    setMsalInstance(msal);

    msal.initialize().then(() => {
      console.log('MSAL Debug - Initialized successfully');
      setDebugInfo(prev => ({
        ...prev,
        msalInitialized: true,
        accounts: msal.getAllAccounts(),
        config: msalConfig
      }));
    }).catch((error) => {
      console.error('MSAL Debug - Initialization failed:', error);
      setDebugInfo(prev => ({
        ...prev,
        msalInitialized: false,
        initError: error.message
      }));
    });
  }, []);

  const testLogin = async () => {
    if (!msalInstance) return;

    try {
      const loginRequest = {
        scopes: ['https://analysis.windows.net/powerbi/api/Report.Read.All'],
        prompt: 'select_account'
      };

      console.log('Debug - Testing login with request:', loginRequest);
      const response = await msalInstance.loginPopup(loginRequest);
      console.log('Debug - Login response:', response);
      
      setDebugInfo(prev => ({
        ...prev,
        loginSuccess: true,
        loginResponse: response
      }));
    } catch (error) {
      console.error('Debug - Login failed:', error);
      setDebugInfo(prev => ({
        ...prev,
        loginSuccess: false,
        loginError: error.message,
        errorCode: error.errorCode,
        errorDetails: error.errorDetails
      }));
    }
  };

  return (
    <div className="card mt-4">
      <div className="card-header">
        <h5>Debug Information</h5>
      </div>
      <div className="card-body">
        <div className="mb-3">
          <button className="btn btn-primary" onClick={testLogin}>
            Test Azure AD Login
          </button>
        </div>
        
        <pre className="bg-light p-3" style={{ fontSize: '12px', maxHeight: '400px', overflow: 'auto' }}>
          {JSON.stringify(debugInfo, null, 2)}
        </pre>
        
        <div className="mt-3">
          <h6>Common Issues:</h6>
          <ul>
            <li><strong>IMPORTANT:</strong> Make sure redirect URI <code>http://localhost:5173</code> is added to Azure AD app (Vite uses port 5173, not 3000)</li>
            <li>Check that Client ID matches: <code>cbce1dff-c19e-4822-b9a1-6200b350c12d</code></li>
            <li>Verify Tenant ID: <code>b0a71bc6-0907-4db1-8147-498a7e7373b8</code></li>
            <li>Ensure admin consent is granted for Power BI permissions</li>
            <li>Current redirect URI: <code>{window.location.origin}</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DebugInfo;
