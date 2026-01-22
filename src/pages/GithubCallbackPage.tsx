import React, { useEffect } from 'react';
import { Box, CircularProgress, Container, Paper, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { API_ENDPOINTS, ROUTES, STORAGE_KEYS } from '../utils/constants';
import { clearGithubState, readGithubState } from '../utils/githubOAuth';
import { useAppDispatch } from '../store/hooks';
import { setAuthenticatedUser, setAuthError } from '../store/authSlice';
import type { User, UserInterest } from '../types/auth';

const decodeDataParam = (encoded: string): any | null => {
  try {
    // Support URL-safe base64
    let normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
    while (normalized.length % 4 !== 0) {
      normalized += '=';
    }
    const json = atob(normalized);
    return JSON.parse(json);
  } catch (err) {
    console.error('Failed to decode data param from GitHub redirect:', err);
    return null;
  }
};

const normalizeUser = (data: any): User => {
  const nameFromParts = [data?.firstName, data?.lastName].filter(Boolean).join(' ').trim();
  const interests: UserInterest[] = Array.isArray(data?.interests) ? data.interests : [];

  return {
    id: (data?.id ?? data?.userId ?? '').toString(),
    name: data?.name || nameFromParts || data?.login || data?.username || data?.email || 'GitHub User',
    email: data?.email || '',
    role: data?.role || 'user',
    avatar: data?.avatar || data?.avatarUrl || data?.picture,
    interests,
    isFirstLogin: data?.isFirstLogin ?? (data?.verified === false ? true : data?.verified),
    isPreferenceSaved: data?.isPreferenceSaved ?? data?.preferenceSaved ?? false,
  };
};

export const GithubCallbackPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const token = params.get('token');
    const dataParam = params.get('data');
    const error = params.get('error') || params.get('error_description');
    const state = params.get('state');
    const storedState = readGithubState();

    const handleAuthError = (message: string) => {
      clearGithubState();
      dispatch(setAuthError(message || 'Login failed please try again'));
      navigate(ROUTES.LOGIN, { replace: true });
    };

    if (error) {
      handleAuthError(error);
      return;
    }

    if (storedState && state && storedState !== state) {
      handleAuthError('GitHub login was cancelled or the session is invalid. Please try again.');
      return;
    }

    const handleAuthSuccess = async (authToken: string, userData?: any) => {
      try {
        localStorage.setItem(STORAGE_KEYS.TOKEN, authToken);

        let user: User | null = null;
        if (userData) {
          user = normalizeUser(userData);
        } else {
          const profileResponse = await api.get(API_ENDPOINTS.PROFILE);
          user = normalizeUser(profileResponse.data);
        }

        dispatch(setAuthenticatedUser({ token: authToken, user }));
        clearGithubState();
        navigate(ROUTES.NEWS, { replace: true });
      } catch (err: any) {
        console.error('Failed to complete GitHub login:', err);
        handleAuthError(err?.message || 'Could not fetch profile after GitHub login.');
      }
    };

    const handleDataPayload = (payload: any) => {
      const authToken = payload?.token || payload?.accessToken;
      if (!authToken) {
        handleAuthError('GitHub login failed: missing token in response.');
        return;
      }

      const hasInlineUser =
        payload?.email ||
        payload?.userId ||
        payload?.firstName ||
        payload?.lastName ||
        payload?.name ||
        payload?.role;

      const userPayload = payload?.user ?? (hasInlineUser ? payload : undefined);

      void handleAuthSuccess(authToken, userPayload);
    };

    const exchangeCodeForToken = async (authCode: string, authState: string | null) => {
      try {
        const response = await api.post(API_ENDPOINTS.GITHUB_OAUTH_CALLBACK, {
          code: authCode,
          state: authState,
          redirectUri: `${window.location.origin}${ROUTES.GITHUB_CALLBACK}`,
        });

        const data = response.data || {};
        const authToken = data.token || data.accessToken;

        if (!authToken) {
          throw new Error('GitHub login failed: missing token in response.');
        }

        await handleAuthSuccess(authToken, data.user);
      } catch (err: any) {
        console.error('GitHub code exchange failed:', err);
        handleAuthError(err?.message || 'GitHub login failed. Please try again.');
      }
    };

    if (dataParam) {
      const payload = decodeDataParam(dataParam);
      if (!payload) {
        handleAuthError('GitHub login failed: could not read response payload.');
        return;
      }
      handleDataPayload(payload);
      return;
    }

    if (token) {
      void handleAuthSuccess(token);
      return;
    }

    if (code) {
      void exchangeCodeForToken(code, state);
      return;
    }

    handleAuthError('Missing authorization details from GitHub.');
  }, [dispatch, navigate]);

  return (
    <Container maxWidth="sm" sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <Paper
        elevation={0}
        sx={{
          p: 4,
          width: '100%',
          border: '1px solid',
          borderColor: 'grey.200',
          borderRadius: 3,
          textAlign: 'center',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <CircularProgress />
          <Typography variant="h6" fontWeight={600}>
            Completing GitHub sign-in...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please wait while we finalize your login.
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

