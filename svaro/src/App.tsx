import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAppStore } from './stores/useAppStore';
import { useAuthStore } from './stores/useAuthStore';

// Layouts
import MainLayout from './components/navigation/MainLayout';
import OwnerProtectedRoute from './features/owner/OwnerProtectedRoute';

// Features
import Dashboard from './features/dashboard/Dashboard';
import Onboarding from './features/onboarding/Onboarding';
import Workout from './features/workout/Workout';
import Nutrition from './features/nutrition/Nutrition';
import Progress from './features/progress/Progress';
import More from './features/settings/More';
import Login from './features/auth/Login';

function App() {
  const { profile, isLoading: isAppLoading, loadingMessage, loadInitialData } = useAppStore();
  const { user, initialize: initAuth, isLoading: isAuthLoading } = useAuthStore();

  const isLoading = isAppLoading || isAuthLoading;

  useEffect(() => {
    initAuth();

    // Set up native Deep Link listener for OAuth callbacks
    import('@capacitor/app').then(({ App: CapApp }) => {
      CapApp.addListener('appUrlOpen', async (data) => {
        if (data.url.includes('svaro://auth/callback')) {
          const { supabase } = await import('./lib/supabase');
          
          // In some environments Supabase automatically picks up the URL from window.location.
          // But on Capacitor, we might need to manually extract hash/query and exchange it.
          const url = new URL(data.url);
          
          if (url.hash || url.search) {
            if (url.searchParams.has('code')) {
              await supabase.auth.exchangeCodeForSession(url.search);
            }
            // For implicit flow or PKCE fallback, push to history so getSession reads it
            window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
            
            useAuthStore.setState({ isLoading: true });
            initAuth();
          }
        }
      });
    }).catch(() => {
      // Ignore if not in capacitor environment
    });
  }, [initAuth]);

  useEffect(() => {
    if (user) {
      loadInitialData(user.id);
    } else {
      loadInitialData();
    }
  }, [user, loadInitialData]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background text-text">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-surface border-t-accent rounded-full animate-spin"></div>
          <p className="font-bold tracking-widest text-sm text-text-muted">LOADING SVARO OS</p>
          {loadingMessage && (
            <p className="text-xs text-text-muted tracking-wider opacity-70">{loadingMessage}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {!user ? (
          <>
            <Route path="/auth" element={<Login />} />
            <Route path="*" element={<Navigate to="/auth" replace />} />
          </>
        ) : !profile ? (
          <>
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="*" element={<Navigate to="/onboarding" replace />} />
          </>
        ) : (
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/fitness" element={<Workout />} />
            <Route path="/nutrition/*" element={<Nutrition />} />
            <Route path="/health/*" element={<Progress />} />
            <Route path="/settings/*" element={<More />} />
          </Route>
        )}

        <Route path="/owner/*" element={<OwnerProtectedRoute />} />
        
        <Route path="*" element={<Navigate to={!user ? "/auth" : (!profile ? "/onboarding" : "/")} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
