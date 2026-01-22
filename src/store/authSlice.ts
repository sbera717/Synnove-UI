import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { api } from '../utils/api';
import { STORAGE_KEYS, API_ENDPOINTS } from '../utils/constants';
import type { AuthState, LoginCredentials, LoginResponse, UpdateProfileData, UserInterest } from '../types/auth';

// Initial state
const getInitialState = (): AuthState => {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  const userStr = localStorage.getItem(STORAGE_KEYS.USER);

  return {
    isAuthenticated: !!token,
    token,
    user: userStr ? JSON.parse(userStr) : null,
    loading: false,
    error: null,
  };
};

const initialState: AuthState = getInitialState();

// Async thunks
export const loginUser = createAsyncThunk<
  LoginResponse,
  LoginCredentials,
  { rejectValue: string }
>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await api.post(
        API_ENDPOINTS.LOGIN,
        credentials
      );

      // Transform the backend response to match our expected format
      const backendData = response.data;
      // Check preferenceSaved from response (API uses lowercase 'preferenceSaved')
      const isPreferenceSaved = backendData.preferenceSaved === true;
      // Default to true if verified is undefined or false
      const isFirstLogin = backendData.verified === undefined || backendData.verified === false;

      const loginResponse: LoginResponse = {
        token: backendData.token,
        user: {
          id: backendData.userId,
          name: `${backendData.firstName} ${backendData.lastName}`,
          email: backendData.email,
          role: backendData.role,
          avatar: '👨‍💻', // Default avatar
          interests: [] as UserInterest[],
          isFirstLogin: isFirstLogin,
          isPreferenceSaved: isPreferenceSaved
        }
      };

      return loginResponse;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Login failed');
    }
  }
);


export const savePreferences = createAsyncThunk<
  void,
  UserInterest[],
  { rejectValue: string }
>(
  'auth/savePreferences',
  async (interests, { rejectWithValue }) => {
    try {
      // API expects a list of interests
      await api.post(API_ENDPOINTS.PERSONALIZATION_PREFS, interests);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to save preferences');
    }
  }
);

export const completeFirstLoginSetup = createAsyncThunk<
  void,
  UpdateProfileData,
  { rejectValue: string }
>(
  'auth/completeFirstLoginSetup',
  async (profileData, { rejectWithValue }) => {
    try {
      // Save preferences to the API
      if (profileData.interests && profileData.interests.length > 0) {
        await api.post(API_ENDPOINTS.PERSONALIZATION_PREFS, profileData.interests);
      }

      // Optionally save other profile data if there's an endpoint for it
      // await api.post('/auth/complete-setup', profileData);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to complete setup');
    }
  }
);

// Auth slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearAuth: (state) => {
      state.isAuthenticated = false;
      state.token = null;
      state.user = null;
      state.loading = false;
      state.error = null;
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
    },
    logoutUser: (state) => {
      state.isAuthenticated = false;
      state.token = null;
      state.user = null;
      state.loading = false;
      state.error = null;
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
    },
    updateUserProfile: (state, action: PayloadAction<Partial<UpdateProfileData & { isFirstLogin?: boolean; isPreferenceSaved?: boolean }>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user));
      }
    },
    setAuthenticatedUser: (state, action: PayloadAction<{ token: string; user: any }>) => {
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.loading = false;
      state.error = null;
      localStorage.setItem(STORAGE_KEYS.TOKEN, action.payload.token);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(action.payload.user));
    },
    setAuthError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<LoginResponse>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.error = null;

        // Persist to localStorage
        localStorage.setItem(STORAGE_KEYS.TOKEN, action.payload.token);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(action.payload.user));
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
        state.error = action.payload || 'Login failed';
      })
      // Complete first login setup
      .addCase(completeFirstLoginSetup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(completeFirstLoginSetup.fulfilled, (state) => {
        state.loading = false;
        if (state.user) {
          state.user.isPreferenceSaved = true;
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user));
        }
      })
      .addCase(completeFirstLoginSetup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to complete setup';
      });
  },
});

export const { clearError, clearAuth, logoutUser, updateUserProfile, setAuthenticatedUser, setAuthError } = authSlice.actions;
export default authSlice.reducer;
