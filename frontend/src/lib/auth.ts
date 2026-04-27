import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from './api';

export type KnowledgeLevel = 'newbie' | 'beginner' | 'mid' | 'advanced';
export type RiskProfile = 'conservative' | 'balanced' | 'aggressive';
export type Tier = 'basic' | 'plus' | 'premium' | 'max';
export type OAuthProvider = 'google' | 'apple';

export interface User {
  id: string;
  email: string;
  displayName: string;
  knowledgeLevel?: KnowledgeLevel;
  riskProfile?: RiskProfile;
  tier: Tier;
  mentorId?: string;
  balance: number;       // artificial USD
  avatarUrl?: string;
}

interface ApiUser {
  id: string;
  email: string;
  display_name: string;
  knowledge_level?: KnowledgeLevel;
  risk_profile?: RiskProfile;
  tier: Tier;
  mentor_id?: string;
  balance: number;
  avatar_url?: string;
}

interface TokenResponse {
  access_token: string;
  token_type: string;
  user: ApiUser;
}

function fromApiUser(u: ApiUser): User {
  return {
    id: u.id,
    email: u.email,
    displayName: u.display_name,
    knowledgeLevel: u.knowledge_level,
    riskProfile: u.risk_profile,
    tier: u.tier,
    mentorId: u.mentor_id,
    balance: u.balance,
    avatarUrl: u.avatar_url,
  };
}

interface AuthState {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, displayName: string) => Promise<void>;
  loginWithOAuth: (provider: OAuthProvider, idToken: string, name?: string) => Promise<void>;
  logout: () => void;
  updateUser: (patch: Partial<User>) => void;
}

/**
 * Auth store. Today this is a local stub so the UI can be exercised end-to-end
 * without the backend running. When the API is wired up, replace the bodies of
 * `login` / `signup` with real calls — the store shape stays the same.
 */
export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      login: async (email) => {
        const user: User = {
          id: 'u_' + Math.random().toString(36).slice(2, 10),
          email,
          displayName: email.split('@')[0],
          tier: 'basic',
          balance: 100,
        };
        set({ user, token: 'dev-token' });
      },
      signup: async (email, _password, displayName) => {
        const user: User = {
          id: 'u_' + Math.random().toString(36).slice(2, 10),
          email,
          displayName,
          tier: 'basic',
          balance: 100,
        };
        set({ user, token: 'dev-token' });
      },
      loginWithOAuth: async (provider, idToken, name) => {
        const resp = await api.post<TokenResponse>(`/auth/oauth/${provider}`, {
          id_token: idToken,
          name,
        });
        localStorage.setItem('tradeio.token', resp.access_token);
        set({ user: fromApiUser(resp.user), token: resp.access_token });
      },
      logout: () => {
        localStorage.removeItem('tradeio.token');
        set({ user: null, token: null });
      },
      updateUser: (patch) => {
        const u = get().user;
        if (u) set({ user: { ...u, ...patch } });
      },
    }),
    { name: 'tradeio.auth' },
  ),
);
