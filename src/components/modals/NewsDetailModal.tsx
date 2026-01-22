import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography, Chip, Stack, DialogActions, Divider } from '@mui/material';
import { Favorite, FavoriteBorder, Bookmark, BookmarkBorder } from '@mui/icons-material';
import Lottie from 'lottie-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import aiDataAnimation from '../../animations/AI data.json';

interface NewsItem {
  id?: number | string;
  title: string;
  summary?: string;
  category?: string;
  publishedAt?: string;
  readTime?: string;
  content?: string;
  detailedContent?: string;
  author?: string;
  source?: string;
  tags?: string[];
  newsLiked?: boolean;
  newsSaved?: boolean;
}

interface NewsDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  newsItem: NewsItem | null;
  isLoading?: boolean;
  onLike?: () => void;
  onSave?: () => void;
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

  return palette[key] || { bgcolor: 'rgba(59,130,246,0.12)', color: '#1d4ed8' };
};

export const NewsDetailModal: React.FC<NewsDetailModalProps> = ({
  isOpen,
  onClose,
  newsItem,
  isLoading = false,
  onLike,
  onSave,
}) => {
  const [streamedContent, setStreamedContent] = useState('');
  const streamIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const renderedContent = newsItem
    ? newsItem.detailedContent || newsItem.content || newsItem.summary || ''
    : '';

  // Stream content on the client to mimic ChatGPT-style typing
  useEffect(() => {
    if (!newsItem) return;

    const textToStream = renderedContent;

    // Clear any existing stream
    if (streamIntervalRef.current) {
      clearInterval(streamIntervalRef.current);
      streamIntervalRef.current = null;
    }

    // Reset when loading; start when loading ends
    if (isLoading) {
      setStreamedContent('');
      return;
    }

    setStreamedContent('');
    let index = 0;
    const chunkSize = 5;
    const intervalMs = 32;

    streamIntervalRef.current = setInterval(() => {
      index += chunkSize;
      setStreamedContent(textToStream.slice(0, index));

      if (index >= textToStream.length && streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
        streamIntervalRef.current = null;
      }
    }, intervalMs);

    return () => {
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
        streamIntervalRef.current = null;
      }
    };
  }, [newsItem, isLoading, renderedContent]);

  if (!newsItem) return null;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose}
      title={newsItem.title}
      maxWidth="xl"
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2.5,
          position: 'relative',
          minHeight: { xs: '65vh', sm: '70vh', md: '75vh' },
        }}
      >
        {isLoading && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: '#fff',
            }}
          >
            <Box sx={{ width: { xs: '88%', sm: '72%', md: '64%' }, maxWidth: 480 }}>
              <Lottie
                animationData={aiDataAnimation}
                loop={false}
                style={{ width: '100%', height: 'auto' }}
              />
            </Box>
          </Box>
        )}

        {/* Article Meta */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            pb: 2,
            mt: 1.5,
            gap: 2,
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            {(newsItem.tags && newsItem.tags.length > 0 ? newsItem.tags : [newsItem.category || 'General'])
              .slice(0, 3)
              .map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  size="small"
                  sx={{
                    ...getTagStyle(tag),
                    fontWeight: 700,
                    height: 26,
                    borderRadius: '10px',
                    px: 0.5,
                    '& .MuiChip-label': { px: 1.25 },
                  }}
                />
              ))}
          </Stack>

          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
            {newsItem.readTime && (
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.primary' }}>
                {newsItem.readTime}
              </Typography>
            )}
            {newsItem.publishedAt && (
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.primary' }}>
                {new Date(newsItem.publishedAt).toLocaleDateString()}
              </Typography>
            )}
          </Stack>
        </Box>

        {/* AI Assistance Card */}
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            mb: 1,
          }}
        >
          <Box
            sx={{
              maxHeight: 460,
              overflowY: 'auto',
              p: { xs: 2.5, sm: 3 },
              border: '1px solid',
              borderColor: 'rgba(59,130,246,0.25)',
              borderRadius: '16px',
              background: 'linear-gradient(180deg, rgba(59,130,246,0.06) 0%, rgba(59,130,246,0.03) 100%)',
              position: 'relative',
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                color: 'primary.main',
                fontWeight: 700,
                fontSize: '14px',
                mb: 1.5,
              }}
            >
              ✨ Our AI Assistance
            </Typography>

            <Typography
              variant="body1"
              sx={{
                whiteSpace: 'pre-wrap',
                fontFamily: '"Inter", "Söhne", "SF Pro Display", "Helvetica Neue", Arial, sans-serif',
                lineHeight: 1.7,
                letterSpacing: '0.01em',
                fontSize: '16px',
                pr: { xs: 0, sm: 0 },
              }}
            >
              {streamedContent}
              {!isLoading && streamedContent.length < renderedContent.length && '▋'}
            </Typography>
          </Box>
        </Box>

        <Divider />

        {/* Actions */}
        <DialogActions sx={{ justifyContent: 'flex-start', gap: 1 }}>
          <Button
            variant="outline"
            size="sm"
            startIcon={newsItem.newsLiked ? <Favorite /> : <FavoriteBorder />}
            sx={{
              bgcolor: newsItem.newsLiked ? 'error.main' : 'rgba(59,130,246,0.12)',
              color: newsItem.newsLiked ? '#fff' : 'primary.main',
              borderColor: newsItem.newsLiked ? 'error.main' : 'primary.light',
              fontWeight: 700,
              '&:hover': { 
                bgcolor: newsItem.newsLiked ? 'error.dark' : 'rgba(59,130,246,0.18)', 
                borderColor: newsItem.newsLiked ? 'error.dark' : 'primary.main' 
              },
            }}
            onClick={onLike}
          >
            {newsItem.newsLiked ? 'Liked' : 'Like'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            startIcon={newsItem.newsSaved ? <Bookmark /> : <BookmarkBorder />}
            sx={{
              bgcolor: newsItem.newsSaved ? 'primary.main' : 'rgba(59,130,246,0.12)',
              color: newsItem.newsSaved ? '#fff' : 'primary.main',
              borderColor: newsItem.newsSaved ? 'primary.main' : 'primary.light',
              fontWeight: 700,
              '&:hover': { 
                bgcolor: newsItem.newsSaved ? 'primary.dark' : 'rgba(59,130,246,0.18)', 
                borderColor: newsItem.newsSaved ? 'primary.dark' : 'primary.main' 
              },
            }}
            onClick={onSave}
          >
            {newsItem.newsSaved ? 'Saved' : 'Save'}
          </Button>
        </DialogActions>
      </Box>
    </Modal>
  );
};
