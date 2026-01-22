import React from 'react';
import { Stack, Typography } from '@mui/material';

type SynnoveLogoProps = {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  withTagline?: boolean;
  align?: 'left' | 'center';
};

const SIZE_MAP = {
  sm: { text: 22, gap: 0.5 },
  md: { text: 26, gap: 0.6 },
  lg: { text: 32, gap: 0.75 },
  xl: { text: 38, gap: 0.9 },
};

export const SynnoveLogo: React.FC<SynnoveLogoProps> = ({
  size = 'md',
  withTagline = false,
  align = 'left',
}) => {
  const { text, gap } = SIZE_MAP[size];

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={gap}
      justifyContent={align === 'center' ? 'center' : 'flex-start'}
      sx={{ position: 'relative' }}
    >
      <Stack spacing={0.4} alignItems={align === 'center' ? 'center' : 'flex-start'}>
        <Typography
          component="span"
          sx={{
            fontSize: `${text}px`,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            background:
              'linear-gradient(118deg, #050815 0%, #0B1224 16%, #1e3a8a 32%, #2D6CFF 54%, #6FA8FF 70%, #0F1724 100%)',
            WebkitBackgroundClip: 'text',
            color: 'transparent',
            textShadow:
              '0 7px 18px rgba(45,108,255,0.14), 0 2px 8px rgba(11,18,36,0.18)',
            animation: 'pulseGlow 4s ease-in-out infinite',
            position: 'relative',
            '&:after': {
              content: '""',
              position: 'absolute',
              inset: '58% auto auto -10%',
              width: '42%',
              height: '10%',
              background: 'linear-gradient(90deg, rgba(255,255,255,0.6), rgba(255,255,255,0))',
              filter: 'blur(6px)',
              transform: 'skewX(-10deg)',
              animation: 'shine 3s ease-in-out infinite',
            },
            '@keyframes shine': {
              '0%': { opacity: 0.2, transform: 'translateX(-60%) skewX(-10deg)' },
              '50%': { opacity: 1, transform: 'translateX(80%) skewX(-10deg)' },
              '100%': { opacity: 0.2, transform: 'translateX(120%) skewX(-10deg)' },
            },
            '@keyframes pulseGlow': {
              '0%': { textShadow: '0 7px 18px rgba(45,108,255,0.14), 0 2px 8px rgba(11,18,36,0.18)' },
              '50%': { textShadow: '0 10px 26px rgba(45,108,255,0.28), 0 4px 14px rgba(11,18,36,0.24)' },
              '100%': { textShadow: '0 7px 18px rgba(45,108,255,0.14), 0 2px 8px rgba(11,18,36,0.18)' },
            },
          }}
        >
          Synnove
        </Typography>

        {withTagline && (
          <Typography
            component="span"
            sx={{
              fontSize: size === 'lg' ? '0.95rem' : '0.85rem',
              fontWeight: 600,
              color: 'rgba(15,23,42,0.7)',
              letterSpacing: '-0.01em',
            }}
          >
            Next-gen AI news intelligence
          </Typography>
        )}
      </Stack>
    </Stack>
  );
};
