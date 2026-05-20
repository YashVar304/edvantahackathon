import React, { useEffect, useState } from 'react';
import { CognifitSdk } from '@cognifit/launcher-js-sdk';
import { CognifitSdkConfig } from '@cognifit/launcher-js-sdk/lib/lib/cognifit.sdk.config';
import axios from 'axios';
import { games,training } from '../../data.js';

const fetchUserAccessToken = async () => {
  try {
    console.log(import.meta.env.VITE_CLIENT_ID);
    console.log(import.meta.env.VITE_CLIENT_SECRET);
    console.log(import.meta.env.VITE_USER_TOKEN);
    const response = await axios.post('https://api.cognifit.com/issue-access-token', {
      client_id:import.meta.env.VITE_CLIENT_ID,
      client_secret:import.meta.env.VITE_CLIENT_SECRET,
      user_token: import.meta.env.VITE_USER_TOKEN,
    });
    console.log('User access token fetched successfully:', response.data.access_token);
    return response.data.access_token;
  } catch (error) {
    console.error('Failed to fetch user access token:', error);
    throw error;
  }
};



const CognifitComponent = ({ containerId, clientId }) => {
  const [cognifitSdk, setCognifitSdk] = useState(null);
  const [cognifitUserAccessToken, setCognifitUserAccessToken] = useState(null);

  useEffect(() => {
    // Fetch the token when the component mounts
    const getToken = async () => {
      try {
        const token = await fetchUserAccessToken();
        setCognifitUserAccessToken(token);
      } catch (error) {
        console.error('Error fetching the user access token:', error);
      }
    };

    getToken();
  }, []);

  useEffect(() => {
    if (!cognifitUserAccessToken) return;

    const cognifitSdkConfig = new CognifitSdkConfig(
      containerId,
      clientId,
      cognifitUserAccessToken,
      {
        sandbox: false,
        appType: 'web',
        theme: 'light',
        showResults: false,
        isFullscreenEnabled: true,
        scale: 100,
        listenEvents: true,
      }
    );

    const sdkInstance = new CognifitSdk();

    sdkInstance
      .init(cognifitSdkConfig)
      .then((response) => {
        console.log('CogniFit SDK initialized:', response);
        setCognifitSdk(sdkInstance);
      })
      .catch((error) => {
        console.error('Error initializing SDK:', error);
      });

    return () => {
      if (sdkInstance) {
        cognifitSdk && cognifitSdk.dispose && cognifitSdk.dispose();
      }
    };
  }, [containerId, clientId, cognifitUserAccessToken]);

  const launchSession = (typeValue,keyValue) => {
    if (!cognifitSdk) {
      console.error('CogniFit SDK not initialized.');
      return;
    }

    cognifitSdk.start(typeValue, keyValue).subscribe({
      next: (cognifitSdkResponse) => {
        if (cognifitSdkResponse.isSessionCompleted()) {
          console.log('Session Completed:', cognifitSdkResponse.typeValue, cognifitSdkResponse.keyValue);
        }
        if (cognifitSdkResponse.isSessionAborted()) {
          console.warn('Session Aborted');
        }
        if (cognifitSdkResponse.isErrorLogin()) {
          console.error('Login Error');
        }
        if (cognifitSdkResponse.isEvent()) {
          const eventPayloadValues = cognifitSdkResponse.eventPayload.getValues();
          console.log('Event Payload:', eventPayloadValues);
        }
      },
      complete: () => {
        console.log('Session Complete');
      },
      error: (reason) => {
        console.error('Error during session:', reason);
        console.error('CogniFit SDK Error Code:', cognifitSdk.cognifitSdkError?.getError());
        console.error('CogniFit SDK Error Message:', cognifitSdk.cognifitSdkError?.getMessage());
      },
    });
  };

  return (
    <div>
      <h2>Choose a Game</h2>
      <div className="game-cards-container" style={{ display: 'flex', flexWrap: 'wrap' }}>
        {games.map((game) => (
          <div
            key={game.key}
            className="game-card"
            onClick={() => launchSession("GAME",game.key)}
            style={{
              width: '400px',
              margin: '10px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              cursor: 'pointer',
              boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
            }}
          >
            <img
              src={game.assets.images.icon}
              alt={game.assets.titles.en}
              style={{ width: '100%', height: '150px', objectFit: 'contain', borderTopLeftRadius: '8px', borderTopRightRadius: '8px' }}
            />
            <div style={{ padding: '10px' }}>
              <h3>{game.assets.titles.en}</h3>
              <p>{game.assets.descriptions.en.slice(0,50)}</p>
            </div>
          </div>
        ))}
      </div>
      <h2>Choose a Training</h2>
      <div className="training-cards-container" style={{ display: 'flex', flexWrap: 'wrap' }}>
        {training.map((train) => (
          <div
            key={train.key}
            className="training-card"
            onClick={() => launchSession("TRAINING",train.key)}
            style={{
              width: '400px',
              margin: '10px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              cursor: 'pointer',
              boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
            }}
          >
            <img
              src={train.assets.images.scareIconZodiac}
              alt={train.assets.titles.en}
              style={{ width: '100%', height: '150px', objectFit: 'contain', borderTopLeftRadius: '8px', borderTopRightRadius: '8px' }}
            />
            <div style={{ padding: '10px' }}>
              <h3>{train.assets.titles.en}</h3>
              <p>{train.assets.descriptions.en.slice(0,50)}</p>
            </div>
          </div>
        ))}
      </div>
      <div id={containerId} style={{ width: '100vw', height: '100vh', border: '1px solid #ddd', borderRadius: '8px', marginTop: '20px' }}></div>
    </div>
  );
};

export default CognifitComponent;
