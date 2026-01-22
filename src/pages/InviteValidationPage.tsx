import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Stack,
  Button,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { api } from '../utils/api';
import { API_ENDPOINTS, ROUTES } from '../utils/constants';

type Status = 'loading' | 'success' | 'error';

export const InviteValidationPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status>('loading');
  const [message, setMessage] = useState<string>('Validating your invite link...');

  useEffect(() => {
    const validate = async () => {
      if (!token) {
        setStatus('error');
        setMessage('Invalid invite link.');
        return;
      }

      try {
        const response = await api.post(`${API_ENDPOINTS.VALIDATE_INVITE}/${token}`);
        const data = response?.data;
        const isValid =
          data === true ||
          data?.verified === true ||
          data?.valid === true ||
          data?.success === true;

        if (isValid) {
          setStatus('success');
          setMessage('Verification successful! Your invite link is valid.');
        } else {
          setStatus('error');
          setMessage('Link is expired or invalid. Please try again.');
        }
      } catch (error: unknown) {
        setStatus('error');
        const messageText = error instanceof Error ? error.message : 'Link is expired or invalid. Please try again.';
        setMessage(messageText);
      }
    };

    validate();
  }, [token]);

  const handleNavigateLogin = () => navigate(ROUTES.LOGIN);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#f6f8fb',
        px: 2,
        py: 6,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          maxWidth: 520,
          width: '100%',
          p: { xs: 4, md: 5 },
          textAlign: 'center',
          borderRadius: 3,
          boxShadow: '0 20px 60px rgba(15,23,42,0.08)',
          background: 'linear-gradient(135deg, #ffffff 0%, #f7fbff 100%)',
        }}
      >
        <Stack spacing={3} alignItems="center">
          {status === 'loading' && (
            <>
              <CircularProgress color="primary" />
              <Typography variant="h5" fontWeight={700}>
                Checking your link...
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {message}
              </Typography>
            </>
          )}

          {status === 'success' && (
            <>
              <CheckCircleOutlineIcon color="success" sx={{ fontSize: 64 }} />
              <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
                Verification successful
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {message}
              </Typography>
              <Button
                variant="contained"
                color="primary"
                size="large"
                onClick={handleNavigateLogin}
                sx={{ px: 4, py: 1.25, mt: 1 }}
              >
                Continue to login
              </Button>
            </>
          )}

          {status === 'error' && (
            <>
              <ErrorOutlineIcon color="error" sx={{ fontSize: 64 }} />
              <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
                Link expired
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {message}
              </Typography>
              <Button
                variant="contained"
                color="primary"
                size="large"
                onClick={handleNavigateLogin}
                sx={{ px: 4, py: 1.25, mt: 1 }}
              >
                Back to login
              </Button>
            </>
          )}
        </Stack>
      </Paper>
    </Box>
  );
};

