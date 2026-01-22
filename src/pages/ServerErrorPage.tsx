import React, { useEffect } from 'react';
import { Box, Button, Stack, Typography, useTheme } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../utils/constants';

export const ServerErrorPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const storedStatus = sessionStorage.getItem('lastServerErrorCode');
  const storedMessage = sessionStorage.getItem('lastServerErrorMessage');
  const statusCode = storedStatus || '503';
  const subtitle =
    storedMessage ||
    'Our servers are having a moment. Please try again in a bit while we fix things.';

  useEffect(() => {
    return () => {
      sessionStorage.removeItem('lastServerErrorCode');
      sessionStorage.removeItem('lastServerErrorMessage');
    };
  }, []);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: theme.palette.grey[50],
        px: { xs: 2.5, md: 4 },
        py: { xs: 4, md: 6 },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: 720,
          bgcolor: 'background.paper',
          borderRadius: 4,
          border: `1px solid ${theme.palette.grey[200]}`,
          boxShadow: '0 24px 60px rgba(15, 23, 36, 0.08)',
          overflow: 'hidden',
          p: { xs: 4, md: 6 },
          textAlign: 'center',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: `radial-gradient(320px circle at 15% 20%, ${theme.palette.primary.light}22, transparent),
                         radial-gradient(360px circle at 85% 30%, ${theme.palette.primary.main}15, transparent),
                         radial-gradient(280px circle at 50% 75%, ${theme.palette.success.main}12, transparent)`,
          }}
        />

        <Stack spacing={2.5} sx={{ position: 'relative' }}>
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '64px', md: '96px' },
              fontWeight: 800,
              letterSpacing: '-0.04em',
              color: theme.palette.primary.main,
              textShadow: `0 12px 35px ${theme.palette.primary.main}33`,
            }}
          >
            {statusCode}
          </Typography>

          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Access temporarily unavailable
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 540, mx: 'auto' }}>
            {subtitle}
          </Typography>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            justifyContent="center"
            alignItems="center"
            sx={{ pt: 1 }}
          >
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate(statusCode === '401' || statusCode === '403' ? ROUTES.LOGIN : ROUTES.NEWS)}
              sx={{
                minWidth: 180,
                fontWeight: 700,
                boxShadow: '0 12px 30px rgba(45, 108, 255, 0.35)',
              }}
            >
              {statusCode === '401' || statusCode === '403' ? 'Return to Login' : 'Return to Home'}
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => window.location.reload()}
              sx={{ minWidth: 160 }}
            >
              Try Again
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
};

