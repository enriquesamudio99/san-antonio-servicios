import { ApiSuccessResponse, Category, Neighborhood } from '../types';
import api from './api';

export async function fetchNeighborhoods(): Promise<Neighborhood[]> {
  const { data } = await api.get<ApiSuccessResponse<{ neighborhoods: Neighborhood[] }>>(
    '/catalog/neighborhoods',
  );
  return data.data.neighborhoods;
}

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await api.get<ApiSuccessResponse<{ categories: Category[] }>>(
    '/catalog/categories',
  );
  return data.data.categories;
}
