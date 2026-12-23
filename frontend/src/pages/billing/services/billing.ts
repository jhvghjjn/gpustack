import { request } from '@umijs/max';
import { periodToDays } from '../config';
import type {
  BillingChannelsResponse,
  BillingModelsResponse,
  BillingOverview,
  BillingPeriod,
  BillingStatus,
  BillingTokenCreateRequest,
  BillingTokenCreateResponse,
  BillingTokensResponse,
  PricingFormData
} from '../config/types';

export async function queryBillingStatus(options?: {
  signal?: AbortSignal;
}): Promise<BillingStatus> {
  return request<BillingStatus>('/billing/status', {
    method: 'GET',
    signal: options?.signal,
    skipErrorHandler: true
  });
}

export async function queryBillingOverview(
  params: {
    period: BillingPeriod;
    modelName?: string;
    tokenName?: string;
  },
  options?: { signal?: AbortSignal }
): Promise<BillingOverview> {
  return request<BillingOverview>('/billing/overview', {
    method: 'GET',
    params: {
      days: periodToDays(params.period),
      model_name: params.modelName || undefined,
      token_name: params.tokenName || undefined
    },
    signal: options?.signal,
    skipErrorHandler: true
  });
}

export async function queryBillingModels(options?: {
  signal?: AbortSignal;
}): Promise<BillingModelsResponse> {
  return request<BillingModelsResponse>('/billing/models', {
    method: 'GET',
    signal: options?.signal,
    skipErrorHandler: true
  });
}

export async function updateBillingModelPricing(
  modelName: string,
  data: PricingFormData & { expected_version?: string }
): Promise<{ success: boolean; model_name: string }> {
  return request(`/billing/models/${encodeURIComponent(modelName)}/pricing`, {
    method: 'PUT',
    data
  });
}

export async function queryBillingTokens(options?: {
  signal?: AbortSignal;
}): Promise<BillingTokensResponse> {
  return request<BillingTokensResponse>('/billing/tokens', {
    method: 'GET',
    signal: options?.signal,
    skipErrorHandler: true
  });
}

export async function createBillingToken(
  data: BillingTokenCreateRequest
): Promise<BillingTokenCreateResponse> {
  return request<BillingTokenCreateResponse>('/billing/tokens', {
    method: 'POST',
    data
  });
}

export async function deleteBillingToken(id: number): Promise<void> {
  return request(`/billing/tokens/${id}`, {
    method: 'DELETE'
  });
}

export async function queryBillingChannels(options?: {
  signal?: AbortSignal;
}): Promise<BillingChannelsResponse> {
  return request<BillingChannelsResponse>('/billing/channels', {
    method: 'GET',
    signal: options?.signal,
    skipErrorHandler: true
  });
}
