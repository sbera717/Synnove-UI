import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Container, Paper, Typography, Box, Alert, Divider, Link as MuiLink, Grid } from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';
import Lottie from 'lottie-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginUser, clearError } from '../store/authSlice';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ROUTES } from '../utils/constants';
import { buildGithubAuthorizeUrl, createGithubState } from '../utils/githubOAuth';
import type { LoginCredentials } from '../types/auth';
import loginAnimation from '../animations/login.json';
import { encryptWithPublicKey } from '../utils/rsa';
import { SynnoveLogo } from '../components/ui/SynnoveLogo';

export const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, loading, error, user } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();

  const [credentials, setCredentials] = useState<LoginCredentials>({
    email: '',
    password: '',
  });

  const [validationErrors, setValidationErrors] = useState<Partial<LoginCredentials>>({});
  // Clear error when component unmounts or credentials change
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  // Redirect authenticated users to news
  if (isAuthenticated && user) {
    return <Navigate to={ROUTES.NEWS} replace />;
  }

  const validateForm = (): boolean => {
    const errors: Partial<LoginCredentials> = {};

    if (!credentials.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!credentials.password.trim()) {
      errors.password = 'Password is required';
    } else if (credentials.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value,
    }));

    // Clear validation error for this field
    if (validationErrors[name as keyof LoginCredentials]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const encryptedPassword = await encryptWithPublicKey(credentials.password);
      await dispatch(loginUser({
        email: credentials.email.trim(),
        password: encryptedPassword,
      }));
    } catch (error: unknown) {
      console.error('Failed to encrypt password before login:', error);
      setValidationErrors((prev) => ({
        ...prev,
        password: 'Unable to encrypt password. Please try again.',
      }));
    }
  };

  const handleGithubLogin = () => {
    const state = createGithubState();
    const authorizeUrl = buildGithubAuthorizeUrl(state);
    window.location.assign(authorizeUrl);
  };

  return (
    <>
      <Container
        maxWidth={false}
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: { xs: 'flex-start', md: 'center' },
          justifyContent: 'center',
          py: { xs: 6, md: 4 },
          px: { xs: 2, md: 6 },
          width: '100%',
        }}
      >
        <Grid container spacing={4} sx={{ alignItems: 'center', width: '100%', maxWidth: '1400px', mx: 'auto' }}>
          {/* Left Side - Animation */}
          <Grid
            size={{ xs: 0, md: 7 }}
            sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'center', alignItems: 'center' }}
          >
            <Box sx={{ width: '100%', maxWidth: 800 }}>
              <Lottie
                animationData={loginAnimation}
                loop={true}
                style={{ width: '100%', height: 'auto' }}
              />
            </Box>
          </Grid>

          {/* Right Side - Login Form */}
          <Grid size={{ xs: 12, md: 5 }} sx={{ display: 'flex', justifyContent: { md: 'flex-start' } }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, md: 4 },
                width: '100%',
                maxWidth: 520,
                border: '1px solid',
                borderColor: 'grey.200',
                borderRadius: 3,
              }}
            >
              {/* Logo */}
              <Box sx={{ textAlign: 'center', mb: { xs: 3, md: 5 } }}>
                <SynnoveLogo size="xl" withTagline align="center" />
                <Typography
                  variant="h4"
                  fontWeight={800}
                  sx={{
                    fontSize: { xs: '1.75rem', md: '2.05rem' },
                    letterSpacing: '-0.03em',
                    mt: { xs: 1.5, md: 2.1 },
                    background: 'linear-gradient(120deg, #0f172a 0%, #1f2a44 45%, #2d6cff 100%)',
                    WebkitBackgroundClip: 'text',
                    color: 'transparent',
                    textShadow: '0 10px 28px rgba(17,24,39,0.2)',
                  }}
                >
                  Sign in
                </Typography>
              </Box>

              {/* Error Message */}
              {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {error}
                </Alert>
              )}

              {/* Login Form */}
              <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2.5, md: 3.5 } }}>
                <Input
                  name="email"
                  type="email"
                  placeholder="Email address"
                  value={credentials.email}
                  onChange={handleInputChange}
                  error={validationErrors.email}
                  disabled={loading}
                  autoComplete="email"
                />

                <Input
                  name="password"
                  type="password"
                  placeholder="Password"
                  value={credentials.password}
                  onChange={handleInputChange}
                  error={validationErrors.password}
                  disabled={loading}
                  autoComplete="current-password"
                />

                <Box sx={{ textAlign: 'right', mb: 1 }}>
                  <MuiLink
                    component="button"
                    type="button"
                    onClick={() => navigate(ROUTES.FORGOT_PASSWORD)}
                    sx={{
                      textDecoration: 'none',
                      color: 'primary.main',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      '&:hover': {
                        textDecoration: 'underline',
                      },
                    }}
                  >
                    Forgot password?
                  </MuiLink>
                </Box>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={loading}
                  fullWidth
                  sx={{
                    py: 1.5,
                    fontSize: '1rem',
                    fontWeight: 600,
                    mt: 1,
                  }}
                >
                  Sign in
                </Button>
              </Box>

              {/* Divider */}
              <Divider sx={{ my: { xs: 3, md: 4 } }}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    px: 2,
                    fontSize: '0.875rem',
                    fontWeight: 500,
                  }}
                >
                  or
                </Typography>
              </Divider>

              {/* GitHub Login */}
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleGithubLogin}
                disabled={loading}
                fullWidth
                startIcon={<GitHubIcon />}
                sx={{
                  py: 1.5,
                  fontSize: '1rem',
                  fontWeight: 600,
                  borderColor: 'grey.300',
                  color: 'text.primary',
                  '&:hover': {
                    borderColor: 'grey.400',
                    bgcolor: 'grey.50',
                  },
                }}
              >
                Sign in with GitHub
              </Button>

              {/* Sign Up Link */}
              <Box sx={{ mt: { xs: 3, md: 4 }, textAlign: 'center' }}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  component="span"
                  sx={{ fontSize: '0.875rem' }}
                >
                  Don't have an account?{' '}
                </Typography>
                <MuiLink
                  component="button"
                  type="button"
                  onClick={() => navigate(ROUTES.SIGNUP)}
                  sx={{
                    textDecoration: 'none',
                    color: 'primary.main',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    '&:hover': {
                      textDecoration: 'underline',
                    },
                  }}
                >
                  Sign up
                </MuiLink>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </>
  );
};
