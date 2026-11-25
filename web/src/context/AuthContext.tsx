import React, { createContext, useContext, useEffect, useState } from 'react';
import { backendApi } from '../api/client';
import {
  DEMO_USER,
  INITIAL_DEMO_NOTES,
  INITIAL_DEMO_RECORDINGS,
  INITIAL_DEMO_TRANSCRIPTS,
} from '../data/demoData';
import { Note, Recording, TranscriptSegment, User } from '../types';

interface AuthContextValue {
  user: User | null;
  isDemo: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, fullName?: string) => Promise<void>;
  enterDemoMode: () => void;
  logout: () => Promise<void>;
  // Local Demo Workspace state (so Demo Mode is 100% interactive)
  demoRecordings: Recording[];
  setDemoRecordings: React.Dispatch<React.SetStateAction<Recording[]>>;
  demoTranscripts: Record<string, TranscriptSegment[]>;
  setDemoTranscripts: React.Dispatch<React.SetStateAction<Record<string, TranscriptSegment[]>>>;
  demoNotes: Record<string, Note>;
  setDemoNotes: React.Dispatch<React.SetStateAction<Record<string, Note>>>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isDemo, setIsDemo] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [demoRecordings, setDemoRecordings] = useState<Recording[]>(INITIAL_DEMO_RECORDINGS);
  const [demoTranscripts, setDemoTranscripts] =
    useState<Record<string, TranscriptSegment[]>>(INITIAL_DEMO_TRANSCRIPTS);
  const [demoNotes, setDemoNotes] = useState<Record<string, Note>>(INITIAL_DEMO_NOTES);

  useEffect(() => {
    const restore = async () => {
      const demoFlag = localStorage.getItem('signnotes_demo_mode');
      if (demoFlag === 'true') {
        setUser(DEMO_USER);
        setIsDemo(true);
        setIsLoading(false);
        return;
      }

      const token = localStorage.getItem('signnotes_access_token');
      if (token) {
        try {
          const profile = await backendApi.me();
          setUser(profile);
        } catch {
          localStorage.removeItem('signnotes_access_token');
          localStorage.removeItem('signnotes_refresh_token');
        }
      }
      setIsLoading(false);
    };
    restore();
  }, []);

  const login = async (email: string, password: string) => {
    const data = await backendApi.login(email, password);
    localStorage.removeItem('signnotes_demo_mode');
    localStorage.setItem('signnotes_access_token', data.tokens.access_token);
    localStorage.setItem('signnotes_refresh_token', data.tokens.refresh_token);
    setIsDemo(false);
    setUser(data.user);
  };

  const signup = async (email: string, password: string, fullName?: string) => {
    const data = await backendApi.signup(email, password, fullName);
    localStorage.removeItem('signnotes_demo_mode');
    localStorage.setItem('signnotes_access_token', data.tokens.access_token);
    localStorage.setItem('signnotes_refresh_token', data.tokens.refresh_token);
    setIsDemo(false);
    setUser(data.user);
  };

  const enterDemoMode = () => {
    localStorage.setItem('signnotes_demo_mode', 'true');
    setIsDemo(true);
    setUser(DEMO_USER);
  };

  const logout = async () => {
    if (!isDemo) {
      const refresh = localStorage.getItem('signnotes_refresh_token');
      if (refresh) {
        try {
          await backendApi.logout(refresh);
        } catch {
          // Ignore network error on logout
        }
      }
    }
    localStorage.removeItem('signnotes_demo_mode');
    localStorage.removeItem('signnotes_access_token');
    localStorage.removeItem('signnotes_refresh_token');
    setIsDemo(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isDemo,
        isLoading,
        login,
        signup,
        enterDemoMode,
        logout,
        demoRecordings,
        setDemoRecordings,
        demoTranscripts,
        setDemoTranscripts,
        demoNotes,
        setDemoNotes,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
