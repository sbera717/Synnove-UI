import React from 'react';
import { Button as MuiButton, CircularProgress } from '@mui/material';
import type { ButtonProps as MuiButtonProps } from '@mui/material';

interface ButtonProps extends Omit<MuiButtonProps, 'variant' | 'size'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'glow' | 'glass';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  children,
  ...props
}) => {
  const muiVariant = variant === 'outline' ? 'outlined' : 'contained';
  const muiSize = size === 'sm' ? 'small' : size === 'lg' ? 'large' : 'medium';
  
  const color = variant === 'secondary' ? 'inherit' : 'primary';
  
  const sizeStyles = {
    sm: { py: 0.5, px: 2, fontSize: '0.875rem' },
    md: { py: 1, px: 3, fontSize: '0.9375rem' },
    lg: { py: 1.5, px: 4, fontSize: '1rem' },
  };

  const animationKeyframes = {
    '@keyframes pulseGradient': {
      '0%': { backgroundPosition: '0% 50%' },
      '50%': { backgroundPosition: '100% 50%' },
      '100%': { backgroundPosition: '0% 50%' },
    },
    '@keyframes shimmer': {
      '0%': { transform: 'translateX(-120%)' },
      '100%': { transform: 'translateX(120%)' },
    },
  };

  const variantStyles: Record<NonNullable<ButtonProps['variant']>, object> = {
    primary: {
      boxShadow: '0 2px 8px rgba(37, 99, 235, 0.2)',
      '&:hover': {
        boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
      },
    },
    secondary: {},
    outline: {
      boxShadow: 'none',
    },
    glass: {
      background: 'rgba(255,255,255,0.08)',
      backdropFilter: 'blur(14px)',
      border: '1px solid rgba(255,255,255,0.28)',
      color: 'primary.main',
      boxShadow: '0 12px 30px rgba(20, 30, 40, 0.12)',
      '&:hover': {
        borderColor: 'primary.light',
        boxShadow: '0 18px 36px rgba(91, 140, 255, 0.22)',
        background: 'rgba(255,255,255,0.14)',
      },
    },
    glow: {
      background: 'linear-gradient(120deg, #5b8cff, #7c3aed, #ff6bcb)',
      backgroundSize: '200% 200%',
      color: '#fff',
      boxShadow: '0 14px 34px rgba(91, 140, 255, 0.4)',
      border: '1px solid rgba(255, 255, 255, 0.28)',
      position: 'relative',
      overflow: 'hidden',
      animation: 'pulseGradient 8s ease infinite',
      '&:before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        width: '28%',
        height: '100%',
        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)',
        transform: 'translateX(-120%)',
        animation: 'shimmer 2.4s ease-in-out infinite',
      },
      '&:hover': {
        boxShadow: '0 20px 44px rgba(91, 140, 255, 0.45)',
        transform: 'translateY(-1px) scale(1.01)',
      },
      '&:active': {
        transform: 'translateY(0)',
      },
    },
  };
  
  return (
    <MuiButton
      variant={muiVariant}
      size={muiSize}
      color={color}
      disabled={disabled || loading}
      startIcon={loading ? <CircularProgress size={16} color="inherit" /> : props.startIcon}
      sx={{
        borderRadius: 2,
        fontWeight: 600,
        textTransform: 'none',
        transition: 'transform 0.24s ease, box-shadow 0.24s ease, background-position 0.45s ease',
        position: variant === 'glow' ? 'relative' : undefined,
        ...sizeStyles[size],
        ...(variantStyles[variant] || variantStyles.primary),
        ...animationKeyframes,
        ...props.sx,
      }}
      {...props}
    >
      {children}
    </MuiButton>
  );
};
