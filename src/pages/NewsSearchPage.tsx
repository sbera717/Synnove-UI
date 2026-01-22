import React, { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  Search,
  AutoAwesome,
  ArrowForward,
  History,
  Refresh,
  OpenInNew,
} from '@mui/icons-material';
import { Navigation } from '../components/layout/Navigation';
import { NewsDetailModal } from '../components/modals/NewsDetailModal';
import { api } from '../utils/api';
import { API_ENDPOINTS } from '../utils/constants';
import type { NewsItem } from './NewsPage';
import { useAppSelector } from '../store/hooks';



const normalizeSearchItem = (item: any): NewsItem => {
  const newsData = item.news || item;

  const category =
    (newsData.tags && Array.isArray(newsData.tags) && newsData.tags[0]) ||
    newsData.category ||
    newsData.topic ||
    newsData.tag ||
    'General';

  return {
    id: newsData.id || item.id || newsData._id || item._id || Math.random().toString(36).substr(2, 9),
    title: newsData.title || newsData.headline || '',
    summary: newsData.summary || newsData.description || newsData.excerpt || '',
    category,
    tags: newsData.tags || [],
    publishedAt: newsData.publishedAt || newsData.published_at || newsData.publishedDate || newsData.date || new Date().toISOString(),
    readTime: newsData.readTime || newsData.read_time || newsData.readingTime || '5 min read',
    content: newsData.content || newsData.body || newsData.fullContent || newsData.summary || '',
    detailedContent: newsData.detailedContent || newsData.detailed_content || newsData.fullText || newsData.content || newsData.summary || '',
    author: newsData.author || newsData.authorName || newsData.byline || 'Unknown',
    source: newsData.source || newsData.sourceName || newsData.publisher || 'Unknown',
    whyItMatters: newsData.whyItMatters || newsData.why_it_matters || newsData.importance || newsData.relevance || '',
    context: newsData.context || item.reason || category || '',
    likes: newsData.likes || newsData.likeCount || 0,
    upvotes: newsData.upvotes || newsData.upvoteCount || newsData.votes || 0,
    url: newsData.url || newsData.link || newsData.articleUrl || '',
    imageUrl: newsData.imageUrl || newsData.image_url || newsData.image || newsData.thumbnail || '',
    recommendationScore: item.finalScore,
    recommendationReason: item.reason,
    tagRaw: item.tagRaw,
    recency: item.recency,
    embedScore: item.embedScore,
    ...newsData,
  };
};

const extractSearchResults = (data: any): NewsItem[] => {
  if (Array.isArray(data)) {
    return data.map(normalizeSearchItem);
  }

  if (data && typeof data === 'object') {
    if (Array.isArray(data.results)) {
      return data.results.map(normalizeSearchItem);
    }
    if (Array.isArray(data.data)) {
      return data.data.map(normalizeSearchItem);
    }
    if (Array.isArray(data.articles)) {
      return data.articles.map(normalizeSearchItem);
    }
  }

  return [];
};

export const NewsSearchPage: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [query, setQuery] = useState('');

  const [results, setResults] = useState<NewsItem[]>([]);
  const [recentQueries, setRecentQueries] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const interestSeeds = useMemo(() => user?.interests?.slice(0, 6) || [], [user?.interests]);

  const runSearch = async (event?: React.FormEvent<HTMLFormElement>, overrideQuery?: string) => {
    event?.preventDefault();

    const trimmedQuery = (overrideQuery ?? query).trim();
    if (!trimmedQuery) {
      setError('Enter a topic or question to search.');
      return;
    }

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await api.get(API_ENDPOINTS.SEMANTIC_SEARCH, {
        params: {
          title: trimmedQuery,
        },
      });

      const normalized = extractSearchResults(response.data);
      setResults(normalized);

      setRecentQueries((prev) => {
        const existing = prev.filter((q) => q.toLowerCase() !== trimmedQuery.toLowerCase());
        return [trimmedQuery, ...existing].slice(0, 5);
      });
    } catch (err: any) {
      setResults([]);
      setError(err?.message || 'Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };



  const handleQuickQuery = (value: string) => {
    setQuery(value);
    void runSearch(undefined, value);
  };

  const handleOpenResult = (item: NewsItem) => {
    setSelectedNews(item);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedNews(null);
    setIsModalOpen(false);
  };

  return (
    <>
      <NewsDetailModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        newsItem={selectedNews}
        isLoading={false}
      />

      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Navigation />
        <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 }, px: { xs: 2, sm: 3 } }}>
          <Stack spacing={3.5}>
            <Box>
              <Typography variant="h1" sx={{ fontSize: { xs: '28px', md: '34px' }, fontWeight: 700, mb: 1 }}>
                AI-powered semantic search
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Find relevant news articles based on meaning and context.
              </Typography>
            </Box>

            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, md: 3 },
                borderRadius: '16px',
                border: '1px solid',
                borderColor: 'grey.200',
                boxShadow: '0 8px 24px rgba(20, 30, 40, 0.04)',
              }}
            >
              <Stack
                component="form"
                onSubmit={runSearch}
                spacing={2}
              >
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
                  <TextField
                    fullWidth
                    placeholder="Ask about AI in finance, search for company news, or paste text..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search color="primary" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <AutoAwesome />}
                    disabled={loading}
                    sx={{ minWidth: 160, height: 48, fontWeight: 700 }}
                  >
                    {loading ? 'Searching...' : 'Run AI search'}
                  </Button>
                </Stack>

                <Stack direction="row" spacing={1} alignItems="center">
                  <AutoAwesome fontSize="small" color="primary" />
                  <Typography variant="body2" color="text.secondary">
                    Uses vector embeddings for smarter relevance.
                  </Typography>
                </Stack>

                {(interestSeeds.length > 0 || recentQueries.length > 0) && (
                  <>
                    <Divider />
                    <Stack spacing={1.5}>
                      {interestSeeds.length > 0 && (
                        <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
                          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                            Based on your interests:
                          </Typography>
                          {interestSeeds.map((seed) => (
                            <Chip
                              key={seed}
                              label={seed}
                              onClick={() => handleQuickQuery(seed)}
                              icon={<Search />}
                              sx={{ borderRadius: 2 }}
                            />
                          ))}
                        </Stack>
                      )}

                      {recentQueries.length > 0 && (
                        <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
                          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                            <History fontSize="small" />
                            Recent:
                          </Typography>
                          {recentQueries.map((q) => (
                            <Chip
                              key={q}
                              label={q}
                              onClick={() => handleQuickQuery(q)}
                              variant="outlined"
                              sx={{ borderRadius: 2 }}
                            />
                          ))}
                        </Stack>
                      )}
                    </Stack>
                  </>
                )}
              </Stack>
            </Paper>

            {error && (
              <Box sx={{ p: 2, bgcolor: 'error.light', borderRadius: 2, border: '1px solid', borderColor: 'error.main' }}>
                <Typography color="error.main" fontWeight={600}>
                  {error}
                </Typography>
              </Box>
            )}

            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="h6" fontWeight={700}>
                  Results
                </Typography>
                {loading && <CircularProgress size={18} />}
              </Stack>
              <Button
                variant="text"
                size="small"
                startIcon={<Refresh fontSize="small" />}
                onClick={() => runSearch()}
                disabled={loading || !query.trim()}
              >
                Refresh with current query
              </Button>
            </Stack>

            {!loading && hasSearched && results.length === 0 && (
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 2,
                  border: '1px dashed',
                  borderColor: 'grey.300',
                  bgcolor: 'grey.50',
                }}
              >
                <Typography variant="body1" fontWeight={600} gutterBottom>
                  No articles found.
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Try a different query or a more specific topic.
                </Typography>
              </Paper>
            )}

            <Grid container spacing={2}>
              {results.map((item) => (
                <Grid key={item.id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.25,
                      borderRadius: '12px',
                      border: '1px solid',
                      borderColor: 'grey.200',
                      bgcolor: 'background.paper',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1.5,
                    }}
                  >
                    <Stack direction="row" spacing={0.75} flexWrap="wrap">
                      {item.tags?.slice(0, 2).map((tag) => (
                        <Chip
                          key={tag}
                          label={tag}
                          size="small"
                          sx={{ bgcolor: 'primary.light', color: 'primary.main', fontWeight: 600, height: 24 }}
                        />
                      ))}
                      {!item.tags?.length && item.category && (
                        <Chip
                          label={item.category}
                          size="small"
                          sx={{ bgcolor: 'grey.100', color: 'text.primary', fontWeight: 600, height: 24 }}
                        />
                      )}
                    </Stack>

                    <Typography
                      variant="h3"
                      sx={{
                        fontSize: '18px',
                        lineHeight: 1.3,
                        fontWeight: 700,
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {item.title}
                    </Typography>

                    {(item.summary || item.description) && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {item.summary || item.description}
                      </Typography>
                    )}

                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 'auto' }}>
                      <Button
                        onClick={() => handleOpenResult(item)}
                        endIcon={<ArrowForward />}
                        sx={{ textTransform: 'none', fontWeight: 700, px: 0 }}
                      >
                        Open
                      </Button>
                      {item.url && (
                        <IconButton
                          aria-label="Open source"
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          size="small"
                        >
                          <OpenInNew fontSize="small" />
                        </IconButton>
                      )}
                    </Stack>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Stack>
        </Container>
      </Box>
    </>
  );
};

