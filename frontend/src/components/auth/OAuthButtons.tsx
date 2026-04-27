import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
const APPLE_CLIENT_ID = import.meta.env.VITE_APPLE_CLIENT_ID as string | undefined;

const GOOGLE_GSI_SRC = 'https://accounts.google.com/gsi/client';
const APPLE_JS_SRC =
  'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js';

interface GoogleCredentialResponse {
  credential: string;
}

interface AppleSignInResponse {
  authorization: { id_token: string; code: string; state?: string };
  user?: { name?: { firstName?: string; lastName?: string }; email?: string };
}

interface AppleAuth {
  init: (opts: {
    clientId: string;
    scope: string;
    redirectURI: string;
    state?: string;
    usePopup?: boolean;
  }) => void;
  signIn: () => Promise<AppleSignInResponse>;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: {
            client_id: string;
            callback: (resp: GoogleCredentialResponse) => void;
          }) => void;
          renderButton: (
            el: HTMLElement,
            opts: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'small' | 'medium' | 'large';
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              shape?: 'rectangular' | 'pill' | 'circle' | 'square';
              width?: number;
            },
          ) => void;
        };
      };
    };
    AppleID?: { auth: AppleAuth };
  }
}

const loadedScripts = new Set<string>();

function loadScript(src: string): Promise<void> {
  if (loadedScripts.has(src)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      loadedScripts.add(src);
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      loadedScripts.add(src);
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

interface Props {
  navTo?: string;
}

export default function OAuthButtons({ navTo = '/home' }: Props) {
  const nav = useNavigate();
  const loginWithOAuth = useAuth((s) => s.loginWithOAuth);
  const [err, setErr] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    let cancelled = false;
    loadScript(GOOGLE_GSI_SRC)
      .then(() => {
        if (cancelled || !window.google || !googleBtnRef.current) return;
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (resp) => {
            try {
              await loginWithOAuth('google', resp.credential);
              nav(navTo);
            } catch (e) {
              setErr(e instanceof Error ? e.message : 'Google sign-in failed');
            }
          },
        });
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'filled_black',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: 280,
        });
      })
      .catch((e: Error) => setErr(e.message));
    return () => {
      cancelled = true;
    };
  }, [loginWithOAuth, nav, navTo]);

  useEffect(() => {
    if (!APPLE_CLIENT_ID) return;
    let cancelled = false;
    loadScript(APPLE_JS_SRC)
      .then(() => {
        if (cancelled || !window.AppleID) return;
        window.AppleID.auth.init({
          clientId: APPLE_CLIENT_ID,
          scope: 'name email',
          redirectURI: window.location.origin,
          usePopup: true,
        });
      })
      .catch((e: Error) => setErr(e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  async function onAppleClick() {
    if (!window.AppleID) {
      setErr('Apple sign-in is still loading');
      return;
    }
    try {
      const data = await window.AppleID.auth.signIn();
      const idToken = data?.authorization?.id_token;
      if (!idToken) {
        setErr('Apple returned no id_token');
        return;
      }
      const fn = data.user?.name?.firstName ?? '';
      const ln = data.user?.name?.lastName ?? '';
      const name = `${fn} ${ln}`.trim() || undefined;
      await loginWithOAuth('apple', idToken, name);
      nav(navTo);
    } catch (e) {
      const err = e as { error?: string; message?: string };
      if (err?.error === 'popup_closed_by_user') return;
      setErr(err?.message || 'Apple sign-in failed');
    }
  }

  if (!GOOGLE_CLIENT_ID && !APPLE_CLIENT_ID) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-slate-500">
        <span className="h-px flex-1 bg-white/10" />
        <span>or</span>
        <span className="h-px flex-1 bg-white/10" />
      </div>
      <div className="flex flex-col items-center gap-2">
        {GOOGLE_CLIENT_ID && <div ref={googleBtnRef} />}
        {APPLE_CLIENT_ID && (
          <button
            type="button"
            onClick={onAppleClick}
            className="flex h-[40px] w-[280px] items-center justify-center gap-2 rounded-md bg-black text-sm font-medium text-white transition hover:bg-black/85"
          >
            <AppleLogo />
            <span>Continue with Apple</span>
          </button>
        )}
      </div>
      {err && <div className="text-center text-sm text-bear">{err}</div>}
    </div>
  );
}

function AppleLogo() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M11.182.008C11.148-.03 9.923.023 8.857 1.18c-1.066 1.156-.902 2.482-.878 2.516.024.034 1.52.087 2.475-1.258.955-1.345.762-2.391.728-2.43Zm3.314 11.733c-.048-.096-2.325-1.234-2.113-3.422.212-2.189 1.675-2.789 1.698-2.854.023-.065-.597-.79-1.254-1.157a3.692 3.692 0 0 0-1.563-.434c-.108-.003-.483-.095-1.254.116-.508.139-1.653.589-1.968.607-.316.018-1.256-.522-2.267-.665-.647-.125-1.333.131-1.824.328-.49.196-1.422.754-2.074 2.237-.652 1.482-.311 3.83-.067 4.56.244.729.625 1.924 1.273 2.796.576.984 1.34 1.667 1.659 1.899.319.232 1.219.386 1.843.067.502-.308 1.408-.485 1.766-.472.357.013 1.061.154 1.782.539.571.197 1.111.115 1.652-.105.541-.221 1.324-1.059 2.238-2.758.347-.79.505-1.217.473-1.282Z" />
    </svg>
  );
}
