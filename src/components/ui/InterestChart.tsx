import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography, LinearProgress, Divider, Skeleton } from '@mui/material';
import { BarChart as BarChartIcon } from '@mui/icons-material';
import type { AxiosResponse } from 'axios';
import api, { handleApiResponse } from '../../utils/api';
import { API_ENDPOINTS } from '../../utils/constants';
import type { ApiResponse } from '../../types/api';

type InterestDatum = { label: string; count: number };

const getColorForInterest = (interest: string): string => {
  const colorMap: Record<string, string> = {
    'Backend': '#6366f1',
    'Frontend': '#ec4899',
    'DevOps': '#f97316',
    'AI/ML': '#a855f7',
    'Cloud': '#0ea5e9',
    'Security': '#ef4444',
    'Data': '#22c55e',
    'Mobile': '#3b82f6',
    'Tools': '#6b7280'
  };
  return colorMap[interest] || '#9ca3af';
};

export const InterestChart: React.FC = () => {
  const [data, setData] = useState<InterestDatum[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await api.get<ApiResponse<Record<string, number>>>(API_ENDPOINTS.USER_TAGS);
        const payload = handleApiResponse<Record<string, number>>(
          res as AxiosResponse<ApiResponse<Record<string, number>>>
        );
        if (!active) return;
        const mapped = Object.entries(payload || {}).map(([label, count]) => ({
          label,
          count: Number(count) || 0,
        }));
        setData(mapped);
      } catch (err) {
        if (active) setData([]);
        console.error('Error loading tags', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const { maxArticles, totalArticles } = useMemo(() => {
    const counts = data.map(d => d.count);
    const max = Math.max(...counts, 1);
    const total = counts.reduce((sum, c) => sum + c, 0);
    return { maxArticles: max, totalArticles: total };
  }, [data]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Skeleton variant="text" width="60%" />
        <Skeleton variant="rectangular" height={80} />
        <Skeleton variant="rectangular" height={80} />
      </Box>
    );
  }

  if (data.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
        <BarChartIcon sx={{ fontSize: 48, mb: 2, color: 'text.disabled' }} />
        <Typography>No data available</Typography>
      </Box>
    );
  }

  const isScrollable = data.length > 3; // allow up to 3 tags without scroll
  // Keep roughly three items visible; force scroll when there are more
  const maxListHeight = isScrollable ? 150 : 'none';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" fontWeight="medium">
          Reading Activity
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Articles read this month
        </Typography>
      </Box>
      
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          maxHeight: maxListHeight,
          overflowY: isScrollable ? 'auto' : 'visible',
          pr: isScrollable ? 1 : 0,
          pb: isScrollable ? 0.5 : 0,
          minHeight: 0,
          scrollBehavior: 'smooth',
          WebkitOverflowScrolling: 'touch',
          willChange: isScrollable ? 'scroll-position' : 'auto',
          transform: isScrollable ? 'translateZ(0)' : 'none',
          '&::-webkit-scrollbar': {
            width: 6,
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: 'rgba(0,0,0,0.18)',
            borderRadius: 999,
            transition: 'background-color 0.2s ease',
            '&:hover': {
              backgroundColor: 'rgba(0,0,0,0.25)',
            },
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: 'transparent',
          },
        }}
      >
        {data.map(({ label, count }) => {
          const percentage = (count / maxArticles) * 100;
          
          return (
            <Box key={label} sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" fontWeight="medium">
                  {label}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {count}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={percentage}
                sx={{
                  height: 8,
                  borderRadius: 1,
                  backgroundColor: 'grey.200',
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: getColorForInterest(label),
                  },
                }}
              />
            </Box>
          );
        })}
      </Box>
      
      <Divider />
      
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Total articles read:
        </Typography>
        <Typography variant="body2" fontWeight="semibold">
          {totalArticles}
        </Typography>
      </Box>
    </Box>
  );
};
