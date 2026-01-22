// API Configuration
// Use provided env override or default to local backend
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


// GitHub OAuth configuration (direct OAuth flow)
export const GITHUB_OAUTH = {
  CLIENT_ID: import.meta.env.VITE_GITHUB_CLIENT_ID,
  AUTHORIZE_URL: 'https://github.com/login/oauth/authorize',
  SCOPES: ['read:user', 'user:email'],
} as const;

// Storage keys for OAuth in browser
export const OAUTH_STORAGE_KEYS = {
  GITHUB_STATE: 'github_oauth_state',
} as const;


// Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'auth_user',
} as const;

// Routes
export const ROUTES = {
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  PROFILE: '/profile',
  INVITE_VALIDATE: '/invite/:token',
  NEWS: '/news',
  NEWS_SEARCH: '/news/search',
  GITHUB_CALLBACK: '/oauth/github/callback',
  HOME: '/',
  LOGOUT: '/logout',
  SERVER_ERROR: '/error',
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  SIGNUP: '/auth/signup',
  // Backend endpoint that GitHub redirects to (code exchange happens here)
  GITHUB_OAUTH_CALLBACK: '/auth/github-login',
  VALIDATE_INVITE: '/auth/validate',
  PROFILE: '/auth/profile',
  USER_AVATARS: '/user/get-all-avatar',
  USER_DETAILS: '/user/get-user-details',
  CHANGE_PASSWORD: '/user/update-password',
  UPDATE_USER_PROFILE: '/user/update-user-profile',
  NEWS: '/news',
  PERSONALIZATION_PREFS: '/personalization/prefs',
  PERSONALIZATION_RECOMMENDATIONS: '/personalization/recommendations',
  PERSONALIZATION_ACTIVITY: '/personalization/activity',
  TRENDING: '/trends/trending',
  USER_STATS: '/user/get-stats',
  USER_TAGS: '/user/get-tags',
  USER_PREFERENCES: '/user/user-preference-response',
  TOP_NEWS_AND_PERCENTAGE: '/news/get-top-news-and-percentage',
  SAVE_NEWS: '/news/save-news',
  SAVE_LIKE_NEWS: '/news/save-like-news',
  REMOVE_NEWS: '/news/remove-news',
  REMOVE_LIKE_NEWS: '/news/remove-like-news',
  USER_SAVED_NEWS: '/news/get-user-save-news',
  SEMANTIC_SEARCH: '/news/semantic-search',
} as const;

// Default GitHub redirect URI (where GitHub will send the code)
const envGithubRedirectUri = import.meta.env?.VITE_GITHUB_REDIRECT_URI;
export const GITHUB_REDIRECT_URI =
  envGithubRedirectUri || `${API_BASE_URL}${API_ENDPOINTS.GITHUB_OAUTH_CALLBACK}`;
