import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Paper, Chip, Stack } from '@mui/material';
import { 
  Login as LoginIcon,
} from '@mui/icons-material';
import { useAppDispatch } from '../store/hooks';
import { logoutUser } from '../store/authSlice';
import { ROUTES } from '../utils/constants';
import { Button } from '../components/ui/Button';
import ReactLogo from '../logout/React-icon.svg';
import SpringLogo from '../logout/Spring_Boot.svg';
import MongoLogo from '../logout/Mongodb.svg';
import DeepseekLogo from '../logout/Deepseek-logo-icon.svg';
import DockerLogo from '../logout/docker-logo-svgrepo-com.svg';
import GcpLogo from '../logout/gcp-svgrepo-com.svg';

const architectureFlow = [
  {
    name: 'React',
    role: 'Experience Layer',
    color: '#61DAFB',
    copy: 'Fast, responsive UI with rich interactions.',
    image: ReactLogo,
  },
  {
    name: 'Spring Boot',
    role: 'Service Layer',
    color: '#6DB33F',
    copy: 'Secure APIs, orchestration, and business logic.',
    image: SpringLogo,
  },
  {
    name: 'MongoDB Atlas',
    role: 'Data Layer',
    color: '#47A248',
    copy: 'Globally available data with automatic scaling.',
    image: MongoLogo,
  },
  {
    name: 'DeepSeek R1',
    role: 'Intelligence Layer',
    color: '#FF6B6B',
    copy: 'LLM-powered insights that enrich every session.',
    image: DeepseekLogo,
  },
];

export const LogoutPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    dispatch(logoutUser());
  }, [dispatch]);

  const handleLogin = () => {
    navigate(ROUTES.LOGIN);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#f6f7fb',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: { xs: 4, md: 6 },
        px: { xs: 2, sm: 3 },
        position: 'relative',
        overflow: 'hidden',
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(16px)',
        transition: 'opacity 0.6s ease, transform 0.6s ease',
      }}
    >
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: '18px',
            background: 'linear-gradient(135deg, #ffffff 0%, #f4f7ff 100%)',
            border: '1px solid #e5e7ef',
            boxShadow: '0 18px 45px rgba(15, 23, 42, 0.08)',
          }}
        >
          <Stack spacing={3}>
            <Stack spacing={1}>
              <Typography
                variant="h4"
                sx={{
                  color: '#0f172a',
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                }}
              >
                Thank you.
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: '#475569' }}
              >
                Our stack, at a glance.
              </Typography>
            </Stack>

            <Box
              sx={{
                p: { xs: 2.5, md: 3 },
                borderRadius: '14px',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                boxShadow: '0 12px 30px rgba(15,23,42,0.08)',
              }}
            >
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2}
                alignItems={{ xs: 'stretch', md: 'center' }}
                justifyContent="space-between"
                sx={{ mb: 2 }}
              >
                <Typography
                  variant="h6"
                  sx={{ color: '#0f172a', fontWeight: 800 }}
                >
                  Platform Architecture
                </Typography>
              </Stack>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                    md: 'repeat(4, minmax(0, 1fr))',
                  },
                  gap: 2,
                  perspective: '1200px',
                }}
              >
                {architectureFlow.map((layer, index) => (
                  <Paper
                    key={layer.name}
                    elevation={0}
                    sx={{
                      minHeight: 190,
                      p: 2.25,
                      borderRadius: '12px',
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1,
                      height: '100%',
                      opacity: mounted ? 1 : 0,
                      transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                      animation: mounted
                        ? `cardFade 0.6s ease-out ${0.07 * index}s forwards, cardFloat3D 8s ease-in-out ${0.04 * index}s infinite`
                        : 'none',
                      transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.35s ease',
                      transformStyle: 'preserve-3d',
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        inset: 0,
                        borderRadius: '12px',
                        background: `radial-gradient(120% 120% at 20% 20%, ${layer.color}10 0%, transparent 40%)`,
                        opacity: 0,
                        transition: 'opacity 0.35s ease',
                        pointerEvents: 'none',
                        transform: 'translateZ(-1px)',
                      },
                      '&:hover': {
                        transform: 'translateY(-6px) translateZ(12px) rotateX(-2deg) rotateY(2deg)',
                        boxShadow: '0 20px 42px rgba(15,23,42,0.16)',
                        '&::after': { opacity: 1 },
                      },
                      '@keyframes cardFade': {
                        from: { opacity: 0, transform: 'translateY(12px)' },
                        to: { opacity: 1, transform: 'translateY(0)' },
                      },
                      '@keyframes cardFloat3D': {
                        '0%': { transform: 'translateY(0) translateZ(0) rotateX(0deg) rotateY(0deg)' },
                        '50%': { transform: 'translateY(-4px) translateZ(6px) rotateX(-1deg) rotateY(1deg)' },
                        '100%': { transform: 'translateY(0) translateZ(0) rotateX(0deg) rotateY(0deg)' },
                      },
                    }}
                  >
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <Box
                        component="img"
                        src={layer.image}
                        alt={`${layer.name} logo`}
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '10px',
                          p: 0.5,
                          bgcolor: `${layer.color}15`,
                          border: `1px solid ${layer.color}30`,
                        }}
                      />
                      <Typography
                        variant="subtitle1"
                        sx={{ color: '#0f172a', fontWeight: 800 }}
                      >
                        {layer.name}
                      </Typography>
                    </Stack>

                    <Chip
                      size="small"
                      label={layer.role}
                      sx={{
                        alignSelf: 'flex-start',
                        height: 22,
                        bgcolor: `${layer.color}18`,
                        color: layer.color,
                        fontWeight: 700,
                        px: 1,
                      }}
                    />

                    <Typography
                      variant="body2"
                      sx={{ color: '#475569', lineHeight: 1.6, mt: 0.5, flexGrow: 1 }}
                    >
                      {layer.copy}
                    </Typography>
                  </Paper>
                ))}
              </Box>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    md: 'repeat(2, minmax(0, 1fr))',
                  },
                  gap: 2,
                  mt: 2.5,
                  perspective: '1200px',
                }}
              >
                {[ 
                  {
                    title: 'Dockerized Services',
                    copy: 'Reproducible images, isolated workloads, CI-friendly delivery.',
                    logo: DockerLogo,
                    logoSize: 42,
                    bg: '#f0f9ff',
                    border: '#e2e8f0',
                    iconBg: '#e0f2fe',
                    iconBorder: '#bae6fd',
                  },
                  {
                    title: 'Google Cloud · GCP',
                    copy: 'Managed reliability, secure networking, and global reach.',
                    logo: GcpLogo,
                    logoSize: 44,
                    bg: '#eef2ff',
                    border: '#e2e8f0',
                    iconBg: '#e0e7ff',
                    iconBorder: '#c7d2fe',
                  },
                ].map((item, idx) => (
                  <Paper
                    key={item.title}
                    elevation={0}
                    sx={{
                      p: 2.25,
                      borderRadius: '12px',
                      border: `1px solid ${item.border}`,
                      background: item.bg,
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      opacity: mounted ? 1 : 0,
                      transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                      animation: mounted
                        ? `cardFade 0.6s ease-out ${0.12 + 0.05 * idx}s forwards, cardFloat3D 8s ease-in-out ${0.12 + 0.05 * idx}s infinite`
                        : 'none',
                      transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.35s ease',
                      transformStyle: 'preserve-3d',
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        inset: 0,
                        borderRadius: '12px',
                        background: 'radial-gradient(120% 120% at 15% 20%, rgba(99, 102, 241, 0.06) 0%, transparent 45%)',
                        opacity: 0,
                        transition: 'opacity 0.35s ease',
                        pointerEvents: 'none',
                        transform: 'translateZ(-1px)',
                      },
                      '&:hover': {
                        transform: 'translateY(-5px) translateZ(10px) rotateX(-1deg) rotateY(1deg)',
                        boxShadow: '0 18px 36px rgba(15,23,42,0.14)',
                        '&::after': { opacity: 1 },
                      },
                    }}
                  >
                    <Box
                      component="img"
                      src={item.logo}
                      alt={`${item.title} logo`}
                      sx={{
                        width: item.logoSize,
                        height: item.logoSize,
                        p: 0.5,
                        borderRadius: '10px',
                        bgcolor: item.iconBg,
                        border: `1px solid ${item.iconBorder}`,
                      }}
                    />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="subtitle1" sx={{ color: '#0f172a', fontWeight: 800 }}>
                        {item.title}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#475569', lineHeight: 1.6 }}>
                        {item.copy}
                      </Typography>
                    </Box>
                  </Paper>
                ))}
              </Box>

            </Box>

            <Box display="flex" justifyContent="flex-end">
              <Button
                variant="primary"
                size="lg"
                onClick={handleLogin}
                startIcon={<LoginIcon />}
                sx={{
                  minWidth: 200,
                  py: 1.25,
                  fontSize: '1rem',
                  fontWeight: 700,
                  boxShadow: '0 12px 28px rgba(59,130,246,0.25)',
                }}
              >
                Back to Login
              </Button>
            </Box>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};
