import { StatusMaps } from '@/config';
import type { StatusType } from '@/config/types';
import type { BillingMetric, BillingPeriod } from './types';

export const BILLING_PERIODS: {
  value: BillingPeriod;
  days: number;
  labelId: string;
}[] = [
  { value: '24h', days: 1, labelId: 'billing.period.24h' },
  { value: '7d', days: 7, labelId: 'billing.period.7d' },
  { value: '30d', days: 30, labelId: 'billing.period.30d' },
  { value: '90d', days: 90, labelId: 'billing.period.90d' }
];

export const DEFAULT_BILLING_PERIOD: BillingPeriod = '7d';

export const periodToDays = (period: BillingPeriod): number =>
  BILLING_PERIODS.find((item) => item.value === period)?.days ?? 7;

export const BILLING_METRICS: BillingMetric[] = ['cost', 'tokens', 'requests'];

export const BILLING_METRIC_IDS: Record<BillingMetric, string> = {
  cost: 'billing.overview.metric.cost',
  tokens: 'billing.overview.metric.tokens',
  requests: 'billing.overview.metric.requests'
};

// Model states exposed by GPUStack deployments.
export const MODEL_STATE_STATUS: Record<string, StatusType> = {
  running: StatusMaps.success,
  ready: StatusMaps.success,
  pending: StatusMaps.transitioning,
  starting: StatusMaps.transitioning,
  scheduled: StatusMaps.transitioning,
  updating: StatusMaps.transitioning,
  error: StatusMaps.error,
  failed: StatusMaps.error,
  unavailable: StatusMaps.inactive,
  stopped: StatusMaps.inactive,
  unknown: StatusMaps.inactive
};

export const MODEL_STATE_LABEL_IDS: Record<string, string> = {
  running: 'billing.modelState.running',
  ready: 'billing.modelState.ready',
  pending: 'billing.modelState.pending',
  starting: 'billing.modelState.starting',
  scheduled: 'billing.modelState.scheduled',
  updating: 'billing.modelState.updating',
  error: 'billing.modelState.error',
  failed: 'billing.modelState.failed',
  unavailable: 'billing.modelState.unavailable',
  stopped: 'billing.modelState.stopped',
  unknown: 'billing.modelState.unknown'
};

export const TOKEN_STATUS = {
  enabled: 1,
  disabled: 0
} as const;
