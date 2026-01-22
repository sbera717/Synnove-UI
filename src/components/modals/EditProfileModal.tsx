import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography, Grid, Paper, DialogActions, Stack, Fade, Grow, Alert } from '@mui/material';
import { CheckCircle } from '@mui/icons-material';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { updateUserProfile } from '../../store/authSlice';
import type { UserInterest } from '../../types/auth';
import api, { handleApiResponse } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { INTEREST_OPTIONS, normalizeInterests } from '../../utils/interests';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose
}) => {
  const dispatch = useAppDispatch();
  const { user, loading } = useAppSelector((state) => state.auth);

  const initialAvatar = useMemo(() => {
    return user?.avatar || '';
  }, [user?.avatar]);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    avatar: initialAvatar,
    interests: user?.interests || []
  });
  
  const [errors, setErrors] = useState<{ name?: string; interests?: string }>({});
  const [preferencesLoading, setPreferencesLoading] = useState(false);
  const [avatarOptions, setAvatarOptions] = useState<{ id: string; src: string }[]>([]);
  const [avatarsLoading, setAvatarsLoading] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Reset form values whenever the modal is opened so we pick up the latest user data
  useEffect(() => {
    if (!isOpen) return;
    setFormData({
      name: user?.name || '',
      avatar: initialAvatar,
      interests: user?.interests || []
    });
    setErrors({});
  }, [isOpen, user?.name, user?.interests, initialAvatar]);

  // Load saved preferences from the backend so existing selections show up in the modal and live preview
  useEffect(() => {
    if (!isOpen) return;
    
    let active = true;
    const fetchPreferences = async () => {
      setPreferencesLoading(true);
      try {
        const response = await api.get(API_ENDPOINTS.USER_PREFERENCES);
        const payload = handleApiResponse<any>(response);
        const fetchedInterests = normalizeInterests(payload, INTEREST_OPTIONS);

        if (!active) return;

        if (fetchedInterests.length > 0) {
          setFormData(prev => ({ ...prev, interests: fetchedInterests }));
          dispatch(updateUserProfile({ interests: fetchedInterests }));
        }
      } catch (error) {
        if (active) {
          console.error('Failed to load preferences:', error);
        }
      } finally {
        if (active) {
          setPreferencesLoading(false);
        }
      }
    };

    fetchPreferences();

    return () => {
      active = false;
    };
  }, [isOpen, dispatch]);

  useEffect(() => {
    if (!isOpen) return;

    let active = true;

    const fetchAvatars = async () => {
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
        setFormData((prev) => ({
          ...prev,
          avatar: prev.avatar || options[0]?.src || '',
        }));
      } catch (error) {
        if (!active) return;
        console.error('Failed to load avatars:', error);
        setAvatarError('Unable to load avatars. Please try again.');
      } finally {
        if (active) {
          setAvatarsLoading(false);
        }
      }
    };

    fetchAvatars();

    return () => {
      active = false;
    };
  }, [isOpen]);

  const validateForm = (): boolean => {
    const newErrors: { name?: string; interests?: string } = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }
    
    if (formData.interests.length === 0) {
      newErrors.interests = 'Please select at least one interest';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    
    setSaving(true);
    setSubmitError(null);
    try {
      const trimmedName = formData.name.trim().replace(/\s+/g, ' ');
      const { firstName, lastName } = splitFullName(trimmedName);

      const payload = {
        firstName,
        lastName,
        preferences: formData.interests,
        avatarUrl: formData.avatar,
      };

      const response = await api.put(API_ENDPOINTS.UPDATE_USER_PROFILE, payload);
      const data = handleApiResponse<{
        firstName?: string;
        lastName?: string;
        preferences?: UserInterest[];
        avatarUrl?: string;
      }>(response);

      const nextFirst = data?.firstName ?? firstName;
      const nextLast = data?.lastName ?? lastName;
      const nextName = `${nextFirst} ${nextLast}`.trim();

      dispatch(updateUserProfile({
        name: nextName || trimmedName,
        avatar: data?.avatarUrl ?? formData.avatar,
        interests: data?.preferences ?? formData.interests,
      }));

      onClose();
    } catch (error) {
      console.error('Failed to update profile:', error);
      const message = error instanceof Error ? error.message : 'Failed to update profile. Please try again.';
      setSubmitError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, name: e.target.value }));
    if (errors.name) {
      setErrors(prev => ({ ...prev, name: undefined }));
    }
  };

  const toggleInterest = (interest: UserInterest) => {
    setFormData(prev => {
      const alreadySelected = prev.interests.includes(interest);
      const interests = alreadySelected
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest];
      return { ...prev, interests };
    });
    if (errors.interests) {
      setErrors(prev => ({ ...prev, interests: undefined }));
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose}
      title="Edit Profile"
      maxWidth="lg"
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 3 }}>
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: 2,
            background: 'linear-gradient(120deg, rgba(91,140,255,0.12), rgba(124,58,237,0.10))',
            border: '1px solid rgba(91,140,255,0.18)',
            boxShadow: '0 10px 28px rgba(20,30,40,0.08)',
          }}
        >
          <Typography variant="subtitle2" sx={{ display: 'flex', gap: 1, alignItems: 'center', fontWeight: 700 }}>
            🎯 Fine-tune your profile
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Keep your name, avatar, and interests polished for a premium experience.
          </Typography>
        </Paper>

        <Box sx={{ maxWidth: 820, mx: 'auto', width: '100%' }}>
          <Stack spacing={3} alignItems="center">
            {submitError && (
              <Alert severity="error" variant="outlined" sx={{ width: '100%', borderRadius: 2 }}>
                {submitError}
              </Alert>
            )}

            <Input
              label="Full Name"
              value={formData.name}
              onChange={handleNameChange}
              error={errors.name}
              placeholder="Enter your full name"
              disabled={loading}
            />

            <Fade in={isOpen} timeout={600}>
              <Box sx={{ textAlign: 'center', width: '100%' }}>
                <Typography variant="body2" fontWeight="medium" gutterBottom>
                  Choose Avatar
                </Typography>
                {avatarsLoading ? (
                  <Typography variant="caption" color="text.secondary">
                    Loading avatars...
                  </Typography>
                ) : avatarOptions.length > 0 ? (
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                    {avatarOptions.map((avatar, index) => {
                      const isSelected = formData.avatar === avatar.src;
                      return (
                        <Grow in={isOpen} timeout={600} style={{ transitionDelay: `${150 + index * 80}ms` }} key={avatar.id}>
                          <Paper
                            component="button"
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, avatar: avatar.src }))}
                            elevation={isSelected ? 4 : 0}
                            sx={{
                              width: 104,
                              p: 2,
                              border: 2,
                              borderColor: isSelected ? 'primary.main' : 'grey.200',
                              bgcolor: isSelected ? 'primary.light' : 'background.paper',
                              cursor: 'pointer',
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                borderColor: 'primary.main',
                                bgcolor: isSelected ? 'primary.light' : 'grey.50',
                                transform: 'translateY(-2px)',
                                boxShadow: isSelected 
                                  ? '0 6px 18px rgba(59, 130, 246, 0.25)' 
                                  : '0 4px 12px rgba(0,0,0,0.08)',
                              },
                              '&:active': { transform: 'scale(0.98)' },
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
                                  border: isSelected ? '3px solid' : '3px solid transparent',
                                  borderColor: isSelected ? 'primary.dark' : 'transparent',
                                  overflow: 'hidden',
                                  transition: 'all 0.3s ease',
                                }}
                              >
                                <Box
                                  component="img"
                                  src={avatar.src}
                                  alt={avatar.id}
                                  sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                              </Box>
                              {isSelected && (
                                <CheckCircle 
                                  sx={{ 
                                    fontSize: 18, 
                                    color: 'primary.main',
                                    animation: 'checkIn 0.3s ease-out',
                                  }} 
                                />
                              )}
                            </Box>
                          </Paper>
                        </Grow>
                      );
                    })}
                  </Box>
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

            <Fade in={isOpen} timeout={700}>
              <Box sx={{ textAlign: 'center', width: '100%' }}>
                <Typography variant="body2" fontWeight="medium" sx={{ mb: 0.5 }}>
                  Select Your Interests <Typography component="span" color="error">*</Typography>
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
                  Choose topics to personalize your feed
                </Typography>
                <Grid container spacing={1.5} justifyContent="center">
                  {INTEREST_OPTIONS.map((interest, index) => {
                    const isSelected = formData.interests.includes(interest);
                    return (
                      <Grid size={{ xs: 12, sm: 4 }} key={interest}>
                        <Grow in={isOpen} timeout={600} style={{ transitionDelay: `${200 + index * 60}ms` }}>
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
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                borderColor: 'primary.main',
                                bgcolor: isSelected ? 'primary.light' : 'grey.50',
                                transform: 'translateY(-2px)',
                                boxShadow: isSelected 
                                  ? '0 6px 18px rgba(59, 130, 246, 0.25)' 
                                  : '0 4px 12px rgba(0,0,0,0.08)',
                              },
                              '&:active': { transform: 'scale(0.98)' },
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {interest}
                              </Typography>
                              {isSelected && <CheckCircle sx={{ fontSize: 18, ml: 0.5 }} />}
                            </Box>
                          </Paper>
                        </Grow>
                      </Grid>
                    );
                  })}
                </Grid>
                {errors.interests && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.75, display: 'block' }}>
                    {errors.interests}
                  </Typography>
                )}
                {preferencesLoading && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75, display: 'block' }}>
                    Loading your saved preferences...
                  </Typography>
                )}
              </Box>
            </Fade>

            <Fade in={isOpen} timeout={800}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  width: '100%',
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'grey.200',
                  bgcolor: 'background.paper',
                  boxShadow: '0 8px 24px rgba(20,30,40,0.08)',
                }}
              >
                <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                  Live Preview
                </Typography>
                <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      bgcolor: 'primary.light',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid rgba(91,140,255,0.35)',
                      boxShadow: '0 6px 18px rgba(91,140,255,0.22)',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      component="img"
                      src={formData.avatar}
                      alt="Selected avatar preview"
                      sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography fontWeight={700} sx={{ fontSize: '1rem' }}>
                      {formData.name || 'Enter name'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                      {formData.interests.length > 0 
                        ? formData.interests.join(", ")
                        : "No interests selected"}
                    </Typography>
                  </Box>
                </Stack>
                <Box sx={{ mt: 2, p: 2, borderRadius: 2, bgcolor: 'grey.50', border: '1px dashed', borderColor: 'grey.200' }}>
                  <Typography variant="caption" color="text.secondary">
                    Tip: Pick 3-6 interests to help us craft a sharper feed.
                  </Typography>
                </Box>
              </Paper>
            </Fade>
          </Stack>
        </Box>

        <DialogActions sx={{ px: 0, pt: 1 }}>
          <Button
            onClick={onClose}
            variant="outline"
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="glow"
            loading={saving}
            disabled={
              !formData.name.trim() ||
              formData.interests.length === 0 ||
              preferencesLoading ||
              avatarsLoading ||
              saving
            }
          >
            Save Changes
          </Button>
        </DialogActions>
      </Box>
    </Modal>
  );
};

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return { firstName: '', lastName: '' };
  }
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: '' };
  }
  const [first, ...rest] = parts;
  return { firstName: first, lastName: rest.join(' ') };
}
