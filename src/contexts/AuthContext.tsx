import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import toast from 'react-hot-toast';

interface User {
  id: string;
  name: string;
  phone: string; // Téléphone au lieu d'email
  email?: string; // Email optionnel
  userType: 'client' | 'admin';
  profile_picture_url?: string;
}

interface AuthContextType {
  isLoggedIn: boolean;
  isAdminLoggedIn: boolean;
  user: User | null;
  setUser: (user: User | null) => void;
  login: (userData: User) => void;
  adminLogin: (userData: User) => void;
  logout: () => void;
  adminLogout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

// Mappe un utilisateur tel que renvoyé par l'API vers la forme locale du contexte
function toLocalUserShape(raw: any | null): User | null {
  if (!raw) return null;
  const name = raw.first_name || raw.last_name
    ? `${raw.first_name || ''} ${raw.last_name || ''}`.trim()
    : (raw.username || raw.name || 'Utilisateur');
  return {
    id: String(raw.id ?? raw.user_id ?? ''),
    name,
    phone: raw.phone || '',
    email: raw.email || undefined,
    userType: (raw.user_type || raw.userType || 'client') as 'client' | 'admin',
    profile_picture_url: raw.profile_picture_url || undefined,
  };
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  // Initialiser immédiatement depuis localStorage pour éviter le flash/redirect
  const initialIsLoggedIn = (typeof window !== 'undefined') && localStorage.getItem('isLoggedIn') === 'true';
  const initialIsAdminLoggedIn = (typeof window !== 'undefined') && localStorage.getItem('isAdminLoggedIn') === 'true';
  const initialRawUser = (typeof window !== 'undefined') ? localStorage.getItem('user') : null;
  const initialUser = initialRawUser ? toLocalUserShape(safeJsonParse(initialRawUser)) : null;

  const [isLoggedIn, setIsLoggedIn] = useState(initialIsLoggedIn || (!!localStorage.getItem('token')));
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(initialIsAdminLoggedIn);
  const [user, setUser] = useState<User | null>(initialUser);

  // Vérifier l'état de connexion au chargement (synchroniser si besoin)
  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = localStorage.getItem('token');
      const storedIsLoggedIn = localStorage.getItem('isLoggedIn') === 'true' || !!token;
      const storedIsAdminLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
      const storedUser = localStorage.getItem('user');

      // Si on a un token, vérifier sa validité
      if (token) {
        try {
          const response = await fetch('http://localhost:8000/api/auth/profile/', {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          if (response.ok) {
            // Token valide
            setIsLoggedIn(storedIsLoggedIn);
            setIsAdminLoggedIn(storedIsAdminLoggedIn);
            
            if (storedUser) {
              try {
                const parsed = safeJsonParse(storedUser);
                setUser(toLocalUserShape(parsed));
              } catch (error) {
                console.error('Erreur lors du parsing des données utilisateur:', error);
                localStorage.removeItem('isLoggedIn');
                localStorage.removeItem('user');
                setIsLoggedIn(false);
                setUser(null);
              }
            }
          } else {
            // Token invalide, nettoyer
            console.log('Token invalide, nettoyage des données de session');
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('isAdminLoggedIn');
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            localStorage.removeItem('refresh');
            setIsLoggedIn(false);
            setIsAdminLoggedIn(false);
            setUser(null);
          }
        } catch (error) {
          console.error('Erreur lors de la vérification du token:', error);
          // En cas d'erreur réseau, on garde l'état actuel
          setIsLoggedIn(storedIsLoggedIn);
          setIsAdminLoggedIn(storedIsAdminLoggedIn);
          
          if (storedUser) {
            try {
              const parsed = safeJsonParse(storedUser);
              setUser(toLocalUserShape(parsed));
            } catch (error) {
              console.error('Erreur lors du parsing des données utilisateur:', error);
            }
          }
        }
      } else {
        // Pas de token
        setIsLoggedIn(false);
        setIsAdminLoggedIn(false);
        setUser(null);
      }
    };

    checkAuthStatus();

    // Écouter les changements de localStorage
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'isLoggedIn' || e.key === 'isAdminLoggedIn' || e.key === 'user' || e.key === 'token') {
        checkAuthStatus();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const login = (userData: User) => {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('user', JSON.stringify(userData));
    setIsLoggedIn(true);
    setUser(userData);
    toast.success('Connexion réussie');
  };

  const adminLogin = (userData: User) => {
    localStorage.setItem('isAdminLoggedIn', 'true');
    localStorage.setItem('user', JSON.stringify(userData));
    setIsAdminLoggedIn(true);
    setUser(userData);
    toast.success('Connexion admin réussie');
  };

  const logout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('refresh');
    setIsLoggedIn(false);
    setUser(null);
    toast.success('Déconnexion réussie');
  };

  const adminLogout = () => {
    localStorage.removeItem('isAdminLoggedIn');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('refresh');
    setIsAdminLoggedIn(false);
    setUser(null);
    toast.success('Déconnexion admin réussie');
  };

  const value: AuthContextType = {
    isLoggedIn,
    isAdminLoggedIn,
    user,
    setUser,
    login,
    adminLogin,
    logout,
    adminLogout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

function safeJsonParse(s: string): any | null {
  try { return JSON.parse(s); } catch { return null; }
} 