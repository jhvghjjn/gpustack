import { ReloadOutlined } from '@ant-design/icons';
import { BaseSelect } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { useMemoizedFn } from 'ahooks';
import { Alert, Button, Flex, Segmented, Spin, Typography } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { BILLING_PERIODS, DEFAULT_BILLING_PERIOD } from '../config';
import type {
  BillingOverview,
  BillingPeriod,
  BillingStatus
} from '../config/types';
import {
  queryBillingModels,
  queryBillingOverview,
  queryBillingTokens
} from '../services/billing';
import css from '../styles/billing.module.less';
import { getErrorMessage, isRequestCanceled } from '../utils/format';
import OverviewBreakdowns from './components/overview-breakdowns';
import OverviewStats from './components/overview-stats';
import RecentRequests from './components/recent-requests';
import UsageTrendCard from './components/usage-trend-card';

interface OverviewFilters {
  period: BillingPeriod;
  modelName?: string;
  tokenName?: string;
}

export default function OverviewTab({ status }: { status: BillingStatus }) {
  const intl = useIntl();
  const [filters, setFilters] = useState<OverviewFilters>({
    period: DEFAULT_BILLING_PERIOD
  });
  const [state, setState] = useState<{
    data: BillingOverview | null;
    loading: boolean;
    error: string | null;
  }>({
    data: null,
    loading: true,
    error: null
  });
  const [options, setOptions] = useState<{
    models: { label: string; value: string }[];
    tokens: { label: string; value: string }[];
  }>({ models: [], tokens: [] });
  const activeRef = useRef<AbortController>();
  const sequence = useRef(0);

  const load = useMemoizedFn(async (next: OverviewFilters) => {
    activeRef.current?.abort();
    const controller = new AbortController();
    activeRef.current = controller;
    const id = ++sequence.current;
    setFilters(next);
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await queryBillingOverview(next, {
        signal: controller.signal
      });
      if (id !== sequence.current || controller.signal.aborted) return;
      setState({ data, loading: false, error: null });
    } catch (error) {
      if (id !== sequence.current || isRequestCanceled(error)) return;
      setState({
        data: null,
        loading: false,
        error: getErrorMessage(
          error,
          intl.formatMessage({ id: 'billing.overview.loadError' })
        )
      });
    }
  });

  useEffect(() => {
    void load({ period: DEFAULT_BILLING_PERIOD });
    let cancelled = false;
    Promise.allSettled([queryBillingModels(), queryBillingTokens()]).then(
      ([modelsResult, tokensResult]) => {
        if (cancelled) return;
        setOptions({
          models:
            modelsResult.status === 'fulfilled'
              ? (modelsResult.value.models || []).map((model) => ({
                  label: model.name,
                  value: model.name
                }))
              : [],
          tokens:
            tokensResult.status === 'fulfilled'
              ? (tokensResult.value.tokens || []).map((token) => ({
                  label: token.name,
                  value: token.name
                }))
              : []
        });
      }
    );
    return () => {
      cancelled = true;
      ++sequence.current;
      activeRef.current?.abort();
    };
  }, []);

  const updateFilters = (patch: Partial<OverviewFilters>) => {
    const next = { ...filters, ...patch };
    void load(next);
  };

  return (
    <Spin spinning={state.loading && !state.data} size="middle">
      <Flex vertical gap="middle" className={css.page}>
        <Flex justify="space-between" align="center" gap="middle" wrap>
          <Flex gap="small" wrap align="center">
            <BaseSelect
              aria-label={intl.formatMessage({ id: 'billing.filter.model' })}
              placeholder={intl.formatMessage({
                id: 'billing.filter.allModels'
              })}
              allowClear
              showSearch
              optionFilterProp="label"
              style={{ minWidth: 220 }}
              value={filters.modelName}
              options={options.models}
              onChange={(modelName?: string) =>
                updateFilters({ modelName: modelName || undefined })
              }
            />
            <BaseSelect
              aria-label={intl.formatMessage({ id: 'billing.filter.token' })}
              placeholder={intl.formatMessage({
                id: 'billing.filter.allTokens'
              })}
              allowClear
              showSearch
              optionFilterProp="label"
              style={{ minWidth: 220 }}
              value={filters.tokenName}
              options={options.tokens}
              onChange={(tokenName?: string) =>
                updateFilters({ tokenName: tokenName || undefined })
              }
            />
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {intl.formatMessage(
                { id: 'billing.overview.connectedTo' },
                {
                  version: status.version || '',
                  system: status.system_name || 'New API'
                }
              )}
            </Typography.Text>
          </Flex>
          <Flex gap="small" align="center" wrap>
            <Segmented
              value={filters.period}
              options={BILLING_PERIODS.map((item) => ({
                value: item.value,
                label: intl.formatMessage({ id: item.labelId }),
                title: intl.formatMessage({ id: item.labelId })
              }))}
              onChange={(value) =>
                updateFilters({ period: value as BillingPeriod })
              }
            />
            <Button
              aria-label={intl.formatMessage({ id: 'common.button.refresh' })}
              title={intl.formatMessage({ id: 'common.button.refresh' })}
              icon={<ReloadOutlined />}
              loading={state.loading}
              onClick={() => void load(filters)}
            />
          </Flex>
        </Flex>
        {state.error ? (
          <Alert
            type="error"
            showIcon
            title={state.error}
            action={
              <Button size="small" onClick={() => void load(filters)}>
                {intl.formatMessage({ id: 'common.button.retry' })}
              </Button>
            }
          />
        ) : null}
        {state.data ? (
          <>
            <OverviewStats data={state.data} />
            <UsageTrendCard data={state.data} loading={state.loading} />
            <OverviewBreakdowns data={state.data} />
            <RecentRequests
              logs={state.data.recent_logs || []}
              loading={state.loading}
            />
          </>
        ) : null}
      </Flex>
    </Spin>
  );
}
