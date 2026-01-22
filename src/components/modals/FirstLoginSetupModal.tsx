import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Fade, Grow } from '@mui/material';
import Grid from '@mui/material/Grid';
import { CheckCircle, Person } from '@mui/icons-material';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import type { UserInterest } from '../../types/auth';
import { INTEREST_OPTIONS } from '../../utils/interests';
import api, { handleApiResponse } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';

export interface FirstLoginSetupModalProps {
  isOpen: boolean;
  onComplete: (data: { avatar?: string; interests: UserInterest[] }) => void;
}

interface FirstLoginSetupContentProps extends FirstLoginSetupModalProps {}

export const FirstLoginSetupContent: React.FC<FirstLoginSetupContentProps> = ({
  isOpen,
  onComplete
}) => {
  const [selectedAvatar, setSelectedAvatar] = useState<string>('');
  const [selectedInterests, setSelectedInterests] = useState<UserInterest[]>([]);
  const [loading, setLoading] = useState(false);
  const [avatarOptions, setAvatarOptions] = useState<{ id: string; src: string }[]>([]);
  const [avatarsLoading, setAvatarsLoading] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    let active = true;

    const loadAvatars = async () => {
      setAvatarsLoading(true);
      setAvatarError(null);
      try {
        const response = await api.get(API_ENDPOINTS.USER_AVATARS);
        const payload = handleApiResponse<Record<string, string>>(response);
        const options = payload
          ? Object.entries(payload).map(([id, src]) => ({ id, src }))
          : [];

        if (!active) return;

        setAvatarOptions(options);
        setSelectedAvatar((prev) => prev || options[0]?.src || '');
      } catch (error) {
        if (!active) return;
        console.error('Failed to load avatars', error);
        setAvatarError('Unable to load avatars. Please try again.');
      } finally {
        if (active) {
          setAvatarsLoading(false);
        }
      }
    };

    loadAvatars();

    return () => {
      active = false;
    };
  }, [isOpen]);

  const toggleInterest = (interest: UserInterest) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleComplete = async () => {
    if (selectedInterests.length === 0) {
      alert("Please select at least one interest!");
      return;
    }

    setLoading(true);
    try {
      await onComplete({
        avatar: selectedAvatar || undefined,
        interests: selectedInterests
      });
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = selectedInterests.length > 0 && selectedAvatar.length > 0;

  return (
      <Box
        sx={{
          p: 3,
          animation: 'fadeInUp 0.6s ease-out',
        }}
      >
        {/* Header Section */}
        <Fade in={isOpen} timeout={600}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Grow in={isOpen} timeout={800}>
              <Box
                sx={{
                  display: 'inline-block',
                  mb: 2,
                  animation: 'bounceSubtle 2s ease-in-out infinite',
                }}
              >
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)',
                  }}
                >
                  <Person sx={{ fontSize: 32, color: 'white' }} />
                </Box>
              </Box>
            </Grow>
            <Fade in={isOpen} timeout={800} style={{ transitionDelay: '200ms' }}>
              <Typography 
                variant="h5" 
                sx={{ 
                  fontWeight: 700, 
                  mb: 0.5,
                  color: 'text.primary',
                }}
              >
                Set Up Your Preferences
              </Typography>
            </Fade>
            <Fade in={isOpen} timeout={800} style={{ transitionDelay: '300ms' }}>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: 'text.secondary',
                  fontSize: '0.875rem',
                }}
              >
                Personalize your experience
              </Typography>
            </Fade>
          </Box>
        </Fade>

        {/* Stacked Layout */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          {/* Avatar Selection */}
          <Fade in={isOpen} timeout={800} style={{ transitionDelay: '400ms' }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography 
                variant="body2" 
                sx={{ 
                  fontWeight: 600, 
                  mb: 2,
                  color: 'text.primary',
                }}
              >
                Choose Avatar
              </Typography>
              {avatarsLoading ? (
                <Typography variant="caption" color="text.secondary">
                  Loading avatars...
                </Typography>
              ) : avatarOptions.length > 0 ? (
                <Grid container spacing={2} justifyContent="center" columns={12}>
                  {avatarOptions.map((avatar, index) => {
                    const isSelected = selectedAvatar === avatar.src;
                    return (
                      <Grid size={{ xs: 6, sm: 3 }} key={avatar.id} display="flex" justifyContent="center">
                        <Grow 
                          in={isOpen} 
                          timeout={600} 
                          style={{ transitionDelay: `${500 + index * 100}ms` }}
                        >
                          <Paper
                            component="button"
                            type="button"
                            onClick={() => setSelectedAvatar(avatar.src)}
                            elevation={isSelected ? 4 : 0}
                            sx={{
                              width: 116,
                              p: 2,
                              border: 2,
                              borderColor: isSelected ? 'primary.main' : 'grey.200',
                              bgcolor: isSelected ? 'primary.light' : 'white',
                              cursor: 'pointer',
                              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                              transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                              '&:hover': {
                                borderColor: 'primary.main',
                                bgcolor: isSelected ? 'primary.light' : 'grey.50',
                                transform: 'scale(1.02)',
                                boxShadow: isSelected 
                                  ? '0 4px 12px rgba(59, 130, 246, 0.3)' 
                                  : '0 2px 8px rgba(0, 0, 0, 0.1)',
                              },
                              '&:active': {
                                transform: 'scale(0.98)',
                              },
                            }}
                          >
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                              <Box
                                sx={{
                                  width: 64,
                                  height: 64,
                                  borderRadius: '50%',
                                  bgcolor: isSelected ? 'primary.main' : 'grey.100',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'all 0.3s ease',
                                  border: isSelected ? '3px solid' : '3px solid transparent',
                                  borderColor: isSelected ? 'primary.dark' : 'transparent',
                                  overflow: 'hidden',
                                }}
                              >
                                <Box
                                  component="img"
                                  src={avatar.src}
                                  alt={`Avatar ${index + 1}`}
                                  sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                              </Box>
                              {isSelected && (
                                <CheckCircle 
                                  sx={{ 
                                    fontSize: 20, 
                                    color: 'primary.main',
                                    animation: 'checkIn 0.3s ease-out',
                                  }} 
                                />
                              )}
                            </Box>
                          </Paper>
                        </Grow>
                      </Grid>
                    );
                  })}
                </Grid>
              ) : (
                <Typography 
                  variant="caption" 
                  color={avatarError ? 'error.main' : 'text.secondary'}
                  sx={{ display: 'block' }}
                >
                  {avatarError || 'No avatars available right now.'}
                </Typography>
              )}
            </Box>
          </Fade>

          {/* Interests Selection */}
          <Fade in={isOpen} timeout={800} style={{ transitionDelay: '500ms' }}>
            <Box sx={{ textAlign: 'center', width: '100%' }}>
              <Typography 
                variant="body2" 
                sx={{ 
                  fontWeight: 600, 
                  mb: 1,
                  color: 'text.primary',
                }}
              >
                Select Your Interests <Typography component="span" color="error">*</Typography>
              </Typography>
              <Typography 
                variant="caption" 
                sx={{ 
                  mb: 2, 
                  color: 'text.secondary',
                  display: 'block',
                }}
              >
                Choose topics to personalize your feed
              </Typography>
              
              <Grid container spacing={1.5} justifyContent="center">
                  {INTEREST_OPTIONS.map((interest, index) => {
                  const isSelected = selectedInterests.includes(interest);
                  return (
                    <Grid size={{ xs: 6, sm: 4 }} key={interest}>
                      <Grow 
                        in={isOpen} 
                        timeout={600} 
                        style={{ transitionDelay: `${600 + index * 50}ms` }}
                      >
                        <Paper
                          component="button"
                          type="button"
                          onClick={() => toggleInterest(interest)}
                          elevation={isSelected ? 2 : 0}
                          sx={{
                            width: '100%',
                            p: 1.25,
                            border: 2,
                            borderColor: isSelected ? 'primary.main' : 'grey.200',
                            bgcolor: isSelected ? 'primary.light' : 'white',
                            color: isSelected ? 'primary.main' : 'text.primary',
                            cursor: 'pointer',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            transform: isSelected ? 'scale(1.03)' : 'scale(1)',
                            '&:hover': {
                              borderColor: 'primary.main',
                              bgcolor: isSelected ? 'primary.light' : 'grey.50',
                              transform: 'scale(1.03)',
                              boxShadow: isSelected 
                                ? '0 4px 12px rgba(59, 130, 246, 0.3)' 
                                : '0 2px 8px rgba(0, 0, 0, 0.1)',
                            },
                            '&:active': {
                              transform: 'scale(0.98)',
                            },
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Typography 
                              variant="body2" 
                              sx={{ 
                                fontWeight: 600,
                                fontSize: '0.8125rem',
                              }}
                            >
                              {interest}
                            </Typography>
                            {isSelected && (
                              <CheckCircle 
                                sx={{ 
                                  fontSize: 18, 
                                  ml: 0.5,
                                  animation: 'checkIn 0.3s ease-out',
                                }} 
                              />
                            )}
                          </Box>
                        </Paper>
                      </Grow>
                    </Grid>
                  );
                })}
              </Grid>
              
              {selectedInterests.length > 0 && (
                <Fade in={selectedInterests.length > 0} timeout={300}>
                  <Box
                    sx={{
                      mt: 2,
                      p: 1.5,
                      bgcolor: 'primary.light',
                      border: '1px solid',
                      borderColor: 'primary.main',
                      borderRadius: 1.5,
                      display: 'inline-block',
                    }}
                  >
                    <Typography variant="caption" sx={{ color: 'primary.dark', fontSize: '0.75rem' }}>
                      <Typography component="span" sx={{ fontWeight: 600 }}>
                        {selectedInterests.length}
                      </Typography>
                      {' '}selected
                    </Typography>
                  </Box>
                </Fade>
              )}
            </Box>
          </Fade>
        </Box>

        {/* Action Button */}
        <Fade in={isOpen} timeout={800} style={{ transitionDelay: '700ms' }}>
          <Box 
            sx={{ 
              pt: 3, 
              mt: 3,
              borderTop: 1, 
              borderColor: 'divider',
            }}
          >
            <Button
              onClick={handleComplete}
              variant="primary"
              size="lg"
              loading={loading}
              disabled={!isFormValid || avatarsLoading}
              fullWidth
              sx={{
                position: 'relative',
                overflow: 'hidden',
                background: isFormValid 
                  ? 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)'
                  : undefined,
                '&:hover': {
                  background: isFormValid 
                    ? 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)'
                    : undefined,
                  transform: isFormValid ? 'translateY(-2px)' : undefined,
                  boxShadow: isFormValid 
                    ? '0 10px 25px rgba(59, 130, 246, 0.3)' 
                    : undefined,
                },
                transition: 'all 0.3s ease',
              }}
            >
              Continue
            </Button>
            {!isFormValid && (
              <Typography 
                variant="caption" 
                sx={{ 
                  mt: 1, 
                  display: 'block', 
                  textAlign: 'center',
                  color: 'error.main',
                  animation: 'shake 0.5s ease-in-out',
                }}
              >
                {!selectedAvatar && !selectedInterests.length 
                  ? 'Please select an avatar and at least one interest'
                  : !selectedAvatar 
                  ? 'Please select an avatar'
                  : 'Please select at least one interest to continue'}
              </Typography>
            )}
          </Box>
        </Fade>
      </Box>
  );
};

export const FirstLoginSetupModal: React.FC<FirstLoginSetupModalProps> = ({
  isOpen,
  onComplete
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {}}
      title=""
      maxWidth="md"
      variant="center"
      disableClose={true}
    >
      <FirstLoginSetupContent isOpen={isOpen} onComplete={onComplete} />
    </Modal>
  );
};
