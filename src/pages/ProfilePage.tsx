import React, { useEffect, useRef, useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Chip,
  Stack,
  Avatar,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  CircularProgress,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import {
  Edit as EditIcon,
  Lock as LockIcon,
  Bookmark as BookmarkIcon,
  Verified as VerifiedIcon,
  AutoAwesome as AutoAwesomeIcon,
  OpenInNew as OpenInNewIcon,
  BookmarkRemove as BookmarkRemoveIcon,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { Navigation } from '../components/layout/Navigation';
import { Button } from '../components/ui/Button';
import { InterestChart } from '../components/ui/InterestChart';
import { EditProfileModal } from '../components/modals/EditProfileModal';
import { ChangePasswordModal } from '../components/modals/ChangePasswordModal';
import { Modal } from '../components/ui/Modal';
import { NewsDetailModal } from '../components/modals/NewsDetailModal';
import { getDailyTagline, getMotivationalQuote } from '../utils/taglines';
import api, { handleApiResponse } from '../utils/api';
import { API_ENDPOINTS } from '../utils/constants';
import { INTEREST_OPTIONS, normalizeInterests } from '../utils/interests';
import { updateUserProfile } from '../store/authSlice';

interface SavedNewsItem {
  id: string;
  title: string;
  summary?: string;
  tags?: string[];
  publishedAt?: string;
  url?: string;
  whyItMatters?: string;
}

const getTagStyle = (tag?: string) => {
  const key = (tag || '').toLowerCase();
  const palette: Record<string, { bgcolor: string; color: string }> = {
    'ai/ml': { bgcolor: 'rgba(99,102,241,0.12)', color: '#4f46e5' },
    backend: { bgcolor: 'rgba(59,130,246,0.12)', color: '#1d4ed8' },
    frontend: { bgcolor: 'rgba(16,185,129,0.12)', color: '#0f766e' },
    devops: { bgcolor: 'rgba(20,184,166,0.12)', color: '#0d9488' },
    cloud: { bgcolor: 'rgba(14,165,233,0.12)', color: '#0284c7' },
    security: { bgcolor: 'rgba(248,113,113,0.12)', color: '#dc2626' },
    data: { bgcolor: 'rgba(139,92,246,0.12)', color: '#7c3aed' },
    tools: { bgcolor: 'rgba(251,191,36,0.14)', color: '#b45309' },
    general: { bgcolor: 'rgba(226,232,240,0.8)', color: '#0f172a' },
  };

  return palette[key] || { bgcolor: 'primary.light', color: 'primary.main' };
};

export const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [stats, setStats] = useState<{ totalArticlesRead: number; savedArticles: number }>({
    totalArticlesRead: 0,
    savedArticles: 0,
  });
  const userDetailsFetched = useRef(false);
  const [showSavedNews, setShowSavedNews] = useState(false);
  const [savedNews, setSavedNews] = useState<SavedNewsItem[]>([]);
  const [savedNewsLoading, setSavedNewsLoading] = useState(false);
  const [savedNewsError, setSavedNewsError] = useState<string | null>(null);
  const [selectedSavedNews, setSelectedSavedNews] = useState<SavedNewsItem | null>(null);
  const [savedNewsDetailOpen, setSavedNewsDetailOpen] = useState(false);
  const [removingIds, setRemovingIds] = useState<Record<string, boolean>>({});
  
  const dailyTagline = getDailyTagline();
  const motivationalQuote = getMotivationalQuote();

  const normalizeSavedNews = (item: any): SavedNewsItem => {
    return {
      id: item?.id || item?._id || item?.newsId || Math.random().toString(36).slice(2, 10),
      title: item?.title || item?.headline || 'Untitled',
      summary: item?.summary || item?.description || '',
      tags: Array.isArray(item?.tags) ? item.tags : [],
      publishedAt: item?.publishedAt || item?.published_at || item?.date,
      url: item?.url || item?.link || '',
      whyItMatters: item?.whyItMatters || item?.why_it_matters,
    };
  };

  const loadSavedNews = async () => {
    setSavedNewsLoading(true);
    setSavedNewsError(null);
    try {
      const res = await api.get(API_ENDPOINTS.USER_SAVED_NEWS);
      const data = handleApiResponse<any[]>(res) || [];
      const normalized = Array.isArray(data) ? data.map(normalizeSavedNews) : [];
      setSavedNews(normalized);
    } catch (err: any) {
      setSavedNewsError(err?.message || 'Failed to load saved news');
    } finally {
      setSavedNewsLoading(false);
    }
  };

  const handleUnsave = async (id?: string) => {
    if (!id) return;
    setRemovingIds((prev) => ({ ...prev, [id]: true }));
    try {
      await api.put(API_ENDPOINTS.REMOVE_NEWS, null, { params: { id } });
      setSavedNews((prev) => prev.filter((item) => item.id !== id));
      if (selectedSavedNews?.id === id) {
        setSavedNewsDetailOpen(false);
        setSelectedSavedNews(null);
      }
    } catch (err: any) {
      setSavedNewsError(err?.message || 'Failed to remove saved news');
    } finally {
      setRemovingIds((prev) => {
        const { [id]: _removed, ...rest } = prev;
        return rest;
      });
    }
  };

  const handleReadMore = (item: SavedNewsItem) => {
    setSelectedSavedNews(item);
    setSavedNewsDetailOpen(true);
  };

  useEffect(() => {
    if (showSavedNews) {
      loadSavedNews();
    }
  }, [showSavedNews]);

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const res = await api.get(API_ENDPOINTS.USER_STATS);
        const data = handleApiResponse<{ totalArticlesRead: number; savedArticles: number }>(res);
        if (active) {
          setStats({
            totalArticlesRead: Number(data?.totalArticlesRead) || 0,
            savedArticles: Number(data?.savedArticles) || 0,
          });
        }
      } catch (err) {
        if (active) {
          setStats({
            totalArticlesRead: 0,
            savedArticles: 0,
          });
        }
        console.error('Error fetching stats', err);
      }
    };
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user?.id || userDetailsFetched.current) return;

    let active = true;
    const loadUserDetails = async () => {
      try {
        const res = await api.get(API_ENDPOINTS.USER_DETAILS);
        const data = handleApiResponse<{ profileImage?: string; joiningDate?: string }>(res);
        if (!active || !data) return;

        dispatch(updateUserProfile({
          avatar: data.profileImage || user.avatar,
          joiningDate: data.joiningDate || user.joiningDate,
        }));
        userDetailsFetched.current = true;
      } catch (err) {
        if (active) {
          console.error('Error fetching user details', err);
        }
      } finally {
        if (active) {
          userDetailsFetched.current = true;
        }
      }
    };

    loadUserDetails();

    return () => {
      active = false;
    };
  }, [dispatch, user?.id, user?.avatar, user?.joiningDate]);

  // Pull saved user preferences so profile chips and modal preview reflect backend state
  useEffect(() => {
    if (!user || (user.interests && user.interests.length > 0)) return;

    let active = true;
    const loadPreferences = async () => {
      try {
        const res = await api.get(API_ENDPOINTS.USER_PREFERENCES);
        const payload = handleApiResponse<any>(res);
        const fetchedInterests = normalizeInterests(payload, INTEREST_OPTIONS);

        if (!active || fetchedInterests.length === 0) return;

        dispatch(updateUserProfile({ interests: fetchedInterests }));
      } catch (err) {
        if (active) {
          console.error('Error fetching user preferences', err);
        }
      }
    };

    loadPreferences();

    return () => {
      active = false;
    };
  }, [dispatch, user]);

  const isRemoteAvatar = (value?: string) => !!value && /^https?:\/\//i.test(value);
  const avatarSrc = isRemoteAvatar(user?.avatar) ? user?.avatar : undefined;
  const avatarLabel = avatarSrc
    ? undefined
    : user?.avatar ||
      (user?.name
        ? user.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
        : '👨‍💻');

  const memberSince = user?.joiningDate
    ? new Date(user.joiningDate).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : '—';

  if (!user) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="h5">Loading...</Typography>
      </Box>
    );
  }

  return (
    <>
      <EditProfileModal
        isOpen={showEditProfile}
        onClose={() => setShowEditProfile(false)}
      />
      
      <ChangePasswordModal
        isOpen={showChangePassword}
        onClose={() => setShowChangePassword(false)}
      />
      
      <Box
        sx={{
          minHeight: '100vh',
          bgcolor: 'background.default',
          background: `
            radial-gradient(circle at 12% 18%, rgba(91, 140, 255, 0.18), transparent 28%),
            radial-gradient(circle at 86% 12%, rgba(255, 107, 203, 0.12), transparent 24%),
            radial-gradient(circle at 82% 72%, rgba(124, 58, 237, 0.12), transparent 26%)
          `,
          position: 'relative',
          overflow: 'hidden',
          '&:before': {
            content: '""',
            position: 'absolute',
            inset: -180,
            background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 52%)',
            filter: 'blur(68px)',
          },
        }}
      >
        <Navigation />
        <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 }, px: { xs: 2, sm: 3 }, maxWidth: '1200px !important' }}>
          {/* Two Column Flex Layout */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', lg: 'row' },
              gap: { xs: 2, md: 3 },
              alignItems: 'stretch',
            }}
          >
            {/* Left Column: Edit Personal Info, Personal Information, Reading Statistics */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: { xs: 2, md: 3 },
                flex: { lg: '0 0 58.333%' }, // ~7/12 width
                width: { xs: '100%', lg: 'auto' },
              }}
            >
              {/* Edit Personal Info Card */}
              <Paper 
                  elevation={0}
                  sx={{ 
                    p: { xs: 3, md: 4 },
                    border: '1px solid rgba(255,255,255,0.22)',
                    borderRadius: '18px',
                    bgcolor: 'background.paper',
                    background: 'linear-gradient(135deg, rgba(45,108,255,0.08) 0%, rgba(124,58,237,0.06) 50%, rgba(45,108,255,0.05) 100%)',
                    boxShadow: '0 12px 32px rgba(20, 30, 40, 0.10)',
                    transition: 'all 0.25s ease-in-out',
                    position: 'relative',
                    overflow: 'hidden',
                    '&:hover': {
                      boxShadow: '0 16px 36px rgba(20, 30, 40, 0.16)',
                      transform: 'translateY(-2px)',
                    },
                    '&:before': {
                      content: '""',
                      position: 'absolute',
                      inset: -60,
                      background: 'radial-gradient(circle at 24% 18%, rgba(91,140,255,0.3), transparent 42%)',
                      filter: 'blur(42px)',
                    },
                    '&:after': {
                      content: '""',
                      position: 'absolute',
                      bottom: -70,
                      right: -40,
                      width: 220,
                      height: 220,
                      background: 'radial-gradient(circle, rgba(255, 107, 203, 0.20), transparent 52%)',
                      filter: 'blur(60px)',
                    },
                  }}
                >
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ xs: 'center', sm: 'flex-start' }} sx={{ position: 'relative', zIndex: 1 }}>
                    <Box
                      sx={{
                        position: 'relative',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        '&:before': {
                          content: '""',
                          position: 'absolute',
                          width: 140,
                          height: 140,
                          borderRadius: '50%',
                          background: 'radial-gradient(circle, rgba(91,140,255,0.24) 0%, transparent 60%)',
                          filter: 'blur(14px)',
                          animation: 'floatPulse 8s ease-in-out infinite',
                        },
                        '@keyframes floatPulse': {
                          '0%': { transform: 'translateY(0)' },
                          '50%': { transform: 'translateY(-6px)' },
                          '100%': { transform: 'translateY(0)' },
                        },
                      }}
                    >
                      <Avatar
                        src={avatarSrc}
                        alt={user?.name || 'Profile avatar'}
                        sx={{
                          width: { xs: 96, sm: 122 },
                          height: { xs: 96, sm: 122 },
                          fontSize: { xs: '2.5rem', sm: '3rem' },
                          bgcolor: 'primary.main',
                          boxShadow: '0 10px 24px rgba(45, 108, 255, 0.30)',
                          border: '3px solid rgba(255,255,255,0.65)',
                          animation: 'floatPulse 8s ease-in-out infinite',
                        }}
                      >
                        {avatarLabel}
                      </Avatar>
                    </Box>
                    
                    <Box sx={{ flex: 1, minWidth: 0, textAlign: { xs: 'center', sm: 'left' } }}>
                      <Stack direction="row" spacing={1} justifyContent={{ xs: 'center', sm: 'flex-start' }} sx={{ mb: 1.5, flexWrap: 'wrap' }}>
                        <Chip
                          icon={<VerifiedIcon sx={{ fontSize: 18 }} />}
                          label="Verified member"
                          sx={{
                            bgcolor: 'rgba(91, 140, 255, 0.12)',
                            color: 'primary.main',
                            fontWeight: 700,
                            borderRadius: '10px',
                            '& .MuiChip-label': { px: 1.25 },
                          }}
                          size="small"
                        />
                        <Chip
                          icon={<AutoAwesomeIcon sx={{ fontSize: 18, color: '#F59E0B' }} />}
                          label="Personalized feed active"
                          sx={{
                            bgcolor: 'rgba(245, 158, 11, 0.12)',
                            color: '#b15c00',
                            fontWeight: 700,
                            borderRadius: '10px',
                            '& .MuiChip-label': { px: 1.25 },
                          }}
                          size="small"
                        />
                      </Stack>
                      <Typography 
                        variant="h2" 
                        fontWeight={700} 
                        gutterBottom
                        sx={{
                          fontSize: { xs: '24px', md: '30px' },
                          lineHeight: 1.2,
                          mb: 1,
                          letterSpacing: '-0.01em',
                        }}
                      >
                        {user?.name}
                      </Typography>
                      <Typography 
                        variant="body1" 
                        color="text.secondary" 
                        fontStyle="italic" 
                        sx={{
                          fontSize: '14px',
                          mb: 2,
                          fontWeight: 500,
                        }}
                      >
                        "{dailyTagline}"
                      </Typography>
                      
                      {/* Tags */}
                      <Stack direction="row" spacing={1} sx={{ mb: 2.5, flexWrap: 'wrap', justifyContent: { xs: 'center', sm: 'flex-start' } }}>
                        {user?.interests?.map((interest) => (
                          <Chip
                            key={interest}
                            label={interest}
                            sx={{
                              bgcolor: 'primary.light',
                              color: 'primary.main',
                              fontWeight: 600,
                              height: '28px',
                              fontSize: '12px',
                              borderRadius: '10px',
                              '& .MuiChip-label': { px: 1.5 },
                            }}
                            size="small"
                          />
                        ))}
                      </Stack>
                      
                      {/* Action Buttons */}
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={{ xs: 2, sm: 1.25 }}
                        flexWrap="wrap"
                        justifyContent={{ xs: 'center', sm: 'flex-start' }}
                        alignItems={{ xs: 'stretch', sm: 'flex-start' }}
                        sx={{
                          width: '100%',
                          maxWidth: 360,
                          '& > *': {
                            transition: 'transform 0.2s ease',
                            '&:hover': { transform: 'translateY(-1px)' },
                          },
                        }}
                      >
                        <Button
                          variant="glow"
                          onClick={() => setShowEditProfile(true)}
                          startIcon={<EditIcon />}
                          size="lg"
                          sx={{ 
                            minHeight: '46px', 
                            px: { xs: 3.5, sm: 3 },
                            py: { xs: 1.25, sm: 0.75 },
                          }}
                        >
                          Edit Profile
                        </Button>
                        <Button
                          variant="glass"
                          onClick={() => setShowChangePassword(true)}
                          startIcon={<LockIcon />}
                          size="lg"
                          sx={{ 
                            minHeight: '46px', 
                            px: { xs: 3.5, sm: 3 },
                            py: { xs: 1.25, sm: 0.75 },
                          }}
                        >
                          Change Password
                        </Button>
                      </Stack>
                    </Box>
                  </Stack>
                </Paper>

              {/* Personal Information Card */}
              <Paper 
                  elevation={0}
                  sx={{ 
                    p: 3,
                    border: '1px solid',
                    borderColor: 'grey.200',
                    borderRadius: '12px',
                    bgcolor: 'background.paper',
                    boxShadow: '0 6px 20px rgba(20, 30, 40, 0.06)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      boxShadow: '0 8px 24px rgba(20, 30, 40, 0.08)',
                    },
                  }}
                >
                  <Typography 
                    variant="h3" 
                    fontWeight={700} 
                    gutterBottom
                    sx={{
                      fontSize: '20px',
                      mb: 2.5,
                    }}
                  >
                    Personal Information
                  </Typography>
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography 
                        variant="caption" 
                        color="text.secondary" 
                        sx={{
                          fontSize: '12px',
                          fontWeight: 600,
                          mb: 0.75,
                          display: 'block',
                        }}
                      >
                        Full Name
                      </Typography>
                      <Typography 
                        variant="body1"
                        sx={{
                          fontSize: '15px',
                          fontWeight: 500,
                        }}
                      >
                        {user?.name}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography 
                        variant="caption" 
                        color="text.secondary" 
                        sx={{
                          fontSize: '12px',
                          fontWeight: 600,
                          mb: 0.75,
                          display: 'block',
                        }}
                      >
                        Email Address
                      </Typography>
                      <Typography 
                        variant="body1"
                        sx={{
                          fontSize: '15px',
                          fontWeight: 500,
                        }}
                      >
                        {user?.email}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography 
                        variant="caption" 
                        color="text.secondary" 
                        sx={{
                          fontSize: '12px',
                          fontWeight: 600,
                          mb: 0.75,
                          display: 'block',
                        }}
                      >
                        Member Since
                      </Typography>
                      <Typography 
                        variant="body1"
                        sx={{
                          fontSize: '15px',
                          fontWeight: 500,
                        }}
                      >
                        {memberSince}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography 
                        variant="caption" 
                        color="text.secondary" 
                        sx={{
                          fontSize: '12px',
                          fontWeight: 600,
                          mb: 0.75,
                          display: 'block',
                        }}
                      >
                        Account Status
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            bgcolor: 'success.main',
                            boxShadow: '0 0 6px rgba(22, 163, 74, 0.4)',
                          }}
                        />
                        <Typography 
                          variant="body1" 
                          color="success.main" 
                          fontWeight={600}
                          sx={{ fontSize: '15px' }}
                        >
                          Active
                        </Typography>
                      </Stack>
                    </Grid>
                  </Grid>
                </Paper>

              {/* Reading Statistics Card */}
              <Paper 
                  elevation={0}
                  sx={{ 
                    p: 3,
                    border: '1px solid',
                    borderColor: 'grey.200',
                    borderRadius: '12px',
                    bgcolor: 'background.paper',
                    boxShadow: '0 6px 20px rgba(20, 30, 40, 0.06)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      boxShadow: '0 8px 24px rgba(20, 30, 40, 0.08)',
                    },
                  }}
                >
                  <Typography 
                    variant="h3" 
                    fontWeight={700} 
                    gutterBottom
                    sx={{
                      fontSize: '20px',
                      mb: 2.5,
                    }}
                  >
                    Reading Statistics
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 6, sm: 6 }}>
                      <Card 
                        sx={{ 
                          bgcolor: 'primary.light', 
                          textAlign: 'center',
                          borderRadius: '12px',
                          border: '1px solid',
                          borderColor: 'primary.main',
                          height: '100%',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: '0 8px 24px rgba(45, 108, 255, 0.15)',
                          },
                        }}
                      >
                        <CardContent sx={{ py: 2.5, px: 2 }}>
                          <Typography 
                            variant="h4" 
                            fontWeight={700} 
                            color="primary.main"
                            sx={{ fontSize: '28px', mb: 0.5, lineHeight: 1.2 }}
                          >
                            {stats.totalArticlesRead}
                          </Typography>
                          <Typography 
                            variant="caption" 
                            color="text.secondary"
                            sx={{ fontSize: '12px', fontWeight: 500 }}
                          >
                            Articles Read
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 6 }}>
                      <Card 
                        sx={{ 
                          bgcolor: 'rgba(124, 58, 237, 0.08)', 
                          textAlign: 'center',
                          borderRadius: '12px',
                          border: '1px solid',
                          borderColor: 'rgba(124, 58, 237, 0.3)',
                          height: '100%',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: '0 8px 24px rgba(124, 58, 237, 0.15)',
                          },
                        }}
                      >
                        <CardContent sx={{ py: 2.5, px: 2 }}>
                          <Typography 
                            variant="h4" 
                            fontWeight={700} 
                            sx={{ fontSize: '28px', mb: 0.5, lineHeight: 1.2, color: '#7C3AED' }}
                          >
                            {stats.savedArticles}
                          </Typography>
                          <Typography 
                            variant="caption" 
                            color="text.secondary" 
                            sx={{ fontSize: '12px', fontWeight: 500 }}
                          >
                            Saved News
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                </Paper>
            </Box>

            {/* Right Column: Interest Analytics, Daily Inspiration, Quick Actions */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: { xs: 2, md: 3 },
                flex: { lg: '0 0 41.667%' }, // ~5/12 width
                width: { xs: '100%', lg: 'auto' },
              }}
            >
              {/* Interest Analytics Card */}
              <Paper 
                  elevation={0}
                  sx={{ 
                    p: 3,
                    border: '1px solid',
                    borderColor: 'grey.200',
                    borderRadius: '12px',
                    bgcolor: 'background.paper',
                    boxShadow: '0 6px 20px rgba(20, 30, 40, 0.06)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      boxShadow: '0 8px 24px rgba(20, 30, 40, 0.08)',
                    },
                  }}
                >
                  <Typography 
                    variant="h3" 
                    fontWeight={700} 
                    gutterBottom
                    sx={{
                      fontSize: '20px',
                      mb: 2.5,
                    }}
                  >
                    Interest Analytics
                  </Typography>
                    <Box sx={{ width: '100%' }}>
                    <InterestChart />
                    </Box>
                </Paper>

              {/* Daily Inspiration Card */}
              <Paper
                  elevation={0}
                  sx={{
                    p: 3.5,
                    background: 'linear-gradient(135deg, rgba(45, 108, 255, 0.06) 0%, rgba(124, 58, 237, 0.06) 100%)',
                    border: '1px solid',
                    borderColor: 'primary.light',
                    borderRadius: '12px',
                    boxShadow: '0 6px 20px rgba(20, 30, 40, 0.06)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      boxShadow: '0 8px 24px rgba(20, 30, 40, 0.08)',
                    },
                  }}
                >
                  <Typography 
                    variant="h3" 
                    fontWeight={700} 
                    gutterBottom
                    sx={{
                      fontSize: '20px',
                      mb: 2.5,
                    }}
                  >
                    Daily Inspiration
                  </Typography>
                  <Typography 
                    variant="body2" 
                    fontStyle="italic" 
                    sx={{
                      fontSize: '15px',
                      lineHeight: 1.7,
                      mb: 2,
                      color: 'text.primary',
                    }}
                  >
                    "{motivationalQuote.quote}"
                  </Typography>
                  <Typography 
                    variant="caption" 
                    color="text.secondary" 
                    fontWeight={600}
                    sx={{ fontSize: '13px' }}
                  >
                    — {motivationalQuote.author}
                  </Typography>
                </Paper>

              {/* Quick Actions Card */}
              <Paper 
                  elevation={0}
                  sx={{ 
                    p: 3,
                    border: '1px solid',
                    borderColor: 'grey.200',
                    borderRadius: '12px',
                    bgcolor: 'background.paper',
                    boxShadow: '0 6px 20px rgba(20, 30, 40, 0.06)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      boxShadow: '0 8px 24px rgba(20, 30, 40, 0.08)',
                    },
                  }}
                >
                  <Typography 
                    variant="h3" 
                    fontWeight={700} 
                    gutterBottom
                    sx={{
                      fontSize: '20px',
                      mb: 2.5,
                    }}
                  >
                    Quick Actions
                  </Typography>
                  <List sx={{ p: 0, width: '100%' }}>
                    <ListItem disablePadding>
                      <ListItemButton
                        sx={{ 
                          borderRadius: '8px', 
                          py: 1.5,
                          px: 1.5,
                          width: '100%',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': { bgcolor: 'grey.50' },
                          '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: '2px' },
                        }}
                        onClick={() => {
                          setShowSavedNews(true);
                          setSavedNewsError(null);
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <BookmarkIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                        </ListItemIcon>
                        <ListItemText 
                          primary="View Saved Articles"
                          primaryTypographyProps={{
                            fontSize: '14px',
                            fontWeight: 500,
                          }}
                        />
                      </ListItemButton>
                    </ListItem>
                  </List>
                </Paper>
            </Box>
          </Box>
        </Container>

        <Modal
          isOpen={showSavedNews}
          onClose={() => setShowSavedNews(false)}
          title="Saved Articles"
          maxWidth="md"
          variant="center"
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 2.5,
              pt: 1.5,
              maxHeight: '70vh',
              overflowY: 'auto',
              pr: 1,
              pb: 1,
            }}
          >
            {savedNewsLoading && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            )}

            {!savedNewsLoading && savedNewsError && (
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 2,
                  borderColor: 'error.light',
                  bgcolor: 'rgba(239, 68, 68, 0.04)',
                }}
              >
                <Typography color="error" fontWeight={600} sx={{ mb: 1 }}>
                  {savedNewsError}
                </Typography>
                <Button variant="outline" size="sm" onClick={loadSavedNews}>
                  Retry
                </Button>
              </Paper>
            )}

            {!savedNewsLoading && !savedNewsError && savedNews.length === 0 && (
              <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                <Typography fontWeight={700} sx={{ mb: 0.5 }}>
                  No saved articles yet
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Save articles while browsing and they will appear here.
                </Typography>
              </Paper>
            )}

            {!savedNewsLoading &&
              !savedNewsError &&
              savedNews.map((item) => (
                <Paper
                  key={item.id}
                  variant="outlined"
                  sx={{ p: 2.25, borderRadius: 2, borderColor: 'grey.200', gap: 1.25, display: 'flex', flexDirection: 'column' }}
                >
                  <Stack spacing={1}>
                    <Typography variant="h6" fontWeight={700} sx={{ fontSize: '16px' }}>
                      {item.title}
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      {(item.tags || []).slice(0, 4).map((tag) => (
                        <Chip
                          key={tag}
                          label={tag}
                          size="small"
                          sx={{
                            ...getTagStyle(tag),
                            fontWeight: 700,
                            height: 24,
                            '& .MuiChip-label': { px: 1.25 },
                          }}
                        />
                      ))}
                      {item.publishedAt && (
                        <Chip
                          label={new Date(item.publishedAt).toLocaleDateString()}
                          size="small"
                          sx={{ height: 24 }}
                        />
                      )}
                    </Stack>
                    {item.summary && (
                      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                        {item.summary}
                      </Typography>
                    )}
                    {item.whyItMatters && (
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Why it matters: {item.whyItMatters}
                      </Typography>
                    )}
                    <Divider />
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Button
                        variant="outline"
                        size="sm"
                        endIcon={<OpenInNewIcon fontSize="small" />}
                        onClick={() => handleReadMore(item)}
                      >
                        Read more
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        startIcon={<BookmarkRemoveIcon fontSize="small" />}
                        onClick={() => handleUnsave(item.id)}
                        loading={!!removingIds[item.id]}
                      >
                        Unsave
                      </Button>
                    </Stack>
                  </Stack>
                </Paper>
              ))}
          </Box>
        </Modal>

        <NewsDetailModal
          isOpen={savedNewsDetailOpen}
          onClose={() => setSavedNewsDetailOpen(false)}
          newsItem={
            selectedSavedNews
              ? {
                  id: selectedSavedNews.id,
                  title: selectedSavedNews.title,
                  summary: selectedSavedNews.summary || '',
                  category: selectedSavedNews.tags?.[0] || 'General',
                  tags: selectedSavedNews.tags || [],
                  publishedAt: selectedSavedNews.publishedAt || '',
                  readTime: '5 min read',
                  newsSaved: true,
                  detailedContent:
                    (selectedSavedNews.summary ? `${selectedSavedNews.summary}\n\n` : '') +
                    (selectedSavedNews.whyItMatters ? `Why it matters: ${selectedSavedNews.whyItMatters}` : ''),
                }
              : null
          }
        />
      </Box>
    </>
  );
};
