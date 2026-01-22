import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { store } from './store';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ProfilePage } from './pages/ProfilePage';
import { NewsPage } from './pages/NewsPage';
import { LogoutPage } from './pages/LogoutPage';
import { NewsSearchPage } from './pages/NewsSearchPage';
import { InviteValidationPage } from './pages/InviteValidationPage';
import { GithubCallbackPage } from './pages/GithubCallbackPage';
import { ServerErrorPage } from './pages/ServerErrorPage';
import { ROUTES } from './utils/constants';
import { TokenProvider } from './context/TokenProvider';

// Design Tokens
const designTokens = {
  colors: {
    primary: '#2D6CFF', // Brand blue
    primaryLight: '#F1F6FF',
    primaryDark: '#1e40af',
    neutral: {
      dark: '#0F1724',
      muted: '#334155',
      low: '#9CA3AF',
      border: '#E5E7EB',
      bg: '#F9FAFB',
    },
    success: '#16A34A',
    white: '#FFFFFF',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
    '2xl': '32px',
    '3xl': '40px',
    '4xl': '48px',
  },
  typography: {
    h1: { fontSize: '36px', lineHeight: 1.2, fontWeight: 700 },
    h2: { fontSize: '28px', lineHeight: 1.2, fontWeight: 700 },
    h3: { fontSize: '20px', lineHeight: 1.2, fontWeight: 600 },
    body: { fontSize: '16px', lineHeight: 1.6, fontWeight: 400 },
    small: { fontSize: '14px', lineHeight: 1.5, fontWeight: 400 },
    caption: { fontSize: '13px', lineHeight: 1.4, fontWeight: 400 },
  },
  shadows: {
    card: '0 6px 20px rgba(20, 30, 40, 0.06)',
    cardHover: '0 8px 24px rgba(20, 30, 40, 0.08)',
  },
  borderRadius: {
    hero: '16px',
    card: '12px',
    chip: '10px',
    button: '8px',
  },
  breakpoints: {
    mobile: 375,
    tablet: 768,
    desktop: 1440,
  },
};

const theme = createTheme({
  palette: {
    primary: {
      main: designTokens.colors.primary,
      light: designTokens.colors.primaryLight,
      dark: designTokens.colors.primaryDark,
      contrastText: designTokens.colors.white,
    },
    background: {
      default: designTokens.colors.white,
      paper: designTokens.colors.white,
    },
    text: {
      primary: designTokens.colors.neutral.dark,
      secondary: designTokens.colors.neutral.muted,
    },
    grey: {
      50: designTokens.colors.neutral.bg,
      100: '#F3F4F6',
      200: designTokens.colors.neutral.border,
      300: '#D1D5DB',
      400: designTokens.colors.neutral.low,
      500: '#6B7280',
      600: designTokens.colors.neutral.muted,
      700: '#374151',
      800: designTokens.colors.neutral.dark,
      900: '#111827',
    },
    success: {
      main: designTokens.colors.success,
    },
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
    h1: {
      ...designTokens.typography.h1,
      letterSpacing: '-0.02em',
    },
    h2: {
      ...designTokens.typography.h2,
      letterSpacing: '-0.01em',
    },
    h3: {
      ...designTokens.typography.h3,
    },
    h4: {
      fontSize: '24px',
      lineHeight: 1.2,
      fontWeight: 700,
    },
    h5: {
      fontSize: '20px',
      lineHeight: 1.2,
      fontWeight: 600,
    },
    h6: {
      fontSize: '18px',
      lineHeight: 1.3,
      fontWeight: 600,
    },
    body1: {
      ...designTokens.typography.body,
    },
    body2: {
      ...designTokens.typography.small,
    },
    caption: {
      ...designTokens.typography.caption,
      color: designTokens.colors.neutral.muted,
    },
  },
  shape: {
    borderRadius: parseInt(designTokens.borderRadius.card),
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: designTokens.borderRadius.button,
          fontWeight: 500,
          padding: `${designTokens.spacing.sm} ${designTokens.spacing.lg}`,
          minHeight: '40px', // Accessibility: 40px tap target
          '&:focus-visible': {
            outline: `2px solid ${designTokens.colors.primary}`,
            outlineOffset: '2px',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: designTokens.borderRadius.card,
          border: `1px solid ${designTokens.colors.neutral.border}`,
          boxShadow: designTokens.shadows.card,
          '&:hover': {
            boxShadow: designTokens.shadows.cardHover,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: designTokens.borderRadius.chip,
          fontWeight: 500,
          fontSize: '13px',
          height: '28px',
          padding: `6px ${designTokens.spacing.md}`,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: designTokens.borderRadius.card,
          border: `1px solid ${designTokens.colors.neutral.border}`,
          boxShadow: designTokens.shadows.card,
        },
      },
    },
  },
});

export default function App() {
  return (
    <Provider store={store}>
      <TokenProvider>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Router>
            <div className="App">
              <Routes>
                {/* Public Routes */}
                <Route path={ROUTES.LOGIN} element={<LoginPage />} />
                <Route path={ROUTES.SIGNUP} element={<SignUpPage />} />
                <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
                <Route path={ROUTES.LOGOUT} element={<LogoutPage />} />
                <Route path={ROUTES.INVITE_VALIDATE} element={<InviteValidationPage />} />
                <Route path={ROUTES.GITHUB_CALLBACK} element={<GithubCallbackPage />} />
                <Route path={ROUTES.SERVER_ERROR} element={<ServerErrorPage />} />
                
                {/* Protected Routes */}
                <Route 
                  path={ROUTES.PROFILE} 
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path={ROUTES.NEWS} 
                  element={
                    <ProtectedRoute>
                      <NewsPage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path={ROUTES.NEWS_SEARCH} 
                  element={
                    <ProtectedRoute>
                      <NewsSearchPage />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Default redirect */}
                <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.NEWS} replace />} />
                
                {/* Catch all - redirect to home */}
                <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
              </Routes>
            </div>
          </Router>
        </ThemeProvider>
      </TokenProvider>
    </Provider>
  );
}
