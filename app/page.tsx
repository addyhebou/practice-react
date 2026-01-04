'use client';
/**
 * Your Challenge: Star Rating Component with Review System
Time Limit: 30 minutes SHARP
Scenario: Build a product review system where users can rate and write reviews.

Requirements:
Must Complete (All or Nothing):

Star Rating Input

5 clickable stars
Hover preview (show what rating you'd give)
Click to set rating
Shows current rating (filled stars)
Can change rating after clicking


Review Form

Name input (required) // ✅12 min
Review text textarea (required, max 500 chars) // ✅12 min
Star rating selector (required, 1-5) // ✅13 min
Submit button // ✅17 min
Validation: can't submit if any field empty or rating = 0 // ✅17 min


Reviews List

Display all submitted reviews // ✅20 min
Show: name, rating (stars), review text, timestamp // ✅20 min
Sort by: "Most Recent" or "Highest Rated" // ✅26 min
Show average rating at top // ✅34 min


Statistics

Total reviews count  // ✅34 min
Average rating (e.g., "4.2 / 5.0")  // ✅34 min
Rating breakdown (e.g., "5 stars: 3 reviews, 4 stars: 2 reviews...")  // ✅34 min



┌─────────────────────────────────────────────┐
│  PRODUCT REVIEWS                            │
│                                             │
│  Average Rating: ★★★★☆ 4.0 / 5.0 (3 reviews)│
│                                             │
│  ★★★★★ (1)  ████████░░ 33%                 │
│  ★★★★☆ (1)  ████████░░ 33%                 │
│  ★★★☆☆ (1)  ████████░░ 33%                 │
│  ★★☆☆☆ (0)  ░░░░░░░░░░  0%                 │
│  ★☆☆☆☆ (0)  ░░░░░░░░░░  0%                 │
├─────────────────────────────────────────────┤
│  WRITE A REVIEW                             │
│                                             │
│  Your Rating: ★★★☆☆ (hover to preview)     │
│                                             │
│  Name: [___________________________]        │
│                                             │
│  Review:                                    │
│  [_______________________________]          │
│  [_______________________________]          │
│  [_______________________________]          │
│  0/500 characters                           │
│                                             │
│  [Submit Review]                            │
├─────────────────────────────────────────────┤
│  Sort by: [Most Recent ▼]                  │
│                                             │
│  ★★★★★  John Doe          1 day ago        │
│  "Excellent product! Highly recommend."     │
│  ───────────────────────────────────────    │
│  ★★★★☆  Jane Smith        2 days ago       │
│  "Good quality, fast shipping."             │
│  ───────────────────────────────────────    │
│  ★★★☆☆  Bob Johnson       3 days ago       │
│  "Average. Could be better."                │
└─────────────────────────────────────────────┘
 */

import React, { useState } from 'react';
import {
  avgRating,
  breakdown,
  canSubmit,
  INITIAL_REVIEWS,
  sorted,
  timeAgo,
} from './constants';

const StarRating = ({
  rating,
  onRate,
  hoverable = false,
}: {
  rating: number;
  onRate?: (rating: number) => void;
  hoverable?: boolean;
}) => {
  const [hover, setHover] = useState(0);

  return (
    <div style={{ display: 'flex', gap: '5px' }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          style={{
            cursor: hoverable ? 'pointer' : 'default',
            fontSize: '24px',
          }}
          onMouseEnter={() => hoverable && setHover(star)}
          onMouseLeave={() => hoverable && setHover(0)}
          onClick={() => onRate?.(star)}
        >
          {star <= (hover || rating) ? '★' : '☆'}
        </span>
      ))}
    </div>
  );
};

export interface Review {
  id: number;
  name: string;
  rating: number; // 1-5
  text: string;
  timestamp: number;
}

export type SortByKey = 'recent' | 'rated' | 'none';

export default function Home() {
  const [name, setName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [starRating, setStarRating] = useState(0);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [sortBy, setSortBy] = useState<SortByKey>('none');

  const handleChangeName = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
  };
  const handleChangeReviewText = (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setReviewText(e.target.value);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit(name, reviewText, starRating))
      throw new Error('Cannot submit');
    const newReview: Review = {
      id: Date.now(),
      name,
      text: reviewText,
      timestamp: Date.now(),
      rating: starRating,
    };
    setReviews([...reviews, newReview]);
    // Reset state
    setName('');
    setReviewText('');
    setStarRating(0);
  };

  const handleSetStarRating = (rating: number) => {
    setStarRating(rating);
  };

  const handleChangeSortBy = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value as SortByKey);
  };

  const sortedReviews = sorted(reviews, sortBy);
  const averageRating = avgRating(reviews);
  const breakdownMap = breakdown(reviews);

  return (
    <div>
      <h1>Product Reviews</h1>
      <p>Average Rating:</p>
      <StarRating rating={averageRating} />
      <p>
        {averageRating} / 5.0 ({reviews.length} reviews)
      </p>
      {breakdownMap.map((breakdown) => {
        return (
          <div>
            <StarRating rating={breakdown.stars} />
            <p>({breakdown.count})</p>
            <p>{breakdown.percentage.toFixed(0)}%</p>
          </div>
        );
      })}
      <h1>Write a Review</h1>
      <p>Your Rating: </p>
      <form onSubmit={handleSubmitReview}>
        <StarRating
          rating={starRating}
          hoverable
          onRate={handleSetStarRating}
        />
        <input
          value={name}
          placeholder="Your name"
          onChange={handleChangeName}
        />
        <textarea
          value={reviewText}
          placeholder="Enter your review"
          onChange={handleChangeReviewText}
          maxLength={500}
        />
        <p>{reviewText.length}/500 characters</p>
        <button type="submit">Submit Review</button>
      </form>
      <select onChange={handleChangeSortBy}>
        <option value="recent">Most Recent</option>
        <option value="rated">Most Rated</option>
        <option value="none">None</option>
      </select>
      {sortedReviews.map((review) => {
        return (
          <li style={{ display: 'flex', flexDirection: 'row', gap: '20px' }}>
            <StarRating rating={review.rating} />
            <p>{review.name}</p>
            <p>{timeAgo(review.timestamp)}</p>
            <p>"{review.text}"</p>
          </li>
        );
      })}
    </div>
  );
}
