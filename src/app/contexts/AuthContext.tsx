import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '../../../utils/supabase/info';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  user: { email: string; name: string } | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<{ email: string; name: string } | null>(null);

  const isAdminSession = (session: Awaited<ReturnType<typeof supabase.auth.getSession>>['data']['session']) =>
    session?.user.app_metadata?.role === 'admin';

  const syncSession = (session: Awaited<ReturnType<typeof supabase.auth.getSession>>['data']['session']) => {
    const authorized = isAdminSession(session);
    const email = session?.user.email;
    setIsAuthenticated(authorized);
    setUser(authorized && email ? { email, name: session.user.user_metadata?.name || 'Admin User' } : null);
  };

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      syncSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      syncSession(session);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, message: error.message };
    if (data.session?.user.app_metadata?.role !== 'admin') {
      await supabase.auth.signOut();
      syncSession(null);
      return { success: false, message: 'This account does not have administrator access.' };
    }
    return { success: true };
  };


  const logout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
