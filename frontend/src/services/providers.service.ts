import {
  ApiSuccessResponse,
  Pagination,
  ProviderDetail,
  ProviderListItem,
  ProviderServiceItem,
  UpdateProviderProfilePayload,
  UpsertProviderServicePayload,
} from '../types';
import api from './api';

export interface ProviderSearchParams {
  neighborhoodId?: string;
  categorySlug?: string;
  minRating?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ProviderSearchResult {
  providers: ProviderListItem[];
  pagination: Pagination;
}

export async function searchProviders(
  params: ProviderSearchParams,
): Promise<ProviderSearchResult> {
  const cleanParams: Record<string, string | number> = {};

  if (params.neighborhoodId) cleanParams.neighborhoodId = params.neighborhoodId;
  if (params.categorySlug) cleanParams.categorySlug = params.categorySlug;
  if (params.minRating !== undefined && params.minRating > 0) {
    cleanParams.minRating = params.minRating;
  }
  if (params.search && params.search.trim().length > 0) {
    cleanParams.search = params.search.trim();
  }
  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;

  const { data } = await api.get<ApiSuccessResponse<ProviderSearchResult>>('/providers', {
    params: cleanParams,
  });

  return data.data;
}

export async function fetchProviderById(id: string): Promise<ProviderDetail> {
  const { data } = await api.get<ApiSuccessResponse<{ provider: ProviderDetail }>>(
    `/providers/${id}`,
  );
  return data.data.provider;
}

export async function updateMyProviderProfile(
  payload: UpdateProviderProfilePayload,
): Promise<ProviderListItem> {
  const { data } = await api.put<ApiSuccessResponse<{ provider: ProviderListItem }>>(
    '/providers/me/profile',
    payload,
  );
  return data.data.provider;
}

export async function upsertMyProviderService(
  payload: UpsertProviderServicePayload,
): Promise<ProviderServiceItem> {
  const { data } = await api.post<ApiSuccessResponse<{ service: ProviderServiceItem }>>(
    '/providers/me/services',
    payload,
  );
  return data.data.service;
}
