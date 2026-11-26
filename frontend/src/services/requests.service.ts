import {
  ApiSuccessResponse,
  CreateServiceRequestPayload,
  Pagination,
  RequestStatus,
  ServiceRequestItem,
} from '../types';
import api from './api';

export interface ListRequestsParams {
  status?: RequestStatus;
  page?: number;
  limit?: number;
}

export interface ListRequestsResult {
  requests: ServiceRequestItem[];
  pagination: Pagination;
}

export async function createServiceRequest(
  payload: CreateServiceRequestPayload,
): Promise<ServiceRequestItem> {
  const { data } = await api.post<ApiSuccessResponse<{ request: ServiceRequestItem }>>(
    '/requests',
    payload,
  );
  return data.data.request;
}

export async function fetchMyServiceRequests(
  params: ListRequestsParams = {},
): Promise<ListRequestsResult> {
  const cleanParams: Record<string, string | number> = {};
  if (params.status) cleanParams.status = params.status;
  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;

  const { data } = await api.get<ApiSuccessResponse<ListRequestsResult>>('/requests', {
    params: cleanParams,
  });
  return data.data;
}

export async function updateServiceRequestStatus(
  id: string,
  status: 'ACEPTADO' | 'COMPLETADO' | 'CANCELADO',
): Promise<ServiceRequestItem> {
  const { data } = await api.patch<ApiSuccessResponse<{ request: ServiceRequestItem }>>(
    `/requests/${id}/status`,
    { status },
  );
  return data.data.request;
}
