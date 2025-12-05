import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { ComplaintForm } from './components/ComplaintForm';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { Header } from './components/layout/Header';


type View = 'public' | 'admin-login' | 'admin-dashboard';

function App() {
  const [view, setView] = useState<View>('public');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
      if (session && view === 'admin-login') {
        setView('admin-dashboard');
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
      if (session && view === 'admin-login') {
        setView('admin-dashboard');
      } else if (!session && view === 'admin-dashboard') {
        setView('admin-login');
      }
    });

    return () => subscription.unsubscribe();
  }, [view]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setView('public');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header
        view={view}
        isAuthenticated={isAuthenticated}
        onNavigate={setView}
        onLogout={handleLogout}
      />

      <main className="flex-grow pt-32 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {view === 'public' && (
          <div className="space-y-12">
            <ComplaintForm />
          </div>
        )}

        {view === 'admin-login' && !isAuthenticated && (
          <div className="max-w-md mx-auto mt-10">
            <AdminLogin onLogin={() => setView('admin-dashboard')} />
          </div>
        )}

        {view === 'admin-dashboard' && isAuthenticated && (
          <div className="mt-4">
            <AdminDashboard onLogout={handleLogout} />
          </div>
        )}
      </main>


    </div>
  );
}

export default App;
