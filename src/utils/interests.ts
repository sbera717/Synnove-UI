import type { UserInterest } from '../types/auth';

export const INTEREST_OPTIONS: UserInterest[] = [
  'Backend',
  'Frontend',
  'DevOps',
  'AI/ML',
  'Cloud',
  'Security',
  'Data',
  'Mobile',
  'Tools',
];

/**
 * Attempts to normalize various backend preference payload shapes into a clean, unique list of UserInterest values.
 * Accepts arrays, sets, or comma-separated strings and looks across common nesting keys.
 */
export const normalizeInterests = (
  value: unknown,
  allowedInterests: readonly UserInterest[] = INTEREST_OPTIONS,
): UserInterest[] => {
  const isValidInterest = (interest: any): interest is UserInterest =>
    allowedInterests.length === 0 || allowedInterests.includes(interest as UserInterest);

  const normalizeString = (value: string): UserInterest | null => {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const direct = allowedInterests.find((option) => option === trimmed);
    if (direct) return direct;
    const lower = trimmed.toLowerCase();
    const ciMatch = allowedInterests.find((option) => option.toLowerCase() === lower);
    return ciMatch || null;
  };

  const pickFromObject = (obj: Record<string, any>): UserInterest | null => {
    const maybeValue =
      obj?.interest ??
      obj?.preference ??
      obj?.name ??
      obj?.label ??
      obj?.value ??
      obj?.tag ??
      obj?.title;
    if (typeof maybeValue === 'string') {
      return normalizeString(maybeValue);
    }
    return null;
  };

  const toList = (candidate: any): UserInterest[] => {
    if (!candidate) return [];

    if (candidate instanceof Set) {
      return toList(Array.from(candidate));
    }

    if (typeof candidate === 'string') {
      const parts = candidate
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean);
      return toList(parts);
    }

    if (!Array.isArray(candidate)) return [];

    const unique = new Set<UserInterest>();
    candidate.forEach((item) => {
      if (typeof item === 'string') {
        const normalized = normalizeString(item);
        if (normalized) {
          unique.add(normalized);
          return;
        }
      }
      if (typeof item === 'object' && item !== null) {
        const normalized = pickFromObject(item);
        if (normalized) {
          unique.add(normalized);
          return;
        }
      }
      if (isValidInterest(item)) {
        unique.add(item as UserInterest);
      }
    });
    return Array.from(unique);
  };

  const source = value as Record<string, any>;

  const candidates = [
    source,
    source?.preferences,
    source?.preference,
    source?.userPrefernceList, // handle backend typo
    source?.selectedPreferences,
    source?.tags,
    source?.preferenceResponse,
    source?.userPreferenceResponse,
    source?.userPreferences,
    source?.data,
    source?.data?.preferences,
    source?.data?.preference,
    source?.data?.selectedPreferences,
    source?.data?.preferenceResponse,
    source?.data?.userPreferenceResponse,
    source?.data?.userPreferences,
    source?.data?.userPreferenceResponse?.preferences,
    source?.data?.userPreferenceResponse?.selectedPreferences,
    source?.data?.userPreferenceResponse?.preferenceResponse,
  ];

  for (const candidate of candidates) {
    const parsed = toList(candidate);
    if (parsed.length) return parsed;
  }

  return [];
};

