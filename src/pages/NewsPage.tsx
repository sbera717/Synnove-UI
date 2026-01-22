import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Paper,
  Chip,
  Stack,
  Button,
  Tabs,
  Tab,
  IconButton,
  CircularProgress,
  TextField,
  InputAdornment,
  Divider,
  Menu,
  MenuItem,
  Slide,
} from '@mui/material';
import {
  ArrowForward,
  Favorite,
  FavoriteBorder,
  MoreVert,
  LocalFireDepartment,
  TrendingUp,
  AccessTime,
  CalendarToday,
  Search,
  AutoAwesome,
  History,
  Refresh,
  OpenInNew,
  BookmarkBorder,
  Bookmark,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { Navigation } from '../components/layout/Navigation';
import { NewsDetailModal } from '../components/modals/NewsDetailModal';
import { WelcomeCarouselModal } from '../components/modals/WelcomeCarouselModal';
import { FirstLoginSetupModal } from '../components/modals/FirstLoginSetupModal';
import { api } from '../utils/api';
import { API_ENDPOINTS } from '../utils/constants';
import { completeFirstLoginSetup, updateUserProfile } from '../store/authSlice';
import { INTEREST_OPTIONS, normalizeInterests } from '../utils/interests';
import type { UserInterest } from '../types/auth';
import ClaudeIcon from '../trending-icons/icons8-claude-96.png';
import CloudIcon from '../trending-icons/icons8-cloud-100.png';
import ReactIcon from '../trending-icons/icons8-react-96.png';
import SpringBootIcon from '../trending-icons/icons8-spring-boot.svg';

export interface NewsItem {
  id?: number | string;
  title: string;
  summary?: string;
  description?: string;
  category?: string;
  tags?: string[];
  publishedAt?: string;
  published_at?: string;
  readTime?: string;
  read_time?: string;
  content?: string;
  detailedContent?: string;
  detailed_content?: string;
  author?: string;
  source?: string;
  whyItMatters?: string;
  why_it_matters?: string;
  context?: string;
  likes?: number;
  upvotes?: number;
  url?: string;
  imageUrl?: string;
  image_url?: string;
  recommendationScore?: number;
  recommendationReason?: string;
  tagRaw?: number;
  recency?: number;
  embedScore?: number;
  newsLiked?: boolean;
  newsSaved?: boolean;
  [key: string]: any;
}

interface TrendingTopic {
  name: string;
  trend: 'up' | 'up-right' | 'neutral';
  change?: string;
  count?: number;
  lift?: number;
}

interface TrendingResponse {
  topTags: Array<{
    tag: string;
    count: number;
    lift: number;
  }>;
  highlights: Array<{
    id: string;
    title: string;
    tag: string;
    tags?: string[];
    summary?: string;
    description?: string;
    content?: string;
    detailedContent?: string;
    whyItMatters?: string;
    why_it_matters?: string;
    publishedAt: string;
    url: string;
    imageUrl?: string;
    image_url?: string;
    newsLiked?: boolean;
    newsSaved?: boolean;
  }>;
}

// Normalize API response to match our NewsItem interface
const normalizeNewsItem = (item: any): NewsItem => {
  const newsData = item.news || item;

  let category = 'General';
  if (newsData.tags && Array.isArray(newsData.tags) && newsData.tags.length > 0) {
    category = newsData.tags[0];
  } else if (newsData.category) {
    category = newsData.category;
  } else if (newsData.topic) {
    category = newsData.topic;
  } else if (newsData.tag) {
    category = newsData.tag;
  }

  return {
    id: newsData.id || item.id || newsData._id || item._id || Math.random().toString(36).substr(2, 9),
    title: newsData.title || newsData.headline || '',
    summary: newsData.summary || newsData.description || newsData.excerpt || '',
    category: category,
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
    newsLiked: newsData.newsLiked ?? item.newsLiked ?? false,
    newsSaved: newsData.newsSaved ?? item.newsSaved ?? false,
    ...newsData,
  };
};

// Fetch news recommendations from API
const fetchNewsItems = async (): Promise<NewsItem[]> => {
  try {
    const response = await api.get(API_ENDPOINTS.PERSONALIZATION_RECOMMENDATIONS);

    let data = response.data;

    if (Array.isArray(data)) {
      return data.map((item, index) => {
        const normalizedItem = normalizeNewsItem(item);
        if (!normalizedItem.id) {
          normalizedItem.id = `news-${index}-${Date.now()}`;
        }
        return normalizedItem;
      });
    }

    if (data && typeof data === 'object' && 'data' in data && Array.isArray(data.data)) {
      return data.data.map((item: any, index: number) => {
        const normalizedItem = normalizeNewsItem(item);
        if (!normalizedItem.id) {
          normalizedItem.id = `news-${index}-${Date.now()}`;
        }
        return normalizedItem;
      });
    }

    if (data && typeof data === 'object' && 'results' in data && Array.isArray(data.results)) {
      return data.results.map((item: any, index: number) => {
        const normalizedItem = normalizeNewsItem(item);
        if (!normalizedItem.id) {
          normalizedItem.id = `news-${index}-${Date.now()}`;
        }
        return normalizedItem;
      });
    }

    if (data && typeof data === 'object' && 'articles' in data && Array.isArray(data.articles)) {
      return data.articles.map((item: any, index: number) => {
        const normalizedItem = normalizeNewsItem(item);
        if (!normalizedItem.id) {
          normalizedItem.id = `news-${index}-${Date.now()}`;
        }
        return normalizedItem;
      });
    }

    return [];
  } catch (error: any) {
    console.error('Failed to fetch news:', error);
    throw error;
  }
};

// Fetch trending data from API
const fetchTrendingData = async (): Promise<{ topics: TrendingTopic[]; highlights: NewsItem[] }> => {
  try {
    const response = await api.get(API_ENDPOINTS.TRENDING);
    const data: TrendingResponse = response.data;

    const topics: TrendingTopic[] = (data.topTags || []).map((tag, index) => ({
      name: tag.tag,
      trend: index === 0 ? 'up' : index === 1 ? 'up-right' : 'neutral',
      change: tag.lift ? `${(tag.lift * 100).toFixed(0)}%` : undefined,
      count: tag.count,
      lift: tag.lift,
    }));

    const highlights: NewsItem[] = (data.highlights || []).map((item) => ({
      id: item.id,
      title: item.title,
      category: (Array.isArray(item.tags) && item.tags[0]) || item.tag || 'General',
      tags: Array.isArray(item.tags)
        ? item.tags.filter(Boolean)
        : item.tag
          ? [item.tag]
          : [],
      publishedAt: item.publishedAt,
      url: item.url,
      imageUrl: item.imageUrl || item.image_url || '',
      summary: item.summary || item.description || item.whyItMatters || item.why_it_matters || '',
      content:
        item.content ||
        item.detailedContent ||
        item.summary ||
        item.description ||
        item.whyItMatters ||
        item.why_it_matters ||
        '',
      detailedContent:
        item.detailedContent ||
        item.content ||
        item.summary ||
        item.description ||
        item.whyItMatters ||
        item.why_it_matters ||
        '',
      readTime: (item as any)?.readTime || (item as any)?.read_time || '5 min read',
      newsLiked: item.newsLiked ?? false,
      newsSaved: item.newsSaved ?? false,
    }));

    return { topics, highlights };
  } catch (error: any) {
    console.error('Failed to fetch trending data:', error);
    return { topics: [], highlights: [] };
  }
};

// Fetch top stories and tag percentages for sidebar cards
const fetchTopNewsAndPercentages = async (): Promise<{ topNews: NewsItem[]; topics: TrendingTopic[] }> => {
  try {
    const response = await api.get(API_ENDPOINTS.TOP_NEWS_AND_PERCENTAGE);
    const data = response.data || {};

    const topNewsResponse: Record<string, Partial<NewsItem>> = data.topNewsResponse || {};
    const trendingTagsPercentage = data.trendingTagsPercentage || {};

    const topNews: NewsItem[] = Object.entries(topNewsResponse).map(([tag, rawItem], index) => {
      const item = (rawItem ?? {}) as Partial<NewsItem> & Record<string, unknown>;
      const incomingTags: string[] = Array.isArray(item.tags) ? item.tags : [];
      const ensuredTags = incomingTags.includes(tag)
        ? [tag, ...incomingTags.filter((t: string) => t !== tag)]
        : [tag, ...incomingTags];

      const normalized = normalizeNewsItem({
        ...(item as Record<string, unknown>),
        tags: ensuredTags,
        category: item.category || tag,
      });

      (normalized as any).topTagName = tag;
      (normalized as any).topTagDisplay = tag;

      if (!normalized.id) {
        normalized.id = item?.id || `top-${tag}-${index}`;
      }

      return normalized;
    });

    const topics: TrendingTopic[] = Object.entries(trendingTagsPercentage).map(([tag, percentage]) => {
      const percentNumber = Number(percentage) || 0;
      return {
        name: tag,
        trend: 'up',
        change: `${percentNumber}%`,
        count: percentNumber,
        lift: percentNumber / 100,
      };
    });

    return { topNews, topics };
  } catch (error) {
    console.error('Failed to fetch top news and percentages:', error);
    return { topNews: [], topics: [] };
  }
};

const getTagStyle = (tag?: string) => {
  const key = (tag || '').toLowerCase();
  const palette: Record<string, { bgcolor: string; color: string }> = {
    'ai/ml': { bgcolor: 'rgba(99,102,241,0.12)', color: '#4f46e5' }, // indigo
    backend: { bgcolor: 'rgba(59,130,246,0.12)', color: '#1d4ed8' }, // blue
    frontend: { bgcolor: 'rgba(16,185,129,0.12)', color: '#0f766e' }, // emerald
    devops: { bgcolor: 'rgba(20,184,166,0.12)', color: '#0d9488' }, // teal
    cloud: { bgcolor: 'rgba(14,165,233,0.12)', color: '#0284c7' }, // sky
    security: { bgcolor: 'rgba(248,113,113,0.12)', color: '#dc2626' }, // red
    data: { bgcolor: 'rgba(139,92,246,0.12)', color: '#7c3aed' }, // violet
    mobile: { bgcolor: 'rgba(249,115,22,0.12)', color: '#c2410c' }, // orange
    tools: { bgcolor: 'rgba(251,191,36,0.14)', color: '#b45309' }, // amber
  };

  return palette[key] || { bgcolor: 'primary.light', color: 'primary.main' };
};

const getTechTheme = (title: string = '', tags: string[] = [], category: string = '') => {
  const text = (title + ' ' + tags.join(' ') + ' ' + category).toLowerCase();
  if (text.includes('react')) return { bgColor: '#061a33', color: '#61dafb' };
  if (text.includes('angular')) return { bgColor: '#1c0b0b', color: '#dd0031' };
  if (text.includes('spring')) return { bgColor: '#0d2a1c', color: '#6db33f' };
  if (text.includes('claude') || text.includes('anthropic')) return { bgColor: '#161618', color: '#d97706' };
  if (text.includes('ai/') || text.includes('ml ') || text.includes('machine learning')) return { bgColor: '#0b1b2b', color: '#4f46e5' };
  if (text.includes('cloud') || text.includes('backend')) return { bgColor: '#0a1929', color: '#0284c7' };
  return null;
};

const isGenericImage = (url?: string) => {
  if (!url) return false;
  const isR2 = url.includes('pub-1752ecc48d044c2e8af5baea6b6e5a3b.r2.dev');
  // Specific instruction: generic images are PNGs, others (logos) are SVGs
  const isPng = url.toLowerCase().endsWith('.png');
  return isR2 && isPng;
};

export const NewsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'forYou' | 'trending' | 'search'>('forYou');
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [trendingNews, setTrendingNews] = useState<NewsItem[]>([]);
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
  const [topStories, setTopStories] = useState<NewsItem[]>([]);
  const [topStoryIndex, setTopStoryIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalLoaderVisible, setIsModalLoaderVisible] = useState(false);
  const animationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const topStoryTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const defaultSearchTriggeredRef = useRef(false);
  const WELCOME_KEY = 'devNewsHasSeenWelcome';
  const [showWelcome, setShowWelcome] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(WELCOME_KEY) !== 'true';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<NewsItem[]>([]);
  const [recentQueries, setRecentQueries] = useState<string[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearchResults, setHasSearchResults] = useState(false);
  const [showFirstLoginSetup, setShowFirstLoginSetup] = useState(false);
  const [heroMenuAnchor, setHeroMenuAnchor] = useState<null | HTMLElement>(null);
  const [listMenuState, setListMenuState] = useState<{ anchor: HTMLElement | null; item: NewsItem | null }>({
    anchor: null,
    item: null,
  });
  const interestSeeds = user?.interests?.slice(0, 6) || [];

  const recordActivity = async (newsId?: string | number, action?: 'up' | 'down' | 'save' | 'open') => {
    if (!newsId || !action) return;
    try {
      await api.post(API_ENDPOINTS.PERSONALIZATION_ACTIVITY, {
        newsId,
        action,
      });

      if (action === 'up') {
        // Find the current item to check if it's already liked
        const currentItem = newsItems.find((item) => item.id === newsId) ||
          trendingNews.find((item) => item.id === newsId) ||
          selectedNews;
        const isCurrentlyLiked = currentItem?.newsLiked ?? false;

        // Call appropriate API based on current state
        if (isCurrentlyLiked) {
          await api.put(API_ENDPOINTS.REMOVE_LIKE_NEWS, null, { params: { id: newsId } });
        } else {
          await api.put(API_ENDPOINTS.SAVE_LIKE_NEWS, null, { params: { id: newsId } });
        }

        // Update local state for immediate UI feedback
        setNewsItems((prev) =>
          prev.map((item) =>
            item.id === newsId ? { ...item, newsLiked: !item.newsLiked } : item
          )
        );
        setTrendingNews((prev) =>
          prev.map((item) =>
            item.id === newsId ? { ...item, newsLiked: !item.newsLiked } : item
          )
        );
        // Update selectedNews if it matches
        setSelectedNews((prev) =>
          prev && prev.id === newsId ? { ...prev, newsLiked: !prev.newsLiked } : prev
        );
      } else if (action === 'save') {
        // Find the current item to check if it's already saved
        const currentItem = newsItems.find((item) => item.id === newsId) ||
          trendingNews.find((item) => item.id === newsId) ||
          selectedNews;
        const isCurrentlySaved = currentItem?.newsSaved ?? false;

        // Call appropriate API based on current state
        if (isCurrentlySaved) {
          await api.put(API_ENDPOINTS.REMOVE_NEWS, null, { params: { id: newsId } });
        } else {
          await api.put(API_ENDPOINTS.SAVE_NEWS, null, { params: { id: newsId } });
        }

        // Update local state for immediate UI feedback
        setNewsItems((prev) =>
          prev.map((item) =>
            item.id === newsId ? { ...item, newsSaved: !item.newsSaved } : item
          )
        );
        setTrendingNews((prev) =>
          prev.map((item) =>
            item.id === newsId ? { ...item, newsSaved: !item.newsSaved } : item
          )
        );
        // Update selectedNews if it matches
        setSelectedNews((prev) =>
          prev && prev.id === newsId ? { ...prev, newsSaved: !prev.newsSaved } : prev
        );
      }
    } catch (err) {
      console.error('Failed to record activity', err);
    }
  };

  useEffect(() => {
    if (user && user.isPreferenceSaved === false && !showWelcome) {
      setShowFirstLoginSetup(true);
    }
  }, [user, showWelcome]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (user?.isPreferenceSaved) {
      localStorage.setItem(WELCOME_KEY, 'true');
      if (showWelcome) {
        setShowWelcome(false);
      }
      if (showFirstLoginSetup) {
        setShowFirstLoginSetup(false);
      }
    }
  }, [user?.isPreferenceSaved, showWelcome, showFirstLoginSetup]);

  const handleFirstLoginSetupComplete = async (data: { avatar?: string; interests: UserInterest[] }) => {
    try {
      const interests = Array.isArray(data.interests) ? data.interests : [];

      await dispatch(completeFirstLoginSetup({
        name: user?.name || '',
        avatar: data.avatar,
        interests,
      })).unwrap();

      if (user) {
        dispatch(updateUserProfile({
          name: user.name,
          avatar: data.avatar || user.avatar || '👨‍💻',
          interests,
          isPreferenceSaved: true,
        }));
      }

      setShowFirstLoginSetup(false);
    } catch (error: unknown) {
      console.error('Failed to complete setup:', error);
      const message = error instanceof Error ? error.message : 'Failed to complete setup. Please try again.';
      alert(message);
    }
  };

  useEffect(() => {
    // Do not hit personalization APIs until preferences are saved
    if (!user || user.isPreferenceSaved === false) {
      setLoading(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [news, trendingData, topData] = await Promise.all([
          fetchNewsItems(),
          fetchTrendingData(),
          fetchTopNewsAndPercentages(),
        ]);

        setNewsItems(news);
        setTrendingNews(trendingData.highlights);
        const topicsToUse = topData.topics.length > 0
          ? topData.topics
          : trendingData.topics;
        setTrendingTopics(topicsToUse.length > 0 ? topicsToUse : [
          { name: 'AI/ML', trend: 'up', change: '22%' },
          { name: 'DevOps', trend: 'up-right' },
          { name: 'Cloud', trend: 'neutral' },
        ]);
        setTopStories(topData.topNews);
      } catch (err: any) {
        console.error('Failed to load news:', err);
        setError(err.message || 'Failed to load news. Please try again later.');
        setNewsItems([]);
        setTrendingNews([]);
        setTrendingTopics([]);
        setTopStories([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user?.id, user?.isPreferenceSaved, user?.interests]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hasSeen = localStorage.getItem(WELCOME_KEY);
      if (hasSeen === 'true') {
        setShowWelcome(false);
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (topStoryTimerRef.current) {
      clearInterval(topStoryTimerRef.current);
      topStoryTimerRef.current = null;
    }

    if (topStories.length > 1) {
      topStoryTimerRef.current = setInterval(() => {
        setTopStoryIndex((prev) => (prev + 1) % topStories.length);
      }, 5000);
    }

    return () => {
      if (topStoryTimerRef.current) {
        clearInterval(topStoryTimerRef.current);
        topStoryTimerRef.current = null;
      }
    };
  }, [topStories.length]);

  useEffect(() => {
    if (topStoryIndex >= topStories.length && topStories.length > 0) {
      setTopStoryIndex(0);
    }
  }, [topStories.length, topStoryIndex]);

  const handleReadMore = (newsItem: NewsItem) => {
    void recordActivity(newsItem.id, 'open');
    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }

    // Ensure the modal always has text to stream (fallback to summary)
    const hydratedNews: NewsItem = {
      ...newsItem,
      summary:
        newsItem.summary ||
        (newsItem as any)?.description ||
        (newsItem as any)?.whyItMatters ||
        (newsItem as any)?.why_it_matters ||
        '',
      content:
        newsItem.content ||
        newsItem.detailedContent ||
        newsItem.summary ||
        (newsItem as any)?.description ||
        (newsItem as any)?.whyItMatters ||
        (newsItem as any)?.why_it_matters ||
        '',
      detailedContent:
        newsItem.detailedContent ||
        newsItem.content ||
        newsItem.summary ||
        (newsItem as any)?.description ||
        (newsItem as any)?.whyItMatters ||
        (newsItem as any)?.why_it_matters ||
        '',
    };

    setSelectedNews(hydratedNews);
    setIsModalOpen(true);
    setIsModalLoaderVisible(true);

    // Show the loader briefly inside the modal before revealing content
    animationTimeoutRef.current = setTimeout(() => {
      setIsModalLoaderVisible(false);
    }, 5000);
  };

  const handleCloseModal = () => {
    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
      animationTimeoutRef.current = null;
    }
    setIsModalLoaderVisible(false);
    setIsModalOpen(false);
    setSelectedNews(null);
  };

  const handleHeroMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setHeroMenuAnchor(event.currentTarget);
  };

  const handleHeroMenuClose = () => {
    setHeroMenuAnchor(null);
  };

  const handleShowLessHero = (newsItem?: NewsItem) => {
    handleHeroMenuClose();
    if (!newsItem) return;
    void recordActivity(newsItem.id, 'down');
    setNewsItems((prev) => prev.filter((item) => item.id !== newsItem.id));
    setTrendingNews((prev) => prev.filter((item) => item.id !== newsItem.id));
  };

  const handleListMenuOpen = (event: React.MouseEvent<HTMLElement>, item: NewsItem) => {
    setListMenuState({ anchor: event.currentTarget, item });
  };

  const handleListMenuClose = () => {
    setListMenuState({ anchor: null, item: null });
  };

  const handleShowLessList = () => {
    const target = listMenuState.item;
    handleListMenuClose();
    if (!target) return;
    void recordActivity(target.id, 'down');
    setNewsItems((prev) => prev.filter((item) => item.id !== target.id));
    setTrendingNews((prev) => prev.filter((item) => item.id !== target.id));
  };

  const forYouNews = user?.interests && Array.isArray(user.interests) && user.interests.length > 0
    ? newsItems.filter(item => {
      const category = (item.category || '').toLowerCase();
      const tags = (item.tags || []).map((tag: string) => tag.toLowerCase());
      const title = (item.title || '').toLowerCase();
      const summary = (item.summary || item.description || '').toLowerCase();

      return user.interests!.some(interest => {
        const interestLower = interest.toLowerCase();
        return category.includes(interestLower) ||
          tags.some((tag: string) => tag.includes(interestLower)) ||
          title.includes(interestLower) ||
          summary.includes(interestLower);
      });
    })
    : newsItems;

  const trendingNewsDisplay = trendingNews.length > 0
    ? trendingNews
    : [...newsItems].sort((a, b) => {
      const aEngagement = (a.likes || 0) + (a.upvotes || 0);
      const bEngagement = (b.likes || 0) + (b.upvotes || 0);
      return bEngagement - aEngagement;
    });

  const displayedNews = activeTab === 'forYou' ? forYouNews : trendingNewsDisplay;
  const heroNews = activeTab === 'forYou' ? displayedNews[0] : null;
  const listNews = activeTab === 'forYou' ? displayedNews.slice(1) : displayedNews;
  const activeTopStory = topStories[topStoryIndex] || heroNews || null;
  const isTrendingScrollable = trendingTopics.length > 3;
  const trendingListMaxHeight = 52 * 3;

  const runSearch = useCallback(async (event?: React.FormEvent<HTMLFormElement>, overrideQuery?: string) => {
    event?.preventDefault();

    const trimmedQuery = (overrideQuery ?? searchQuery).trim();
    if (!trimmedQuery) {
      setSearchError('Enter a topic or question to search.');
      return;
    }

    setSearchLoading(true);
    setSearchError(null);
    setHasSearchResults(true);

    try {
      const response = await api.get(API_ENDPOINTS.SEMANTIC_SEARCH, {
        params: {
          title: trimmedQuery,
        },
      });

      const normalized = extractSearchResults(response.data);
      setSearchResults(normalized);

      setRecentQueries((prev) => {
        const existing = prev.filter((q) => q.toLowerCase() !== trimmedQuery.toLowerCase());
        return [trimmedQuery, ...existing].slice(0, 5);
      });
    } catch (err: any) {
      setSearchResults([]);
      setSearchError(err?.message || 'Search failed. Please try again.');
    } finally {
      setSearchLoading(false);
    }
  }, [searchQuery]);

  const handleQuickQuery = (value: string) => {
    setSearchQuery(value);
    void runSearch(undefined, value);
  };

  useEffect(() => {
    const triggerDefaultSearch = async () => {
      if (activeTab !== 'search') return;
      if (searchLoading || hasSearchResults) return;
      if (defaultSearchTriggeredRef.current) return;
      if (user?.isPreferenceSaved === false) return;
      if (searchQuery.trim()) return;

      let preferences = user?.interests || [];

      if (preferences.length === 0 && user) {
        try {
          const res = await api.get(API_ENDPOINTS.USER_PREFERENCES);
          const fetched = normalizeInterests(res?.data, INTEREST_OPTIONS);
          if (fetched.length > 0) {
            preferences = fetched;
            dispatch(updateUserProfile({ interests: fetched }));
          }
        } catch (err) {
          console.error('Failed to fetch user preferences for AI search', err);
        }
      }

      const defaultQuery = preferences[0];
      if (!defaultQuery) return;

      defaultSearchTriggeredRef.current = true;
      setSearchQuery(defaultQuery);
      await runSearch(undefined, defaultQuery);
    };

    void triggerDefaultSearch();
  }, [activeTab, searchLoading, hasSearchResults, searchQuery, user, dispatch, runSearch]);

  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return '↑';
    if (trend === 'up-right') return '↗';
    return '—';
  };

  const iconPool = [
    { src: ClaudeIcon, alt: 'AI & ML', bgColor: '#0b1b2b' },
    { src: CloudIcon, alt: 'Cloud', bgColor: '#0f2238' },
    { src: ReactIcon, alt: 'React', bgColor: '#0a1c33' },
    { src: SpringBootIcon, alt: 'Spring Boot', bgColor: '#0d2a1c' },
  ];

  const outlinedActionIconSx = {
    color: '#fff',
    '& path': {
      stroke: 'rgba(17,24,39,0.55)',
      strokeWidth: 1.25,
      fill: '#fff',
    },
  };

  const getTrendingCardVisual = (item: NewsItem, idx: number) => {
    const techTheme = getTechTheme(item.title, item.tags, item.category);

    if (item.imageUrl) {
      if (isGenericImage(item.imageUrl)) {
        return { src: item.imageUrl, alt: item.title, bgColor: '#f8fafc' };
      }

      if (techTheme) {
        return {
          src: item.imageUrl,
          alt: item.title,
          bgColor: techTheme.bgColor
        };
      }

      const primaryTag = (item.tags && item.tags[0]) || item.category || 'General';
      const tagStyle = getTagStyle(primaryTag);
      let finalBg = tagStyle.bgcolor;
      if (finalBg === 'rgba(226,232,240,0.8)') finalBg = '#f8fafc';
      if (finalBg === 'primary.light') finalBg = 'rgba(45,108,255,0.06)';

      return {
        src: item.imageUrl,
        alt: item.title,
        bgColor: finalBg
      };
    }

    return iconPool[idx % iconPool.length];
  };

  const handleWelcomeClose = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(WELCOME_KEY, 'true');
    }
    setShowWelcome(false);
  };

  const handleWelcomeGetStarted = () => {
    handleWelcomeClose();
    setShowFirstLoginSetup(true);
  };

  const extractSearchResults = (data: any): NewsItem[] => {
    if (Array.isArray(data)) return data.map(normalizeNewsItem);
    if (data && typeof data === 'object') {
      if (Array.isArray(data.results)) return data.results.map(normalizeNewsItem);
      if (Array.isArray(data.data)) return data.data.map(normalizeNewsItem);
      if (Array.isArray(data.articles)) return data.articles.map(normalizeNewsItem);
    }
    return [];
  };

  if (!user) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Navigation />
        <Container maxWidth="lg" sx={{ py: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <CircularProgress />
          <Typography color="text.secondary">Loading news...</Typography>
        </Container>
      </Box>
    );
  }

  return (
    <>
      <FirstLoginSetupModal
        isOpen={showFirstLoginSetup}
        onComplete={handleFirstLoginSetupComplete}
      />
      <NewsDetailModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        newsItem={selectedNews}
        isLoading={isModalLoaderVisible}
        onLike={() => {
          if (!selectedNews?.id) return;
          void recordActivity(selectedNews.id, 'up');
        }}
        onSave={() => {
          if (!selectedNews?.id) return;
          void recordActivity(selectedNews.id, 'save');
        }}
      />
      <WelcomeCarouselModal
        open={showWelcome}
        onClose={handleWelcomeClose}
        onGetStarted={handleWelcomeGetStarted}
      />

      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Navigation />
        <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 }, px: { xs: 2, sm: 3 } }}>
          {/* Sticky Header Tabs */}
          <Box
            sx={{
              position: 'sticky',
              top: (theme) => {
                const toolbarMinHeight = theme.mixins.toolbar.minHeight;
                const mediaHeight =
                  typeof toolbarMinHeight === 'object' && toolbarMinHeight !== null
                    ? (toolbarMinHeight as Record<string, number | undefined>)['@media (min-width:600px)']
                    : undefined;
                const base = typeof toolbarMinHeight === 'number'
                  ? toolbarMinHeight
                  : mediaHeight ?? 64;
                return base + 8; // stay comfortably under the navbar
              },
              // Keep tabs under the main navigation bar when sticking
              zIndex: (theme) => Math.max(theme.zIndex.appBar - 2, 1),
              bgcolor: 'background.default',
              pb: { xs: 1.5, md: 2 },
              mb: { xs: 1.5, md: 2 },
            }}
          >
            <Box sx={{ borderBottom: 1, borderColor: 'grey.200' }}>
              <Tabs
                value={activeTab}
                onChange={(_, newValue) => setActiveTab(newValue)}
                sx={{
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '15px',
                    minHeight: 48,
                    px: 2,
                    color: 'text.secondary',
                    '&.Mui-selected': {
                      fontWeight: 700,
                      color: 'primary.main',
                    },
                  },
                  '& .MuiTabs-indicator': {
                    height: 2,
                  },
                }}
              >
                <Tab label="For You" value="forYou" />
                <Tab label="Trending" value="trending" />
                <Tab label="AI Search" value="search" icon={<AutoAwesome />} iconPosition="start" />
              </Tabs>
            </Box>
          </Box>

          {activeTab === 'search' ? (
            <Stack
              spacing={3}
              sx={{
                pt: 1.5,
                mt: { xs: 1, md: 1.5 },
                scrollMarginTop: { xs: 120, md: 140 },
              }}
            >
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
                      placeholder="Search any news regarding backend, frontend, AI, and more..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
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
                      startIcon={searchLoading ? <CircularProgress size={18} color="inherit" /> : <AutoAwesome />}
                      disabled={searchLoading}
                      sx={{ minWidth: 160, height: 48, fontWeight: 700 }}
                    >
                      {searchLoading ? 'Searching...' : 'Run AI search'}
                    </Button>
                  </Stack>

                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    <AutoAwesome fontSize="small" color="primary" />
                    <Typography variant="body2" color="text.secondary">
                      Semantic AI search finds relevant news based on meaning and context.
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

              {searchError && (
                <Box sx={{ p: 2, bgcolor: 'error.light', borderRadius: 2, border: '1px solid', borderColor: 'error.main' }}>
                  <Typography color="error.main" fontWeight={600}>
                    {searchError}
                  </Typography>
                </Box>
              )}

              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="h6" fontWeight={700}>
                    Results
                  </Typography>
                  {searchLoading && <CircularProgress size={18} />}
                </Stack>
                <Button
                  variant="text"
                  size="small"
                  startIcon={<Refresh fontSize="small" />}
                  onClick={() => runSearch()}
                  disabled={searchLoading || !searchQuery.trim()}
                >
                  Refresh with current query
                </Button>
              </Stack>

              {!searchLoading && hasSearchResults && searchResults.length === 0 && (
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
                {searchResults.map((item) => (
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
                            sx={{ ...getTagStyle(tag), fontWeight: 600, height: 24 }}
                          />
                        ))}
                        {!item.tags?.length && item.category && (
                          <Chip
                            label={item.category}
                            size="small"
                            sx={{ ...getTagStyle(item.category), fontWeight: 600, height: 24 }}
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
                          onClick={() => handleReadMore(item)}
                          endIcon={<ArrowForward />}
                          sx={{ textTransform: 'none', fontWeight: 700, px: 0 }}
                        >
                          Read More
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
          ) : (
            <Grid container spacing={{ xs: 2, md: 3 }} alignItems="flex-start">
              {/* Main Content - 8 columns (Full width in Trending tab) */}
              <Grid size={{ xs: 12, lg: activeTab === 'trending' ? 12 : 8 }}>
                <Box
                  sx={{
                    maxHeight: { xs: 'calc(100vh - 180px)', sm: 'calc(100vh - 200px)', md: 'calc(100vh - 220px)' },
                    overflowY: 'auto',
                    pr: { md: 1 },
                    pb: 2,
                    pt: { xs: 1, md: 1.5 },
                    scrollbarWidth: 'thin',
                  }}
                >
                  {error && (
                    <Box sx={{ mb: 2, p: 2, bgcolor: 'error.light', borderRadius: 2, border: '1px solid', borderColor: 'error.main' }}>
                      <Typography color="error.main" fontWeight={600} fontSize="14px">
                        {error}
                      </Typography>
                    </Box>
                  )}

                  {displayedNews.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 8 }}>
                      <Typography variant="h6" color="text.secondary" gutterBottom>
                        {error ? 'Failed to load news' : 'No news articles found'}
                      </Typography>
                      {!error && (
                        <Typography variant="body2" color="text.secondary">
                          Try selecting different interests or check back later.
                        </Typography>
                      )}
                    </Box>
                  ) : activeTab === 'trending' ? (
                    // Trending Tab - Fixed Size Cards Grid
                    <Grid container spacing={2} sx={{ width: '100%' }}>
                      {listNews.map((item, index) => {
                        const cardVisual = getTrendingCardVisual(item, index);

                        return (
                          <Grid
                            size={{ xs: 12, sm: 6, md: 4, lg: 3 }}
                            key={item.id}
                            sx={{
                              display: 'flex',
                              height: '300px',
                              minHeight: '300px',
                              maxHeight: '300px',
                            }}
                          >
                            <Paper
                              elevation={0}
                              sx={{
                                p: 0,
                                borderRadius: '12px',
                                border: '1px solid',
                                borderColor: 'grey.200',
                                bgcolor: 'background.paper',
                                width: '100%',
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                position: 'relative',
                                overflow: 'hidden',
                                boxSizing: 'border-box',
                                '&:hover': {
                                  boxShadow: '0 8px 24px rgba(20, 30, 40, 0.08)',
                                  transform: 'translateY(-2px)',
                                  '& .shine-layer': {
                                    left: '150%',
                                    transition: 'left 0.7s ease-in-out',
                                  },
                                  '& img': {
                                    transform: isGenericImage(cardVisual.src) ? 'scale(1.05)' : 'scale(1.12)',
                                  }
                                },
                                transition: 'all 0.2s ease-in-out',
                              }}
                            >
                              {/* Action Icons */}
                              <Box sx={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 0.5, zIndex: 2 }}>
                                <IconButton
                                  size="small"
                                  onClick={() => void recordActivity(item.id, 'up')}
                                  sx={{
                                    ...outlinedActionIconSx,
                                    ...(item.newsLiked ? { bgcolor: 'error.main', color: '#fff' } : {}),
                                    '&:hover': { ...outlinedActionIconSx, bgcolor: 'error.main' },
                                  }}
                                >
                                  {item.newsLiked ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
                                </IconButton>
                                <IconButton
                                  size="small"
                                  onClick={() => void recordActivity(item.id, 'save')}
                                  sx={{
                                    ...outlinedActionIconSx,
                                    ...(item.newsSaved ? { bgcolor: 'primary.main', color: '#fff' } : {}),
                                    '&:hover': { ...outlinedActionIconSx, bgcolor: 'primary.main' },
                                  }}
                                >
                                  {item.newsSaved ? <Bookmark fontSize="small" /> : <BookmarkBorder fontSize="small" />}
                                </IconButton>
                              </Box>

                              {/* Visual Block - about 40% of the card */}
                              <Box
                                sx={{
                                  flexBasis: '40%',
                                  minHeight: '130px',
                                  bgcolor: cardVisual.bgColor,
                                  borderBottom: '1px solid',
                                  borderColor: (getTechTheme(item.title, item.tags, item.category)?.color + '44') || 'rgba(0,0,0,0.04)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  position: 'relative',
                                  overflow: 'hidden',
                                  backgroundImage: item.imageUrl
                                    ? 'none'
                                    : 'radial-gradient(120% 140% at 50% 35%, rgba(255,255,255,0.12), rgba(255,255,255,0))',
                                }}
                              >
                                {cardVisual.src ? (
                                  <Box
                                    component="img"
                                    src={cardVisual.src}
                                    alt={`${cardVisual.alt} icon`}
                                    sx={{
                                      // Generic images (backgrounds) fill the container (cover).
                                      // Logos and specific images are centered and contained with fixed height.
                                      height: isGenericImage(cardVisual.src) ? '100%' : '72px',
                                      width: isGenericImage(cardVisual.src) ? '100%' : 'auto',
                                      maxWidth: isGenericImage(cardVisual.src) ? '100%' : '85%',
                                      maxHeight: isGenericImage(cardVisual.src) ? '100%' : '80%',
                                      objectFit: isGenericImage(cardVisual.src) ? 'cover' : 'contain',
                                      filter: isGenericImage(cardVisual.src) ? 'none' : 'drop-shadow(0 6px 16px rgba(0,0,0,0.15))',
                                      transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                                      zIndex: 1,
                                    }}
                                  />
                                ) : (
                                  <TrendingUp sx={{ color: 'primary.main', fontSize: 42, opacity: 0.6 }} />
                                )}

                                {/* Shine Animation Layer */}
                                <Box
                                  className="shine-layer"
                                  sx={{
                                    position: 'absolute',
                                    top: 0,
                                    left: '-150%',
                                    width: '100%',
                                    height: '100%',
                                    background: 'linear-gradient(120deg, transparent, rgba(255,255,255,0.4), transparent)',
                                    transition: 'none',
                                    zIndex: 2,
                                    pointerEvents: 'none',
                                  }}
                                />

                                {/* Subtle overlay for dynamic images to make them pop */}
                                {item.imageUrl && (
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      inset: 0,
                                      background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.4), transparent 70%)',
                                      pointerEvents: 'none',
                                      zIndex: 0,
                                    }}
                                  />
                                )}
                              </Box>

                              {/* Content */}
                              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 2, pt: 1.4, pb: 1 }}>
                                {/* Tags */}
                                {((Array.isArray(item.tags) && item.tags.length > 0) || item.category) && (
                                  <Stack direction="row" spacing={0.75} sx={{ mb: 1.25 }} flexWrap="wrap">
                                    {Array.isArray(item.tags) && item.tags.length > 0 ? (
                                      item.tags.slice(0, 2).map((tag: string, index: number) => (
                                        <Chip
                                          key={index}
                                          label={tag}
                                          size="small"
                                          sx={{
                                            ...getTagStyle(tag),
                                            fontWeight: 600,
                                            height: '24px',
                                            fontSize: '12px',
                                            borderRadius: '10px',
                                            '& .MuiChip-label': { px: 1.25 },
                                          }}
                                        />
                                      ))
                                    ) : item.category ? (
                                      <Chip
                                        label={item.category}
                                        size="small"
                                        sx={{
                                          ...getTagStyle(item.category),
                                          fontWeight: 600,
                                          height: '24px',
                                          fontSize: '12px',
                                          borderRadius: '10px',
                                          '& .MuiChip-label': { px: 1.25 },
                                        }}
                                      />
                                    ) : null}
                                  </Stack>
                                )}

                                {/* Title */}
                                <Box sx={{ mb: 0.4, pr: 3, overflow: 'hidden' }}>
                                  <Typography
                                    variant="h3"
                                    sx={{
                                      fontSize: '19px',
                                      lineHeight: 1.2,
                                      fontWeight: 600,
                                      color: 'text.primary',
                                      display: '-webkit-box',
                                      WebkitLineClamp: 2,
                                      WebkitBoxOrient: 'vertical',
                                      overflow: 'hidden',
                                    }}
                                  >
                                    {item.title}
                                  </Typography>
                                </Box>

                                {/* Metadata - Date and Read Time */}
                                <Box sx={{ mt: 0.05, mb: 0.2, display: 'flex', alignItems: 'center', gap: 0.55, flexWrap: 'wrap' }}>
                                  {item.publishedAt && (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                      <CalendarToday sx={{ fontSize: '14px', color: 'text.disabled' }} />
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          fontSize: '12px',
                                          color: 'text.secondary',
                                        }}
                                      >
                                        {new Date(item.publishedAt).toLocaleDateString('en-US', {
                                          month: 'short',
                                          day: 'numeric',
                                          year: 'numeric'
                                        })}
                                      </Typography>
                                    </Box>
                                  )}
                                  {(item.readTime || item.read_time) && (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                      <AccessTime sx={{ fontSize: '14px', color: 'text.disabled' }} />
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          fontSize: '12px',
                                          color: 'text.secondary',
                                        }}
                                      >
                                        {item.readTime || item.read_time}
                                      </Typography>
                                    </Box>
                                  )}
                                </Box>

                                {/* Read More CTA */}
                                <Box sx={{ mt: 0.6, flexShrink: 0 }}>
                                  <Button
                                    onClick={() => handleReadMore(item)}
                                    endIcon={<ArrowForward />}
                                    sx={{
                                      textTransform: 'none',
                                      color: 'primary.main',
                                      fontWeight: 600,
                                      px: 0,
                                      fontSize: '14px',
                                      alignSelf: 'flex-start',
                                      '&:hover': {
                                        bgcolor: 'transparent',
                                        textDecoration: 'underline',
                                        '& .MuiButton-endIcon': { transform: 'translateX(4px)' },
                                      },
                                      '& .MuiButton-endIcon': { transition: 'transform 0.2s', fontSize: '16px' },
                                      '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: '2px' },
                                    }}
                                  >
                                    Read More
                                  </Button>
                                </Box>
                              </Box>
                            </Paper>
                          </Grid>
                        );
                      })}
                    </Grid>
                  ) : (
                    <Stack spacing={3}>
                      {/* Hero Card - First Item (Only for For You tab) */}
                      {heroNews && (
                        <Paper
                          elevation={0}
                          sx={{
                            p: { xs: 3, md: 5 },
                            borderRadius: '16px',
                            border: '1px solid',
                            borderColor: 'grey.200',
                            bgcolor: 'background.paper',
                            maxWidth: '100%',
                            position: 'relative',
                            '&:hover': {
                              boxShadow: '0 8px 24px rgba(20, 30, 40, 0.08)',
                              transform: 'translateY(-2px)',
                            },
                            transition: 'all 0.2s ease-in-out',
                          }}
                        >
                          {/* Action Icons */}
                          <Box sx={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 0.5 }}>
                            <IconButton
                              size="small"
                              onClick={() => {
                                void recordActivity(heroNews.id, 'up');
                              }}
                              sx={{
                                ...outlinedActionIconSx,
                                ...(heroNews.newsLiked ? { bgcolor: 'error.main', color: '#fff' } : {}),
                                '&:hover': { ...outlinedActionIconSx, bgcolor: 'error.main' },
                              }}
                            >
                              {heroNews.newsLiked ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={() => {
                                void recordActivity(heroNews.id, 'save');
                              }}
                              sx={{
                                ...outlinedActionIconSx,
                                ...(heroNews.newsSaved ? { bgcolor: 'primary.main', color: '#fff' } : {}),
                                '&:hover': { ...outlinedActionIconSx, bgcolor: 'primary.main' },
                              }}
                            >
                              {heroNews.newsSaved ? <Bookmark fontSize="small" /> : <BookmarkBorder fontSize="small" />}
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={handleHeroMenuOpen}
                              sx={{ color: 'text.secondary', '&:hover': { bgcolor: 'grey.100' } }}
                            >
                              <MoreVert fontSize="small" />
                            </IconButton>
                            <Menu
                              anchorEl={heroMenuAnchor}
                              open={Boolean(heroMenuAnchor)}
                              onClose={handleHeroMenuClose}
                              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                            >
                              <MenuItem
                                onClick={() => handleShowLessHero(heroNews)}
                                sx={{ py: 0.10 }}
                              >
                                Not interested 👎
                              </MenuItem>
                            </Menu>
                          </Box>

                          {/* Tags */}
                          {((Array.isArray(heroNews.tags) && heroNews.tags.length > 0) || heroNews.category) && (
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }} flexWrap="wrap">
                              {Array.isArray(heroNews.tags) && heroNews.tags.length > 0 ? (
                                heroNews.tags.slice(0, 3).map((tag: string, index: number) => (
                                  <Chip
                                    key={index}
                                    label={tag}
                                    size="small"
                                    sx={{
                                      ...getTagStyle(tag),
                                      fontWeight: 600,
                                      height: '24px',
                                      fontSize: '12px',
                                      borderRadius: '10px',
                                      '& .MuiChip-label': { px: 1.5 },
                                    }}
                                  />
                                ))
                              ) : heroNews.category ? (
                                <Chip
                                  label={heroNews.category}
                                  size="small"
                                  sx={{
                                    ...getTagStyle(heroNews.category),
                                    fontWeight: 600,
                                    height: '24px',
                                    fontSize: '12px',
                                    borderRadius: '10px',
                                    '& .MuiChip-label': { px: 1.5 },
                                  }}
                                />
                              ) : null}
                            </Stack>
                          )}

                          {/* Hero Headline */}
                          <Typography
                            variant="h1"
                            sx={{
                              mb: 2,
                              pr: { xs: 0, sm: 8 },
                              fontSize: { xs: '28px', md: '36px' },
                              lineHeight: 1.2,
                              fontWeight: 700,
                              color: 'text.primary',
                              letterSpacing: '-0.02em',
                            }}
                          >
                            {heroNews.title}
                          </Typography>

                          {/* Hero Summary */}
                          {(heroNews.summary || heroNews.description) && (
                            <Typography
                              variant="body1"
                              color="text.secondary"
                              sx={{
                                mb: 3,
                                pr: { xs: 0, sm: 8 },
                                fontSize: '16px',
                                lineHeight: 1.6,
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {heroNews.summary || heroNews.description}
                            </Typography>
                          )}

                          {/* Why it matters - Inline Callout */}
                          {(heroNews.whyItMatters || heroNews.why_it_matters) && (
                            <Box
                              sx={{
                                mb: 3,
                                pr: { xs: 0, sm: 8 },
                                p: 2,
                                bgcolor: 'grey.50',
                                borderRadius: '8px',
                                borderLeft: '3px solid',
                                borderColor: 'primary.main',
                              }}
                            >
                              <Typography variant="body2" fontWeight={700} sx={{ color: 'text.primary', mb: 0.5, fontSize: '14px' }}>
                                Why it matters:
                              </Typography>
                              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '14px', lineHeight: 1.5 }}>
                                {heroNews.whyItMatters || heroNews.why_it_matters}
                              </Typography>
                            </Box>
                          )}

                          {/* Read More CTA */}
                          <Button
                            onClick={() => handleReadMore(heroNews)}
                            endIcon={<ArrowForward />}
                            sx={{
                              textTransform: 'none',
                              color: 'primary.main',
                              fontWeight: 600,
                              px: 0,
                              fontSize: '15px',
                              '&:hover': {
                                bgcolor: 'transparent',
                                textDecoration: 'underline',
                                '& .MuiButton-endIcon': { transform: 'translateX(4px)' },
                              },
                              '& .MuiButton-endIcon': { transition: 'transform 0.2s' },
                              '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: '2px' },
                            }}
                          >
                            Read More
                          </Button>
                        </Paper>
                      )}

                      {/* Compact List Cards - Grid Layout */}
                      {listNews.length > 0 && (
                        <Grid container spacing={2}>
                          {listNews.map((item) => (
                            <Grid size={{ xs: 12, sm: 6 }} key={item.id}>
                              <Paper
                                elevation={0}
                                sx={{
                                  p: 2.5,
                                  borderRadius: '12px',
                                  border: '1px solid',
                                  borderColor: 'grey.200',
                                  bgcolor: 'background.paper',
                                  height: '100%',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  position: 'relative',
                                  '&:hover': {
                                    boxShadow: '0 8px 24px rgba(20, 30, 40, 0.08)',
                                    transform: 'translateY(-2px)',
                                  },
                                  transition: 'all 0.2s ease-in-out',
                                }}
                              >
                                {/* Action Icons */}
                                <Box sx={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 0.5 }}>
                                  <IconButton
                                    size="small"
                                    onClick={() => void recordActivity(item.id, 'up')}
                                    sx={{
                                      ...outlinedActionIconSx,
                                      ...(item.newsLiked ? { bgcolor: 'error.main', color: '#fff' } : {}),
                                      '&:hover': { ...outlinedActionIconSx, bgcolor: 'error.main' },
                                    }}
                                  >
                                    {item.newsLiked ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    onClick={() => void recordActivity(item.id, 'save')}
                                    sx={{
                                      ...outlinedActionIconSx,
                                      ...(item.newsSaved ? { bgcolor: 'primary.main', color: '#fff' } : {}),
                                      '&:hover': { ...outlinedActionIconSx, bgcolor: 'primary.main' },
                                    }}
                                  >
                                    {item.newsSaved ? <Bookmark fontSize="small" /> : <BookmarkBorder fontSize="small" />}
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    onClick={(event) => handleListMenuOpen(event, item)}
                                    sx={{ color: 'text.secondary', '&:hover': { bgcolor: 'grey.100' } }}
                                  >
                                    <MoreVert fontSize="small" />
                                  </IconButton>
                                  <Menu
                                    anchorEl={listMenuState.anchor}
                                    open={Boolean(listMenuState.anchor) && listMenuState.item?.id === item.id}
                                    onClose={handleListMenuClose}
                                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                                  >
                                    <MenuItem
                                      onClick={handleShowLessList}
                                      sx={{ py: 0.10 }}
                                    >
                                      Not interested 👎
                                    </MenuItem>
                                  </Menu>
                                </Box>

                                {/* Tags */}
                                {((Array.isArray(item.tags) && item.tags.length > 0) || item.category) && (
                                  <Stack direction="row" spacing={0.75} sx={{ mb: 1.5 }} flexWrap="wrap">
                                    {Array.isArray(item.tags) && item.tags.length > 0 ? (
                                      item.tags.slice(0, 2).map((tag: string, index: number) => (
                                        <Chip
                                          key={index}
                                          label={tag}
                                          size="small"
                                          sx={{
                                            ...getTagStyle(tag),
                                            fontWeight: 600,
                                            height: '24px',
                                            fontSize: '12px',
                                            borderRadius: '10px',
                                            '& .MuiChip-label': { px: 1.25 },
                                          }}
                                        />
                                      ))
                                    ) : item.category ? (
                                      <Chip
                                        label={item.category}
                                        size="small"
                                        sx={{
                                          ...getTagStyle(item.category),
                                          fontWeight: 600,
                                          height: '24px',
                                          fontSize: '12px',
                                          borderRadius: '10px',
                                          '& .MuiChip-label': { px: 1.25 },
                                        }}
                                      />
                                    ) : null}
                                  </Stack>
                                )}

                                {/* Title */}
                                <Typography
                                  variant="h3"
                                  sx={{
                                    mb: 1.5,
                                    pr: 6,
                                    fontSize: '20px',
                                    lineHeight: 1.2,
                                    fontWeight: 600,
                                    color: 'text.primary',
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                  }}
                                >
                                  {item.title}
                                </Typography>

                                {/* Summary - One Line */}
                                {(item.summary || item.description) && (
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{
                                      mb: 2,
                                      fontSize: '14px',
                                      lineHeight: 1.5,
                                      display: '-webkit-box',
                                      WebkitLineClamp: 2,
                                      WebkitBoxOrient: 'vertical',
                                      overflow: 'hidden',
                                      flexGrow: 1,
                                    }}
                                  >
                                    {item.summary || item.description}
                                  </Typography>
                                )}

                                {/* Read More CTA */}
                                <Button
                                  onClick={() => handleReadMore(item)}
                                  endIcon={<ArrowForward />}
                                  sx={{
                                    textTransform: 'none',
                                    color: 'primary.main',
                                    fontWeight: 600,
                                    px: 0,
                                    fontSize: '14px',
                                    alignSelf: 'flex-start',
                                    '&:hover': {
                                      bgcolor: 'transparent',
                                      textDecoration: 'underline',
                                      '& .MuiButton-endIcon': { transform: 'translateX(4px)' },
                                    },
                                    '& .MuiButton-endIcon': { transition: 'transform 0.2s', fontSize: '16px' },
                                    '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: '2px' },
                                  }}
                                >
                                  Read More
                                </Button>
                              </Paper>
                            </Grid>
                          ))}
                        </Grid>
                      )}
                    </Stack>
                  )}
                </Box>
              </Grid>

              {/* Sidebar - 4 columns (Hidden in Trending tab) */}
              {activeTab === 'forYou' && (
                <Grid
                  size={{ xs: 12, lg: 4 }}
                  sx={{
                    position: 'sticky',
                    top: { xs: 180, sm: 190, md: 200 },
                    height: 'fit-content',
                  }}
                >
                  <Stack spacing={2} sx={{ width: '100%' }}>
                    {/* Trending Topics - Compact */}
                    <Slide in mountOnEnter unmountOnExit direction="up" timeout={350} key={trendingTopics.map((t) => t.name).join('|')}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 3,
                          borderRadius: '14px',
                          border: '1px solid',
                          borderColor: 'grey.200',
                          bgcolor: 'background.paper',
                          width: '100%',
                          boxShadow: '0 10px 30px rgba(15,23,42,0.08)',
                          transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: '0 16px 36px rgba(15,23,42,0.12)',
                          },
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                          <LocalFireDepartment sx={{ color: 'primary.main', fontSize: 18 }} />
                          <Typography variant="h6" fontWeight={700} sx={{ fontSize: '16px' }}>
                            Trending Topics
                          </Typography>
                        </Stack>
                        <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block', fontSize: '12px' }}>
                          (last 7 days)
                        </Typography>
                        <Stack
                          spacing={1.5}
                          sx={{
                            maxHeight: isTrendingScrollable ? `${trendingListMaxHeight}px` : 'none',
                            overflowY: isTrendingScrollable ? 'auto' : 'visible',
                            pr: isTrendingScrollable ? 0.5 : 0,
                          }}
                        >
                          {trendingTopics.length === 0 && (
                            <Typography variant="body2" color="text.secondary">
                              No trending topics available right now.
                            </Typography>
                          )}
                          {trendingTopics.map((topic) => (
                            <Box key={topic.name} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 0.5 }}>
                              <Stack direction="row" alignItems="center" spacing={1.25}>
                                <Typography variant="body2" sx={{ fontSize: '14px', fontWeight: 600, color: 'text.primary', minWidth: 16 }}>
                                  {getTrendIcon(topic.trend)}
                                </Typography>
                                <Typography variant="body2" fontWeight={600} sx={{ fontSize: '14px' }}>
                                  {topic.name}
                                </Typography>
                                {topic.change && (
                                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '12px' }}>
                                    {topic.change}
                                  </Typography>
                                )}
                              </Stack>
                            </Box>
                          ))}
                        </Stack>
                      </Paper>
                    </Slide>

                    {/* Top Story - Compact */}
                    {activeTopStory && (
                      <Slide in key={activeTopStory.id} direction="up" mountOnEnter unmountOnExit timeout={450}>
                        <Paper
                          elevation={0}
                          role="button"
                          onClick={() => handleReadMore(activeTopStory)}
                          sx={{
                            p: 2.5,
                            borderRadius: '14px',
                            border: '1px solid',
                            borderColor: 'grey.200',
                            bgcolor: 'background.paper',
                            width: '100%',
                            height: { xs: 280, sm: 300, md: 300 },
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1.1,
                            boxShadow: '0 10px 28px rgba(15,23,42,0.1)',
                            transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                            textAlign: 'left',
                            cursor: 'pointer',
                            '&:hover': {
                              transform: 'translateY(-2px)',
                              boxShadow: '0 16px 38px rgba(15,23,42,0.14)',
                            },
                            '&:focus-visible': {
                              outline: '2px solid',
                              outlineColor: 'primary.main',
                              outlineOffset: '2px',
                            },
                          }}
                        >
                          <Typography
                            variant="body2"
                            fontWeight={800}
                            sx={{
                              mb: 1,
                              fontSize: '14px',
                              letterSpacing: '0.01em',
                              textShadow: '0 0 10px rgba(59,130,246,0.5)',
                              color: 'text.primary',
                            }}
                          >
                            Top story in {(activeTopStory as any).topTagDisplay || (activeTopStory as any).topTagName || activeTopStory.category || activeTopStory.tags?.[0] || 'Tech'}
                          </Typography>
                          <Box
                            sx={{
                              bgcolor: 'grey.100',
                              borderRadius: '12px',
                              px: 1.7,
                              py: 1.05,
                              mb: 1,
                              minHeight: 56,
                              maxHeight: 64,
                              display: 'flex',
                              alignItems: 'center',
                              overflow: 'hidden',
                            }}
                          >
                            <Typography
                              variant="body2"
                              fontWeight={700}
                              sx={{
                                fontSize: '14px',
                                lineHeight: 1.35,
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                textAlign: 'left',
                              }}
                            >
                              {activeTopStory.title}
                            </Typography>
                          </Box>

                          {(activeTopStory.whyItMatters || activeTopStory.why_it_matters) && (
                            <Box
                              sx={{
                                mt: 1.4,
                                p: 1.75,
                                borderRadius: '12px',
                                bgcolor: 'grey.50',
                                border: '1px solid',
                                borderColor: 'grey.200',
                                borderLeft: '4px solid',
                                borderLeftColor: 'primary.main',
                                maxHeight: 132,
                                overflowY: 'auto',
                              }}
                            >
                              <Typography variant="body2" fontWeight={700} sx={{ mb: 0.6, fontSize: '13px', letterSpacing: '0.01em' }}>
                                Why it matters
                              </Typography>
                              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '13px', lineHeight: 1.5 }}>
                                {activeTopStory.whyItMatters || activeTopStory.why_it_matters}
                              </Typography>
                            </Box>
                          )}
                        </Paper>
                      </Slide>
                    )}
                  </Stack>
                </Grid>
              )}
            </Grid>
          )}
        </Container>
      </Box>
    </>
  );
};
