import React, { useEffect, useRef, useState } from 'react';
import * as powerbi from 'powerbi-client';

const ReportEmbed = ({ embedToken, reportId, workspaceId, accessLevel = 'Create' }) => {
  const ref = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!ref.current || !embedToken || !reportId || !workspaceId) {
      if (!embedToken || !reportId || !workspaceId) {
        setError('Missing required parameters for Power BI embedding');
      }
      setIsLoading(false);
      return;
    }

    // Check if this is a demo token (contains "demo" or "mock" in the token)
    const isMockToken = embedToken.toLowerCase().includes('demo') || 
                       embedToken.toLowerCase().includes('mock');
    
    if (isMockToken) {
      setError('🔧 Azure AD permissions not configured yet. This is a demo token. To see the real Power BI report, please configure Azure AD app permissions and grant admin consent.');
      setIsLoading(false);
      return;
    }

    // Create Power BI service instance
    const pbi = new powerbi.service.Service(
      powerbi.factories.hpmFactory,
      powerbi.factories.wpmpFactory,
      powerbi.factories.routerFactory
    );

    // Configure embed configuration based on access level
    const embedConfig = {
      type: 'report',
      id: reportId,
      embedUrl: `https://app.powerbi.com/reportEmbed?reportId=${reportId}&groupId=${workspaceId}`,
      accessToken: embedToken, // Use embedToken as accessToken
      tokenType: powerbi.models.TokenType.Embed,
      settings: {
        panes: {
          filters: { visible: accessLevel === 'Create' || accessLevel === 'Edit' },
          pageNavigation: { visible: true },
          bookmarks: { visible: accessLevel === 'Create' || accessLevel === 'Edit' },
          selection: { visible: accessLevel === 'Create' || accessLevel === 'Edit' }
        },
        interactions: { enabled: accessLevel === 'Create' || accessLevel === 'Edit' },
        navContentPaneEnabled: accessLevel === 'Create' || accessLevel === 'Edit',
        useCustomSaveAsDialog: accessLevel === 'Create' || accessLevel === 'Edit'
      }
    };

    try {
      // Check if there's an existing embed and reset it
      try {
        const existing = pbi.get(ref.current);
        if (existing) {
          pbi.reset(ref.current);
        }
      } catch (resetError) {
        console.warn('No existing Power BI instance to reset:', resetError.message);
      }

      // Embed the report
      const report = pbi.embed(ref.current, embedConfig);

      // Handle events
      report.on('loaded', () => {
        setIsLoading(false);
        console.log('Power BI report loaded successfully');
      });

      report.on('error', (event) => {
        setError('Failed to load Power BI report');
        setIsLoading(false);
        console.error('Power BI embed error:', event);
      });

      // Cleanup function
      return () => {
        try {
          if (ref.current) {
            pbi.reset(ref.current);
          }
        } catch (err) {
          console.warn('Error during cleanup:', err);
        }
      };
    } catch (err) {
      setError('Error embedding Power BI report');
      setIsLoading(false);
      console.error('Embed error:', err);
    }
  }, [embedToken, reportId, workspaceId, accessLevel]);

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        <i className="bi bi-exclamation-triangle me-2"></i>
        {error}
      </div>
    );
  }

  return (
    <div className="report-embed-container">
      {isLoading && (
        <div className="text-center p-4">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading Power BI report...</p>
        </div>
      )}
      <div 
        ref={ref} 
        className="powerbi-report"
        style={{ 
          height: '600px', 
          width: '100%',
          border: '1px solid #dee2e6',
          borderRadius: '8px'
        }}
      />
    </div>
  );
};

export default ReportEmbed;
