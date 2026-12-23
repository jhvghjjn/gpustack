import dayjs from 'dayjs';

export function formatInteger(value?: number | null): string {
  return Math.round(Number(value) || 0).toLocaleString('en-US');
}

export function formatCompact(value?: number | null): string {
  const number = Number(value) || 0;
  const units: [number, string][] = [
    [1e12, 'T'],
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K']
  ];
  const match = units.find(([size]) => Math.abs(number) >= size);
  return match
    ? `${(number / match[0]).toFixed(2)}${match[1]}`
    : formatInteger(number);
}

export function formatUsd(value?: number | null): string {
  const number = Number(value) || 0;
  return `$${number.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6
  })}`;
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '-';
  const date = dayjs(value);
  return date.isValid() ? date.format('YYYY-MM-DD HH:mm:ss') : '-';
}

export function formatDuration(value?: number | null): string {
  return `${formatInteger(value)} ms`;
}

export function usdPerMillionTokens(
  modelRatio: number,
  quotaPerUnit: number,
  completionMultiplier = 1
): number {
  const ratio = Number(modelRatio) || 0;
  const multiplier = Number(completionMultiplier) || 0;
  if (!quotaPerUnit || quotaPerUnit <= 0) return 0;
  return (ratio * multiplier * 1_000_000) / quotaPerUnit;
}

export function formatPricePerMillion(
  modelRatio: number,
  quotaPerUnit: number,
  completionMultiplier = 1
): string {
  const price = usdPerMillionTokens(
    modelRatio,
    quotaPerUnit,
    completionMultiplier
  );
  return `$${price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4
  })}`;
}

export function getErrorMessage(error: unknown, fallback: string): string {
  const err = error as any;
  return (
    err?.response?.data?.message ||
    err?.response?.data?.detail ||
    err?.message ||
    fallback
  );
}

export function isRequestCanceled(error: unknown): boolean {
  const err = error as any;
  return (
    err?.code === 'ERR_CANCELED' ||
    err?.name === 'CanceledError' ||
    err?.name === 'AbortError' ||
    err?.message === 'canceled'
  );
}
