// Frontend authentication utilities with Azure AD MSAL integration
import { PublicClientApplication } from '@azure/msal-browser';

// MSAL configuration for delegated permissions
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

// Power BI scopes for delegated permissions
const powerBIScopes = [
  'https://analysis.windows.net/powerbi/api/Report.Read.All',
  'https://analysis.windows.net/powerbi/api/Workspace.Read.All',
  'https://analysis.windows.net/powerbi/api/Content.Create'
];

// Initialize MSAL instance
const msalInstance = new PublicClientApplication(msalConfig);

// Make msalInstance available globally for debugging
if (typeof window !== 'undefined') {
  window.msalInstance = msalInstance;
}

// Initialize MSAL and handle redirect
msalInstance.initialize().then(() => {
  console.log('MSAL initialized successfully');
  
  // Handle redirect response
  msalInstance.handleRedirectPromise().then((response) => {
    if (response) {
      console.log('Redirect response received:', response);
      if (response.account) {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userEmail', response.account.username);
        console.log('User logged in via redirect:', response.account.username);
        
        // Set the active account in MSAL
        msalInstance.setActiveAccount(response.account);
        console.log('Active account set in MSAL');
      }
    } else {
      console.log('No redirect response - user not coming from Azure AD');
    }
  }).catch((error) => {
    console.error('Error handling redirect:', error);
  });
}).catch((error) => {
  console.error('MSAL initialization failed:', error);
});

// Check if user is logged in
export const isAuthenticated = () => {
  try {
    const accounts = msalInstance.getAllAccounts();
    const hasAccounts = accounts.length > 0;
    const hasLocalStorage = localStorage.getItem('isLoggedIn') === 'true';
    
    console.log('Auth check - Accounts:', accounts.length, 'LocalStorage:', hasLocalStorage);
    
    // If localStorage says logged in but MSAL has no accounts, try to restore
    if (hasLocalStorage && !hasAccounts) {
      console.log('LocalStorage says logged in but no MSAL accounts - this might be a session issue');
    }
    
    // Return true if either MSAL has accounts OR localStorage says logged in
    return hasAccounts || hasLocalStorage;
  } catch (error) {
    console.error('Error checking authentication:', error);
    // Fallback to localStorage check
    return localStorage.getItem('isLoggedIn') === 'true';
  }
};

// Login function using Azure AD
export const login = async () => {
  try {
    console.log('Starting Azure AD login...');
    
    // Check if there are any cached accounts first
    const accounts = msalInstance.getAllAccounts();
    if (accounts.length > 0) {
      console.log('Found cached account:', accounts[0].username);
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userEmail', accounts[0].username);
      
      // Set the active account
      msalInstance.setActiveAccount(accounts[0]);
      console.log('Active account set from cache');
      
      return { 
        success: true, 
        user: { 
          email: accounts[0].username,
          name: accounts[0].name 
        } 
      };
    }
    
    const loginRequest = {
      scopes: powerBIScopes,
      prompt: 'select_account'
    };

    console.log('Login request:', loginRequest);
    
    // Use redirect flow
    await msalInstance.loginRedirect(loginRequest);
    
    // This won't execute because redirect happens
    return { success: true, user: null };
    
  } catch (error) {
    console.error('Detailed login error:', error);
    console.error('Error message:', error.message);
    console.error('Error code:', error.errorCode);
    
    // Handle interaction in progress error
    if (error.errorCode === 'interaction_in_progress') {
      throw new Error('Login is already in progress. Please wait...');
    }
    
    throw new Error(`Failed to login with Azure AD: ${error.message}`);
  }
};

// Get access token for Power BI API calls
export const getAccessToken = async () => {
  try {
    const accounts = msalInstance.getAllAccounts();
    console.log('Getting access token - Accounts found:', accounts.length);
    
    if (accounts.length === 0) {
      throw new Error('No user logged in - please login first');
    }

    const silentRequest = {
      scopes: powerBIScopes,
      account: accounts[0]
    };

    console.log('Attempting silent token acquisition');
    const response = await msalInstance.acquireTokenSilent(silentRequest);
    console.log('Silent token acquisition successful');
    return response.accessToken;
  } catch (error) {
    console.error('Error getting access token:', error);
    
    // Handle interaction in progress
    if (error.errorCode === 'interaction_in_progress') {
      throw new Error('Login is already in progress. Please wait...');
    }
    
    // For now, just throw the error instead of trying interactive login
    // This prevents the redirect loop
    throw new Error('Failed to get access token. Please try logging in again.');
  }
};

// Logout function
export const logout = async () => {
  try {
    // Clear MSAL cache
    msalInstance.clearCache();
    
    // Clear localStorage
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    
    console.log('Logout successful - all authentication data cleared');
  } catch (error) {
    console.error('Logout error:', error);
    // Clear local storage even if logout fails
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
  }
};

// Get current user
export const getCurrentUser = () => {
  if (isAuthenticated()) {
    const accounts = msalInstance.getAllAccounts();
    if (accounts.length > 0) {
      return {
        email: accounts[0].username,
        name: accounts[0].name
      };
    }
  }
  return null;
};
