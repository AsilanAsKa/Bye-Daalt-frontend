import { apiData, json } from './client';
import type { CreateReviewInput, ReviewWithAuthor, UpdateReviewInput } from './types';

/** `POST /reviews` — APPROVED хүсэлтийн дараа нэг удаа. Давхар бол 409. */
export const createReview = (input: CreateReviewInput) =>
  apiData<ReviewWithAuthor>('/reviews', { method: 'POST', body: json(input) });

/** `PATCH /reviews/:id` — зөвхөн өөрийн үнэлгээ. */
export const updateReview = (id: number, input: UpdateReviewInput) =>
  apiData<ReviewWithAuthor>(`/reviews/${id}`, { method: 'PATCH', body: json(input) });

// Хэрэглэгчийн авсан үнэлгээ: `users.getUserReviews`.
