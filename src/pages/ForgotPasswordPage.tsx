import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Dialog, DialogTitle, DialogContent, IconButton, Stack } from '@mui/material';
import { keyframes } from '@mui/system';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LockResetOutlinedIcon from '@mui/icons-material/LockResetOutlined';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ROUTES } from '../utils/constants';
import { SynnoveLogo } from '../components/ui/SynnoveLogo';

const successPulse = keyframes`
  0% { transform: scale(0.9); }
  50% { transform: scale(1.05); }
  100% { transform: scale(0.9); }
`;

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [isSuccess, setIsSuccess] = useState(false);

  const handleClose = useCallback(() => {
    setIsModalOpen(false);
    setIsSuccess(false);
    setEmail('');
    setError(undefined);
    navigate(ROUTES.LOGIN);
  }, [navigate]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email');
      return;
    }

    setError(undefined);
    setIsSuccess(true);
  };

  useEffect(() => {
    if (!isSuccess) return undefined;
    const timer = setTimeout(() => {
      handleClose();
    }, 1600);
    return () => clearTimeout(timer);
  }, [isSuccess, handleClose]);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f6f8fb' }}>
      <Dialog
        open={isModalOpen}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: { xs: 2, md: 3 },
            boxShadow: '0 20px 70px rgba(15, 23, 42, 0.16)',
          },
        }}
        BackdropProps={{
          sx: {
            backgroundColor: 'rgba(15, 23, 42, 0.7)',
          },
        }}
      >
        <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ mb: 1 }}>
            <SynnoveLogo size="lg" />
            <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700, mt: 0.5 }}>
              Reset your password
            </Typography>
          </Box>
          <IconButton onClick={handleClose} aria-label="Close forgot password modal" size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          {!isSuccess && (
            <Stack component="form" spacing={3} onSubmit={handleSubmit}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: 2.5,
                    backgroundImage: 'linear-gradient(135deg, #2D6CFF, #7EA6FF)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    boxShadow: '0 12px 30px rgba(45, 108, 255, 0.35)',
                  }}
                >
                  <LockResetOutlinedIcon sx={{ fontSize: 32 }} />
                </Box>
                <Box>
                  <Typography variant="body1" fontWeight={700}>
                    Reset your password
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Enter your email to receive a reset link.
                  </Typography>
                </Box>
              </Box>

              <Input
                name="email"
                type="email"
                placeholder="Please enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                error={error}
                autoComplete="email"
                autoFocus
              />
              <Button type="submit" variant="primary" size="lg" fullWidth>
                Send reset link
              </Button>
              <Button
                type="button"
                variant="outline"
                size="md"
                fullWidth
                onClick={() => navigate(ROUTES.LOGIN)}
                sx={{ mt: -1 }}
              >
                Back to login
              </Button>
            </Stack>
          )}

          {isSuccess && (
            <Stack spacing={2.5} alignItems="center" textAlign="center" sx={{ py: 1 }}>
              <CheckCircleOutlineIcon color="success" sx={{ fontSize: 56, animation: `${successPulse} 1.8s ease-in-out infinite` }} />
              <Typography variant="h5" fontWeight={700}>
                Reset link sent
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Please check your mail to reset your password. We sent it to {email}.
              </Typography>
            </Stack>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};


