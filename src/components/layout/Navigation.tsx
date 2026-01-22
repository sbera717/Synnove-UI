import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  CircularProgress,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Divider,
} from '@mui/material';
import {
  Logout as LogoutIcon,
  PersonOutline as PersonOutlineIcon,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { ROUTES, API_ENDPOINTS } from '../../utils/constants';
import { SynnoveLogo } from '../ui/SynnoveLogo';
import api, { handleApiResponse } from '../../utils/api';
import { updateUserProfile } from '../../store/authSlice';

export const Navigation: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, loading } = useAppSelector((state) => state.auth);
  const [menuAnchor, setMenuAnchor] = React.useState<null | HTMLElement>(null);
  const detailsFetched = React.useRef(false);

  // Fetch latest user details once (avatar, joining date) so header shows avatar immediately
  React.useEffect(() => {
    if (!user?.id || detailsFetched.current) return;

    const loadUserDetails = async () => {
      try {
        const res = await api.get(API_ENDPOINTS.USER_DETAILS);
        const data = handleApiResponse<{ profileImage?: string; joiningDate?: string }>(res);

        if (!data) return;

        const updates: Partial<{
          avatar?: string;
          joiningDate?: string;
        }> = {};

        if (data.profileImage && data.profileImage !== user.avatar) {
          updates.avatar = data.profileImage;
        }

        if (data.joiningDate && data.joiningDate !== user.joiningDate) {
          updates.joiningDate = data.joiningDate;
        }

        if (Object.keys(updates).length) {
          dispatch(updateUserProfile(updates));
        }
      } catch (err) {
        console.error('Failed to fetch user details', err);
      } finally {
        detailsFetched.current = true;
      }
    };

    loadUserDetails();
  }, [dispatch, user?.id, user?.avatar, user?.joiningDate]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    navigate(ROUTES.LOGOUT);
  };

  const handleProfile = () => {
    handleMenuClose();
    navigate(ROUTES.PROFILE);
  };

  const avatarSrc = user?.avatar && /^https?:\/\//i.test(user.avatar) ? user.avatar : undefined;
  const avatarLabel =
    avatarSrc
      ? undefined
      : user?.avatar ||
        (user?.name
          ? user.name
              .split(' ')
              .map((part) => part[0])
              .join('')
              .slice(0, 2)
          : '👤');

  return (
    <AppBar 
      position="sticky" 
      elevation={0}
      sx={{
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'grey.200',
        top: 0,
        zIndex: (theme) => theme.zIndex.appBar,
      }}
    >
      <Toolbar 
        sx={{ 
          maxWidth: '1200px', 
          width: '100%', 
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          minHeight: '64px !important',
        }}
      >
        <Box
          component={Link}
          to={ROUTES.NEWS}
          sx={{
            flexGrow: 0,
            textDecoration: 'none',
            color: 'inherit',
            mr: { xs: 2.5, sm: 5 },
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <SynnoveLogo size="sm" />
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ 
              display: { xs: 'none', sm: 'block' },
              position: 'relative',
              px: 1,
              fontSize: { xs: '0.95rem', sm: '1.05rem' },
              fontWeight: 700,
              letterSpacing: '-0.01em',
            color: 'rgba(15,23,42,0.96)',
            textShadow: '0 1px 2px rgba(15,23,42,0.22)',
              '&:before': {
                content: '""',
                position: 'absolute',
                inset: '-8px -10px',
                borderRadius: '12px',
                background:
                  'radial-gradient(circle at 20% 20%, rgba(121,200,255,0.32), transparent 35%), radial-gradient(circle at 80% 30%, rgba(164,141,255,0.26), transparent 40%), radial-gradient(circle at 50% 80%, rgba(255,213,114,0.28), transparent 45%)',
                filter: 'blur(16px)',
                opacity: 0.85,
                zIndex: -1,
                animation: 'glowWave 5s ease-in-out infinite',
                pointerEvents: 'none',
              },
              '&:after': {
                content: '""',
                position: 'absolute',
                inset: '-6px',
                borderRadius: '10px',
                boxShadow: '0 0 0 1px rgba(121,200,255,0.32)',
                opacity: 0.1,
                animation: 'glowPulse 3s ease-in-out infinite',
                pointerEvents: 'none',
              },
              animation: 'textPulse 3s ease-in-out infinite',
              '@keyframes glowPulse': {
                '0%, 100%': { opacity: 0.12 },
                '50%': { opacity: 0.75 },
              },
              '@keyframes textPulse': {
                '0%, 100%': { textShadow: '0 0 6px rgba(121,200,255,0.32)' },
                '50%': {
                  textShadow:
                    '0 0 12px rgba(121,200,255,0.55), 0 0 20px rgba(164,141,255,0.42), 0 0 28px rgba(255,213,114,0.36)',
                },
              },
              '@keyframes glowWave': {
                '0%, 100%': { transform: 'translateY(0px) scale(1)' },
                '50%': { transform: 'translateY(-2px) scale(1.02)' },
              },
            }}
          >
            Welcome, {user?.name}
          </Typography>
          <IconButton
            onClick={handleMenuOpen}
            size="large"
            sx={{
              p: 0,
              border: '2px solid',
              borderColor: 'grey.200',
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: 'grey.300',
                backgroundColor: 'grey.50',
              },
            }}
          >
            {loading ? (
              <CircularProgress size={30} />
            ) : (
              <Avatar
                src={avatarSrc}
                alt={user?.name || 'User menu'}
                sx={{ width: 40, height: 40, fontWeight: 600, bgcolor: 'primary.main', color: 'white' }}
              >
                {avatarLabel}
              </Avatar>
            )}
          </IconButton>
          <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={handleMenuClose}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
          >
            <MenuItem onClick={handleProfile}>
              <PersonOutlineIcon fontSize="small" sx={{ mr: 1 }} />
              My Profile
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout} disabled={loading}>
              <LogoutIcon fontSize="small" sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};
