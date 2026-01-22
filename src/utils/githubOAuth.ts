import { API_ENDPOINTS, GITHUB_OAUTH, GITHUB_REDIRECT_URI, OAUTH_STORAGE_KEYS, ROUTES } from './constants';

const randomState = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15);
};

export const createGithubState = (): string => {
  const state = randomState();
  try {
    sessionStorage.setItem(OAUTH_STORAGE_KEYS.GITHUB_STATE, state);
  } catch {
    // ignore storage failures (private mode)
  }
  return state;
};

export const readGithubState = (): string | null => {
  try {
    return sessionStorage.getItem(OAUTH_STORAGE_KEYS.GITHUB_STATE);
  } catch {
    return null;
  }
};

export const clearGithubState = (): void => {
  try {
    sessionStorage.removeItem(OAUTH_STORAGE_KEYS.GITHUB_STATE);
  } catch {
    // ignore
  }
};

/**
 * Build the GitHub authorize URL. By default, GitHub will redirect to the backend callback.
 * You can override the redirect URI via VITE_GITHUB_REDIRECT_URI.
 */
export const buildGithubAuthorizeUrl = (state: string, redirectUri?: string): string => {
  const targetRedirect = redirectUri || GITHUB_REDIRECT_URI;
  const params = new URLSearchParams({
    client_id: GITHUB_OAUTH.CLIENT_ID,
    redirect_uri: targetRedirect,
    scope: GITHUB_OAUTH.SCOPES.join(' '),
    state,
    allow_signup: 'true',
  });

  return `${GITHUB_OAUTH.AUTHORIZE_URL}?${params.toString()}`;
};

/**
 * Helper to compute the frontend callback URL (where the backend should redirect after exchanging the code).
 */
export const getFrontendGithubCallbackUrl = (): string => {
  if (typeof window === 'undefined') {
    return ROUTES.GITHUB_CALLBACK;
  }
  return `${window.location.origin}${ROUTES.GITHUB_CALLBACK}`;
};

/**
 * Helper to compute the backend callback URL, useful if you need to build the URL manually.
 */
export const getBackendGithubCallbackUrl = (): string => {
  return GITHUB_REDIRECT_URI || `${API_ENDPOINTS.GITHUB_OAUTH_CALLBACK}`;
};

