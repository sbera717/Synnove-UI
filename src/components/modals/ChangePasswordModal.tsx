import React, { useState } from 'react';
import { Box, Typography, LinearProgress, DialogActions, Paper, Stack, Chip, Alert } from '@mui/material';
import { CheckCircle } from '@mui/icons-material';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import api, { handleApiResponse } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { encryptWithPublicKey } from '../../utils/rsa';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PasswordFormData {
  newPassword: string;
  confirmPassword: string;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose
}) => {
  const [formData, setFormData] = useState<PasswordFormData>({
    newPassword: '',
    confirmPassword: ''
  });
  
  const [errors, setErrors] = useState<Partial<PasswordFormData>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validateForm = (): boolean => {
    const newErrors: Partial<PasswordFormData> = {};
    
    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.newPassword)) {
      newErrors.newPassword = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    setSubmitError(null);
    try {
      const encryptedPassword = await encryptWithPublicKey(formData.newPassword);
      const res = await api.put(API_ENDPOINTS.CHANGE_PASSWORD, { password: encryptedPassword });
      const apiResult = handleApiResponse<boolean>(res);
      const isSuccess = typeof apiResult === 'boolean' ? apiResult : true;

      if (!isSuccess) {
        throw new Error('Unable to update password right now. Please try again.');
      }

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        setFormData({ newPassword: '', confirmPassword: '' });
        setErrors({});
      }, 2000);
    } catch (error) {
      console.error('Failed to change password:', error);
      const message = error instanceof Error ? error.message : 'Failed to change password. Please try again.';
      setSubmitError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof PasswordFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
      setFormData({ newPassword: '', confirmPassword: '' });
      setErrors({});
      setSuccess(false);
      setSubmitError(null);
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose}
      title="Change Password"
      maxWidth="md"
      variant="center"
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: 780, mx: 'auto', width: '100%', mt: 3 }}>
        {success ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Box
              sx={{
                width: 84,
                height: 84,
                bgcolor: 'rgba(34,197,94,0.14)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 2,
                border: '2px solid rgba(34,197,94,0.4)',
                boxShadow: '0 14px 36px rgba(34,197,94,0.25)',
              }}
            >
              <CheckCircle sx={{ fontSize: 40, color: 'success.main' }} />
            </Box>
            <Typography variant="h6" gutterBottom>
              Password Changed Successfully!
            </Typography>
            <Typography color="text.secondary">
              Your password has been updated securely.
            </Typography>
          </Box>
        ) : (
          <>
            <Paper
              elevation={0}
              sx={{
                p: 3.25,
                borderRadius: 3,
                background: 'linear-gradient(120deg, rgba(91,140,255,0.12), rgba(124,58,237,0.10))',
                border: '1px solid rgba(91,140,255,0.18)',
                boxShadow: '0 10px 28px rgba(20,30,40,0.08)',
                mb: 2.5,
                display: 'flex',
                flexDirection: 'column',
                gap: 1.75,
              }}
            >
              <Box>
                <Typography variant="subtitle1" fontWeight={700}>
                  Secure your account with a strong password
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                  Your new password is encrypted before it leaves your browser. Follow the checklist to keep things locked down.
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                <Chip label="6+ characters" size="small" color="primary" variant="outlined" />
                <Chip label="Upper & lower case" size="small" variant="outlined" />
                <Chip label="At least 1 number" size="small" variant="outlined" />
                <Chip label="Symbol (recommended)" size="small" variant="outlined" />
              </Stack>
            </Paper>

            {submitError && (
              <Alert severity="error" variant="outlined" sx={{ borderRadius: 2 }}>
                {submitError}
              </Alert>
            )}

            <Input
              label="New Password"
              type="password"
              value={formData.newPassword}
              onChange={handleInputChange('newPassword')}
              error={errors.newPassword}
              placeholder="Enter new password"
              disabled={loading}
              autoComplete="new-password"
            />

            <Input
              label="Confirm New Password"
              type="password"
              value={formData.confirmPassword}
              onChange={handleInputChange('confirmPassword')}
              error={errors.confirmPassword}
              placeholder="Confirm new password"
              disabled={loading}
              autoComplete="new-password"
            />

            {/* Password Strength Indicator */}
            {formData.newPassword && (
              <Box>
                <Typography variant="body2" fontWeight="medium" gutterBottom>
                  Password Strength:
                </Typography>
                <Box sx={{ display: 'flex', gap: 0.5, mb: 1 }}>
                  {[1, 2, 3, 4].map((level) => {
                    const strength = getPasswordStrength(formData.newPassword);
                    const getColor = () => {
                      if (level > strength) return 'grey.300';
                      if (strength === 1) return 'error.main';
                      if (strength === 2) return 'warning.main';
                      if (strength === 3) return 'info.main';
                      return 'success.main';
                    };
                    return (
                      <LinearProgress
                        key={level}
                        variant="determinate"
                        value={level <= strength ? 100 : 0}
                        sx={{
                          flex: 1,
                          height: 8,
                          borderRadius: 1,
                          bgcolor: 'grey.200',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: getColor(),
                          },
                        }}
                      />
                    );
                  })}
                </Box>
                <Typography variant="caption" color="text.secondary">
                  {(() => {
                    const strength = getPasswordStrength(formData.newPassword);
                    if (strength === 1) return 'Weak';
                    if (strength === 2) return 'Fair';
                    if (strength === 3) return 'Good';
                    return 'Strong';
                  })()}
                </Typography>
              </Box>
            )}

            <DialogActions sx={{ px: 0 }}>
              <Button
                onClick={handleClose}
                variant="outline"
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                variant="glow"
                loading={loading}
                disabled={!formData.newPassword || !formData.confirmPassword}
              >
                Change Password
              </Button>
            </DialogActions>
          </>
        )}
      </Box>
    </Modal>
  );
};

function getPasswordStrength(password: string): number {
  let strength = 0;
  
  if (password.length >= 6) strength++;
  if (password.length >= 8) strength++;
  if (/(?=.*[a-z])(?=.*[A-Z])/.test(password)) strength++;
  if (/(?=.*\d)/.test(password)) strength++;
  if (/(?=.*[!@#$%^&*])/.test(password)) strength++;
  
  return Math.min(strength, 4);
}
