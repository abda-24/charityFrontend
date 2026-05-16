import { RouterProvider } from 'react-router-dom';
import { routes } from './routes/routes';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { Toaster } from 'react-hot-toast';
import { GoogleOAuthProvider } from '@react-oauth/google';

function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <LanguageProvider>
      <AuthProvider>
        <Toaster
          position="top-center"
          gutter={10}
          containerStyle={{ top: '1rem', zIndex: 9999 }}
          toastOptions={{
            custom: {
              duration: 4000,
              // Strip all default styles so our CustomToast owns its own look
              style: {
                padding: 0,
                margin: 0,
                background: 'transparent',
                boxShadow: 'none',
                maxWidth: '420px',
              },
            },
          }}
        />
        <RouterProvider router={routes} />
      </AuthProvider>
      </LanguageProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
