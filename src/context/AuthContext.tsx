import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo } from 'react';
import { UserProfile, SavedLaptopItem, SavedQuizResult, SavedRecommendationSummary, QuizAnswers } from '../types.ts';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  savedLaptops: SavedLaptopItem[];
  savedResults: SavedQuizResult[];
  savedLaptopSlugs: Set<string>;
  isLaptopSaved: (slug: string) => boolean;
  saveLaptop: (slug: string, notes?: string) => Promise<{ success: boolean; error?: string }>;
  removeSavedLaptop: (slug: string) => Promise<{ success: boolean; error?: string }>;
  saveQuizResult: (title: string, answers: QuizAnswers, recommendations: SavedRecommendationSummary[]) => Promise<{ success: boolean; error?: string }>;
  deleteQuizResult: (id: string) => Promise<{ success: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<{ success: boolean; message: string; resetToken?: string }>;
  resetPassword: (token: string, newPassword: string) => Promise<{ success: boolean; message: string }>;
  authModalOpen: boolean;
  authModalTab: 'login' | 'signup' | 'forgot' | 'reset';
  openAuthModal: (tab?: 'login' | 'signup' | 'forgot' | 'reset') => void;
  closeAuthModal: () => void;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem('laptopmatch_token');
    } catch {
      return null;
    }
  });

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [savedLaptops, setSavedLaptops] = useState<SavedLaptopItem[]>([]);
  const [savedResults, setSavedResults] = useState<SavedQuizResult[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'signup' | 'forgot' | 'reset'>('login');

  const savedLaptopSlugs = useMemo(
    () => new Set(savedLaptops.map(item => item.laptop_slug)),
    [savedLaptops]
  );

  const isLaptopSaved = useCallback((slug: string) => {
    return savedLaptopSlugs.has(slug);
  }, [savedLaptopSlugs]);

  const safeSetToken = (value: string) => {
    try {
      localStorage.setItem('laptopmatch_token', value);
    } catch {
      // Ignore storage errors (private browsing / quota)
    }
  };

  const safeRemoveToken = () => {
    try {
      localStorage.removeItem('laptopmatch_token');
    } catch {
      // Ignore storage errors
    }
  };

  // Load Saved Laptops and Results from API
  const refreshUserData = useCallback(async () => {
    if (!token) {
      setUser(null);
      setSavedLaptops([]);
      setSavedResults([]);
      setIsLoading(false);
      return;
    }

    try {
      // 1. Fetch current profile
      const meRes = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!meRes.ok) {
        // Token expired or invalid
        safeRemoveToken();
        setToken(null);
        setUser(null);
        setSavedLaptops([]);
        setSavedResults([]);
        setIsLoading(false);
        return;
      }

      const meData = await meRes.json();
      setUser(meData.user);

      // 2. Fetch saved laptops
      const lapsRes = await fetch('/api/user/saved-laptops', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (lapsRes.ok) {
        const lapsData = await lapsRes.json();
        setSavedLaptops(lapsData.data || []);
      }

      // 3. Fetch saved quiz results
      const resRes = await fetch('/api/user/saved-results', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resRes.ok) {
        const resData = await resRes.json();
        setSavedResults(resData.data || []);
      }
    } catch (err) {
      console.error('Error refreshing user data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refreshUserData();
  }, [refreshUserData]);

  const openAuthModal = (tab: 'login' | 'signup' | 'forgot' | 'reset' = 'login') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
  };

  // Sign In
  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Invalid credentials' };
      }

      safeSetToken(data.token);
      setToken(data.token);
      setUser(data.user);
      setAuthModalOpen(false);
      return { success: true };
    } catch {
      return { success: false, error: 'Network error connecting to authentication server.' };
    }
  };

  // Sign Up
  const signup = async (name: string, email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to create account.' };
      }

      safeSetToken(data.token);
      setToken(data.token);
      setUser(data.user);
      setAuthModalOpen(false);
      return { success: true };
    } catch {
      return { success: false, error: 'Network error connecting to authentication server.' };
    }
  };

  // Log Out
  const logout = async () => {
    try {
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch {
      // ignore
    } finally {
      safeRemoveToken();
      setToken(null);
      setUser(null);
      setSavedLaptops([]);
      setSavedResults([]);
    }
  };

  // Forgot Password
  const forgotPassword = async (email: string) => {
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      return {
        success: res.ok,
        message: data.message || 'Request submitted.',
        resetToken: data.resetToken
      };
    } catch {
      return { success: false, message: 'Network error.' };
    }
  };

  // Reset Password
  const resetPassword = async (resetTokenVal: string, newPassword: string) => {
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetTokenVal, newPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.error || 'Reset failed.' };
      }
      return { success: true, message: data.message };
    } catch {
      return { success: false, message: 'Network error.' };
    }
  };

  // Save Laptop
  const saveLaptop = async (slug: string, notes?: string) => {
    if (!token) {
      openAuthModal('login');
      return { success: false, error: 'Please log in to save laptops.' };
    }

    try {
      const res = await fetch('/api/user/saved-laptops', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ laptopSlug: slug, notes })
      });

      if (!res.ok) {
        const data = await res.json();
        return { success: false, error: data.error };
      }

      const data = await res.json();
      setSavedLaptops(prev => [data.data, ...prev]);
      return { success: true };
    } catch {
      return { success: false, error: 'Failed to save laptop.' };
    }
  };

  // Remove Saved Laptop
  const removeSavedLaptop = async (slug: string) => {
    if (!token) return { success: false, error: 'Authentication required' };

    try {
      const res = await fetch(`/api/user/saved-laptops/${slug}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setSavedLaptops(prev => prev.filter(item => item.laptop_slug !== slug));
        return { success: true };
      }
      return { success: false, error: 'Failed to remove' };
    } catch {
      return { success: false, error: 'Failed to remove' };
    }
  };

  // Save Quiz Result
  const saveQuizResult = async (
    title: string,
    answers: QuizAnswers,
    recommendations: SavedRecommendationSummary[]
  ) => {
    if (!token) {
      openAuthModal('login');
      return { success: false, error: 'Please log in to save quiz recommendations.' };
    }

    try {
      const res = await fetch('/api/user/saved-results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          answers,
          topRecommendations: recommendations
        })
      });

      if (!res.ok) {
        const data = await res.json();
        return { success: false, error: data.error };
      }

      const data = await res.json();
      setSavedResults(prev => [data.data, ...prev]);
      return { success: true };
    } catch {
      return { success: false, error: 'Failed to save quiz results.' };
    }
  };

  // Delete Quiz Result
  const deleteQuizResult = async (id: string) => {
    if (!token) return { success: false, error: 'Authentication required' };

    try {
      const res = await fetch(`/api/user/saved-results/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setSavedResults(prev => prev.filter(item => item.id !== id));
        return { success: true };
      }
      return { success: false, error: 'Failed to delete' };
    } catch {
      return { success: false, error: 'Failed to delete' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        savedLaptops,
        savedResults,
        savedLaptopSlugs,
        isLaptopSaved,
        saveLaptop,
        removeSavedLaptop,
        saveQuizResult,
        deleteQuizResult,
        login,
        signup,
        logout,
        forgotPassword,
        resetPassword,
        authModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        refreshUserData
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
