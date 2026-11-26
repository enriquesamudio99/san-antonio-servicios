import { ApiSuccessResponse, CreateReviewPayload } from '../types';
import api from './api';

export interface CreateReviewResult {
  review: {
    id: string;
    serviceRequestId: string;
    rating: number;
    comment: string | null;
    createdAt: string;
  };
  providerStats: {
    providerProfileId: string;
    averageRating: number;
    totalReviews: number;
  };
}

export async function createReview(payload: CreateReviewPayload): Promise<CreateReviewResult> {
  const { data } = await api.post<ApiSuccessResponse<CreateReviewResult>>('/reviews', payload);
  return data.data;
}
