export type Role = 'RESIDENTE' | 'PRESTADOR' | 'ADMIN';

export type RequestStatus = 'PENDIENTE' | 'ACEPTADO' | 'COMPLETADO' | 'CANCELADO';

export interface Neighborhood {
  id: string;
  name: string;
  city: string;
  isActive?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  iconName: string | null;
  isActive?: boolean;
}

export interface ProviderServiceItem {
  id: string;
  referencePrice: string | number | null;
  priceDescription: string | null;
  category: {
    id: string;
    name: string;
    slug: string;
    iconName: string | null;
  };
}

export interface ProviderCoverageArea {
  assignedAt: string;
  neighborhood: Neighborhood;
}

export interface ProviderProfileSummary {
  id: string;
  bio: string | null;
  yearsExperience: number;
  availability: string;
  isVerified: boolean;
  averageRating: number;
  totalReviews: number;
  services: ProviderServiceItem[];
  coverageAreas: ProviderCoverageArea[];
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  documentId: string;
  phone: string;
  addressDetails: string | null;
  role: Role;
  isActive: boolean;
  neighborhoodId: string;
  createdAt: string;
  updatedAt: string;
  neighborhood: Neighborhood;
  providerProfile: ProviderProfileSummary | null;
}

export interface ProviderListItem {
  id: string;
  bio: string | null;
  yearsExperience: number;
  availability: string;
  isVerified: boolean;
  averageRating: number;
  totalReviews: number;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    phone: string;
    neighborhood: Neighborhood;
  };
  services: ProviderServiceItem[];
  coverageAreas: ProviderCoverageArea[];
}

export interface ProviderReviewItem {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  resident: {
    id: string;
    fullName: string;
  };
  serviceRequest: {
    id: string;
    completedAt: string | null;
    category: {
      id: string;
      name: string;
      slug: string;
    };
  };
}

export interface ProviderDetail extends ProviderListItem {
  reviewsReceived: ProviderReviewItem[];
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  status: 'success';
  data: T;
}

export interface ApiValidationIssue {
  path: string;
  message: string;
}

export interface ApiErrorResponse {
  status: 'error';
  message: string;
  errors?: ApiValidationIssue[];
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  documentId: string;
  phone: string;
  addressDetails?: string;
  neighborhoodId: string;
  role: 'RESIDENTE' | 'PRESTADOR';
  bio?: string;
  yearsExperience?: number;
  availability?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponseData {
  token: string;
  user: User;
}

export interface CreateServiceRequestPayload {
  providerProfileId: string;
  categoryId: string;
  neighborhoodId: string;
  description: string;
  scheduledDate?: string;
}

export interface ServiceRequestReviewSummary {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface ServiceRequestItem {
  id: string;
  description: string;
  status: RequestStatus;
  scheduledDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  resident: {
    id: string;
    fullName: string;
    phone: string;
    addressDetails: string | null;
  };
  providerProfile: {
    id: string;
    averageRating: number;
    totalReviews: number;
    isVerified: boolean;
    user: {
      id: string;
      fullName: string;
      phone: string;
    };
  };
  category: {
    id: string;
    name: string;
    slug: string;
    iconName: string | null;
  };
  neighborhood: Neighborhood;
  review: ServiceRequestReviewSummary | null;
}

export interface UpdateProviderProfilePayload {
  bio?: string | null;
  yearsExperience?: number;
  availability?: string;
  coverageAreas?: string[];
}

export interface UpsertProviderServicePayload {
  categoryId: string;
  referencePrice?: number | null;
  priceDescription?: string | null;
}

export interface CreateReviewPayload {
  serviceRequestId: string;
  rating: number;
  comment?: string;
}

