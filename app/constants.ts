import { Review, SortByKey } from './page';

export const INITIAL_REVIEWS = [
  {
    id: 1,
    name: 'John Doe',
    rating: 5,
    text: 'Excellent product! Highly recommend.',
    timestamp: Date.now() - 86400000, // 1 day ago
  },
  {
    id: 2,
    name: 'Jane Smith',
    rating: 4,
    text: 'Good quality, fast shipping.',
    timestamp: Date.now() - 172800000, // 2 days ago
  },
  {
    id: 3,
    name: 'Bob Johnson',
    rating: 3,
    text: 'Average. Could be better.',
    timestamp: Date.now() - 259200000, // 3 days ago
  },
];

// Average rating
export const avgRating = (reviews: Review[]) =>
  reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

// Rating breakdown
export const breakdown = (reviews: Review[]) =>
  [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((r) => r.rating === stars).length,
    percentage:
      (reviews.filter((r) => r.rating === stars).length / reviews.length) * 100,
  }));

// Sort
export const sorted = (reviews: Review[], sortBy: SortByKey) => {
  if (sortBy === 'none') return [...reviews];
  return [...reviews].sort((a, b) =>
    sortBy === 'recent' ? b.timestamp - a.timestamp : b.rating - a.rating
  );
};

// Time ago
export const timeAgo = (timestamp: number) => {
  const days = Math.floor((Date.now() - timestamp) / 86400000);
  return days === 0 ? 'Today' : days === 1 ? '1 day ago' : `${days} days ago`;
};

export const canSubmit = (name: string, reviewText: string, rating: number) =>
  name.trim().length > 0 && reviewText.trim().length > 0 && rating > 0;
