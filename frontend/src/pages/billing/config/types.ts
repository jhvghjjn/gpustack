export type BillingPeriod = '24h' | '7d' | '30d' | '90d';

export type BillingMetric = 'cost' | 'tokens' | 'requests';

export interface BillingStatus {
  configured: boolean;
  connected: boolean;
  base_url?: string;
  error?: string;
  version?: string;
  system_name?: string;
  quota_per_unit?: number;
  usd_exchange_rate?: number;
  quota_display_type?: string;
}

export interface BillingBucket {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  requests: number;
  quota: number;
  cost_usd: number;
}

export interface BillingModelBucket extends BillingBucket {
  model_name: string;
}

export interface BillingTokenBucket extends BillingBucket {
  token_name: string;
}

export interface BillingDayBucket extends BillingBucket {
  date: string;
}

export interface BillingLog {
  id?: number | null;
  created_at: number;
  time?: string | null;
  date: string;
  username: string;
  token_name: string;
  model_name: string;
  channel_name: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  quota: number;
  cost_usd: number;
  use_time: number;
  is_stream: boolean;
  request_id: string;
  upstream_request_id: string;
  content: string;
}

export interface BillingOverview {
  totals: BillingBucket;
  by_model: BillingModelBucket[];
  by_token: BillingTokenBucket[];
  by_day: BillingDayBucket[];
  recent_logs: BillingLog[];
  total_logs: number;
  loaded_logs: number;
  truncated: boolean;
  quota_per_unit: number;
  days: number;
  start_timestamp: number;
  end_timestamp: number;
  currency: string;
  new_api?: {
    version?: string;
    system_name?: string;
    quota_per_unit?: number;
    usd_exchange_rate?: number;
  };
}

export interface BillingPricingValues {
  ModelPrice?: number;
  ModelRatio?: number;
  CompletionRatio?: number;
  CacheRatio?: number;
  [key: string]: unknown;
}

export interface BillingModelPricing {
  configured: BillingPricingValues;
  effective: BillingPricingValues;
  version?: string | null;
  priced: boolean;
}

export interface BillingModel {
  id: number;
  name: string;
  state?: string | null;
  ready_replicas: number;
  replicas: number;
  backend?: string | null;
  pricing: BillingModelPricing;
}

export interface BillingModelsResponse {
  models: BillingModel[];
  empty_version?: string | null;
}

export interface BillingToken {
  id: number;
  name: string;
  status?: number | null;
  group?: string;
  unlimited_quota: boolean;
  remain_quota: number;
  used_quota: number;
  remain_cost_usd: number | null;
  used_cost_usd: number;
  expired_time?: number | null;
  model_limits_enabled: boolean;
  model_limits: string;
}

export interface BillingTokensResponse {
  tokens: BillingToken[];
  total: number;
  quota_per_unit: number;
}

export interface BillingTokenCreateRequest {
  name: string;
  remain_quota: number;
  unlimited_quota?: boolean;
  model_limits?: string[];
  group?: string;
}

export interface BillingTokenCreateResponse {
  token: BillingToken;
  key: string;
}

export interface BillingChannel {
  id: number;
  name: string;
  type?: number | null;
  status?: number | null;
  base_url: string;
  models: string;
  group?: string;
  priority?: number | null;
  weight?: number | null;
  used_quota: number;
  balance?: number | null;
}

export interface BillingChannelsResponse {
  channels: BillingChannel[];
  total: number;
}

export interface PricingFormData {
  model_ratio: number;
  completion_ratio: number;
  cache_ratio: number;
}

export interface TokenFormData {
  name: string;
  remain_quota: number;
  model_limits?: string[];
}
