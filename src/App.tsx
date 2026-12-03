import { useEffect, useState } from 'react';
import { MantineProvider } from '@mantine/core';
import { APP_CONFIG } from './config/appConfig';
import { mantineXpTheme } from './theme/mantineXpTheme';
import { WindowManagerProvider } from './context/WindowManagerContext';
import { LoginScreen } from './components/auth/LoginScreen';
import { Desktop } from './components/desktop/Desktop';
import { isSessionAuthenticated, setSessionAuthenticated } from './utils/auth';

export function App() {
  const [authenticated, setAuthenticated] = useState<boolean>(() => isSessionAuthenticated());

  useEffect(() => {
    document.title = APP_CONFIG.siteTitle;
  }, []);

  const handleLoginSuccess = () => {
    setSessionAuthenticated(true);
    setAuthenticated(true);
  };

  const handleLogout = () => {
    setSessionAuthenticated(false);
    setAuthenticated(false);
  };

  return (
    <MantineProvider theme={mantineXpTheme} forceColorScheme="light">
      {authenticated ? (
        <WindowManagerProvider>
          <Desktop onLogout={handleLogout} />
        </WindowManagerProvider>
      ) : (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      )}
    </MantineProvider>
  );
}

export default App;
