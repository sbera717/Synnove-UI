import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Button, Chip, Grid, Stack, Typography } from '@mui/material';
import { AutoAwesome, Insights, RocketLaunch } from '@mui/icons-material';
import { Modal } from '../ui/Modal';
import { FirstLoginSetupContent } from './FirstLoginSetupModal';
import type { UserInterest } from '../../types/auth';

const STORAGE_KEY = 'devNewsOnboardingSeen';

type WelcomeCarouselModalProps = {
  open?: boolean;
  onClose?: () => void;
  onGetStarted?: () => void;
  onComplete?: (data: { avatar?: string; interests: UserInterest[] }) => void;
};

type Feature = {
  title: string;
  description: string;
  icon: React.ReactNode;
  highlight?: boolean;
};

export const WelcomeCarouselModal: React.FC<WelcomeCarouselModalProps> = ({
  open,
  onClose,
  onGetStarted,
  onComplete,
}) => {
  const features: Feature[] = useMemo(
    () => [
      {
        title: '⚡ Stay Updated',
        description: 'Daily AI summaries tuned for your stack — read in seconds.',
        icon: <Insights fontSize="medium" />,
        highlight: true,
      },
      {
        title: '🎯 Personalize Your Feed',
        description: 'Pick languages, frameworks, and topics you care about.',
        icon: <AutoAwesome fontSize="medium" />,
      },
      {
        title: '🚀 Move Faster',
        description: 'Jump from concise briefs to full articles when needed.',
        icon: <RocketLaunch fontSize="medium" />,
      },
    ],
    []
  );

  const isControlled = typeof open === 'boolean';
  const [internalOpen, setInternalOpen] = useState(false);
  const [stepVisibility, setStepVisibility] = useState<{ welcome: 'visible' | 'hidden'; preferences: 'visible' | 'hidden' }>({
    welcome: 'visible',
    preferences: 'hidden',
  });

  const isOpen = isControlled ? Boolean(open) : internalOpen;

  const markSeen = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // ignore storage failures
    }
    if (onClose) onClose();
    if (!isControlled) {
      setInternalOpen(false);
    }
  }, [isControlled, onClose]);

  const animateStepSwitch = useCallback(
    (next: 'welcome' | 'preferences') => {
      setStepVisibility((prev) => ({
        ...prev,
        [next]: 'visible',
      }));

      const raf = typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame
        : (cb: FrameRequestCallback) => setTimeout(() => cb(0), 16);

      raf(() => {
        setStepVisibility((prev) => ({
          ...prev,
          [next]: 'visible',
          ...(next === 'preferences'
            ? { welcome: 'hidden' }
            : { preferences: 'hidden' }),
        }));
      });
    },
    []
  );

  const handleGetStarted = useCallback(() => {
    animateStepSwitch('preferences');
    if (onGetStarted) {
      onGetStarted();
    }
  }, [animateStepSwitch, onGetStarted]);

  const handleComplete = useCallback((data: { avatar?: string; interests: UserInterest[] }) => {
    if (onComplete) {
      onComplete(data);
    }
    markSeen();
  }, [markSeen, onComplete]);

  useEffect(() => {
    if (isControlled) return;
    if (typeof window === 'undefined') return;
    const seen = localStorage.getItem(STORAGE_KEY);
    if (seen === 'true') return;
    setInternalOpen(true);
  }, [isControlled]);

  useEffect(() => {
    if (!isOpen) return;
    setStepVisibility({ welcome: 'visible', preferences: 'hidden' });
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={markSeen}
      title=""
      maxWidth="md"
      variant="center"
      disableScroll
    >
      <Box
        sx={{
          p: 3,
          position: 'relative',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: '1fr',
          gridTemplateRows: '1fr',
          alignItems: 'start',
          '& .step-base': {
            gridArea: '1 / 1',
            transition: 'opacity 320ms ease, transform 320ms ease, visibility 320ms ease',
          },
          '@keyframes shimmer': {
            '0%': { backgroundPosition: '0% 50%' },
            '50%': { backgroundPosition: '100% 50%' },
            '100%': { backgroundPosition: '0% 50%' },
          },
          '@keyframes float': {
            '0%, 100%': { transform: 'translateY(0)' },
            '50%': { transform: 'translateY(-6px)' },
          },
          '@keyframes fadeUp': {
            '0%': { opacity: 0, transform: 'translateY(12px)' },
            '100%': { opacity: 1, transform: 'translateY(0)' },
          },
          '& .step-visible': {
            opacity: 1,
            transform: 'translateY(0)',
            visibility: 'visible',
            pointerEvents: 'auto',
          },
          '& .step-hidden': {
            opacity: 0,
            transform: 'translateY(12px)',
            visibility: 'hidden',
            pointerEvents: 'none',
          },
        }}
      >
        <Box
          className={`step-base ${stepVisibility.welcome === 'visible' ? 'step-visible' : 'step-hidden'}`}
        >
          <Stack spacing={1} alignItems="flex-start">
            <Chip
              label="WELCOME"
              size="small"
              sx={{
                fontWeight: 700,
                letterSpacing: 0.3,
                textTransform: 'uppercase',
                bgcolor: 'rgba(37, 99, 235, 0.12)',
                color: '#0b1a3a',
                border: '1px solid rgba(37, 99, 235, 0.24)',
                borderRadius: 999,
              }}
            />
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                letterSpacing: '-0.02em',
                fontSize: { xs: 26, sm: 28 },
                lineHeight: 1.15,
                background: 'linear-gradient(120deg, #0b1a3a, #1d4ed8, #0b1a3a)',
                backgroundSize: '200% 200%',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                animation: 'shimmer 9s ease-in-out infinite, float 8s ease-in-out infinite',
                textShadow: '0 10px 34px rgba(37, 99, 235, 0.25)',
              }}
            >
              Your AI-Powered Dev Brief — Fast. Relevant. Yours.
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: '#334155',
                lineHeight: 1.7,
                fontSize: 16,
                maxWidth: 720,
                animation: 'fadeUp 520ms ease forwards',
                animationDelay: '160ms',
                opacity: 0,
              }}
            >
              AI-curated updates, distilled for developers, so you never miss what actually matters.
            </Typography>
          </Stack>

          <Grid container spacing={1.5} sx={{ mt: 3, mb: 3 }}>
            {features.map((feature, idx) => (
              <Grid size={{ xs: 12, sm: feature.highlight ? 12 : 6 }} key={feature.title}>
                <Box
                  sx={{
                    borderRadius: 2,
                    p: { xs: 2, sm: 2.5 },
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.25,
                    bgcolor: feature.highlight ? '#e0ecff' : '#f8fafc',
                    border: '1px solid',
                    borderColor: feature.highlight ? '#bfdbfe' : '#e2e8f0',
                    boxShadow: feature.highlight ? '0 10px 30px rgba(37, 99, 235, 0.18)' : 'none',
                    animation: 'fadeUp 520ms ease forwards',
                    animationDelay: `${220 + idx * 60}ms`,
                    opacity: 0,
                    transition: 'transform 200ms ease, box-shadow 240ms ease, background 240ms ease, border-color 240ms ease',
                    '&:hover': feature.highlight
                      ? {
                          transform: 'translateY(-2px)',
                          boxShadow: '0 12px 32px rgba(37, 99, 235, 0.22)',
                        }
                      : {
                          transform: 'translateY(-3px)',
                          bgcolor: '#eef2ff',
                          borderColor: '#cbd5e1',
                          boxShadow: '0 12px 28px rgba(15, 23, 42, 0.12)',
                        },
                  }}
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: feature.highlight ? '#2563eb' : '#e2e8f0',
                      color: feature.highlight ? '#f8fafc' : '#0f172a',
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Typography sx={{ fontWeight: 700 }}>{feature.title}</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.55 }}>
                    {feature.description}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>

          <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2}>
            <Button
              variant="text"
              onClick={markSeen}
              sx={{ textTransform: 'none', color: '#475569', px: 0 }}
            >
              Maybe later
            </Button>
            <Button
              variant="contained"
              onClick={handleGetStarted}
              sx={{
                textTransform: 'none',
                px: 3,
                fontWeight: 700,
                background: 'linear-gradient(120deg, #2563eb, #1d4ed8)',
                boxShadow: '0 12px 26px rgba(37,99,235,0.32)',
                '&:hover': { background: 'linear-gradient(120deg, #1d4ed8, #1e40af)' },
              }}
            >
              Get started
            </Button>
          </Stack>
        </Box>

        <Box
          className={`step-base ${stepVisibility.preferences === 'visible' ? 'step-visible' : 'step-hidden'}`}
        >
          <FirstLoginSetupContent isOpen={isOpen} onComplete={handleComplete} />
        </Box>
      </Box>
    </Modal>
  );
};

