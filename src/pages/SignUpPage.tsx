import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Dialog, DialogTitle, DialogContent, IconButton, Stack } from '@mui/material';
import { keyframes } from '@mui/system';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ROUTES, API_ENDPOINTS } from '../utils/constants';
import { encryptWithPublicKey } from '../utils/rsa';
import { api } from '../utils/api';
import { SynnoveLogo } from '../components/ui/SynnoveLogo';
import type { SignUpRequest } from '../types/auth';

const successPulse = keyframes`
  0% { transform: scale(0.9); }
  50% { transform: scale(1.05); }
  100% { transform: scale(0.9); }
`;

export const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [formData, setFormData] = useState<SignUpRequest>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<SignUpRequest>>({});
  const [submitError, setSubmitError] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleClose = useCallback(() => {
    setIsModalOpen(false);
    setIsSuccess(false);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
    });
    setFieldErrors({});
    setSubmitError(undefined);
    setIsSubmitting(false);
    navigate(ROUTES.LOGIN);
  }, [navigate]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name as keyof SignUpRequest]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (submitError) {
      setSubmitError(undefined);
    }
  };

  const validateForm = (data: SignUpRequest): boolean => {
    const errors: Partial<SignUpRequest> = {};

    if (!data.firstName.trim()) {
      errors.firstName = 'First name is required';
    }

    if (!data.lastName.trim()) {
      errors.lastName = 'Last name is required';
    }

    if (!data.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.email = 'Please enter a valid email';
    }

    if (!data.password.trim()) {
      errors.password = 'Password is required';
    } else if (data.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedData: SignUpRequest = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      password: formData.password,
    };

    if (!validateForm(trimmedData)) {
      return;
    }

    setSubmitError(undefined);
    setIsSubmitting(true);

    try {
      const encryptedPassword = await encryptWithPublicKey(trimmedData.password);
      await api.post(API_ENDPOINTS.SIGNUP, {
        firstName: trimmedData.firstName,
        lastName: trimmedData.lastName,
        email: trimmedData.email,
        password: encryptedPassword,
      });
      setIsSuccess(true);
    } catch (error: any) {
      setSubmitError(error?.message || 'Unable to sign up. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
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
              Create your account
            </Typography>
          </Box>
          <IconButton onClick={handleClose} aria-label="Close signup modal" size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          {!isSuccess && (
            <Stack component="form" spacing={3} onSubmit={handleSubmit}>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                Welcome to Synnove! Join our community to enjoy personalized, AI-curated tech news tailored to your interests.
              </Typography>
              <Stack spacing={2}>
                <Input
                  name="firstName"
                  placeholder="First name"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  error={fieldErrors.firstName}
                  autoComplete="given-name"
                  autoFocus
                />
                <Input
                  name="lastName"
                  placeholder="Last name"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  error={fieldErrors.lastName}
                  autoComplete="family-name"
                />
                <Input
                  name="email"
                  type="email"
                  placeholder="Work email"
                  value={formData.email}
                  onChange={handleInputChange}
                  error={fieldErrors.email}
                  autoComplete="email"
                />
                <Input
                  name="password"
                  type="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleInputChange}
                  error={fieldErrors.password}
                  autoComplete="new-password"
                />
              </Stack>
              {submitError && (
                <Typography variant="body2" color="error" sx={{ mt: -1 }}>
                  {submitError}
                </Typography>
              )}
              <Button type="submit" variant="primary" size="lg" fullWidth loading={isSubmitting}>
                Sign up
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
                Sign up successful
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Please check your mail to confirm your account. We have sent a link to {formData.email}.
              </Typography>
            </Stack>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

