import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import store from './app/store';
import App from './App';
import './index.css';

// Bind access token setter to window for axios interceptor
window.__kgmsAccessToken = store.getState().auth.accessToken;
window.__kgmsSetToken = (token) => {
  window.__kgmsAccessToken = token;
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#FFFFFF',
              color: '#374151',
              border: '1px solid #E5E0D8',
              boxShadow: '0 8px 24px 0 rgba(0,0,0,0.08)',
              fontSize: '13px',
              borderRadius: '8px',
            },
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);

