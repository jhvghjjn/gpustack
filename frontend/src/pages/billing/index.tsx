import { IconFont } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { useMemoizedFn } from 'ahooks';
import { Button, Flex, Result, Spin, Tabs } from 'antd';
import { useEffect, useRef, useState } from 'react';
import PageBox from '../_components/page-box';
import ChannelsTab from './channels-tab';
import type { BillingStatus } from './config/types';
import OverviewTab from './overview-tab';
import PricingTab from './pricing-tab';
import { queryBillingStatus } from './services/billing';
import TokensTab from './tokens-tab';
import { getErrorMessage } from './utils/format';

const DEFAULT_QUOTA_PER_UNIT = 500000;

// Billing console backed by the New API admin API through GPUStack's
// /v2/billing BFF. Replaces the OSS upsell page once the integration is
// configured on the server.
const Billing: React.FC = () => {
  const intl = useIntl();
  const [state, setState] = useState<{
    status: BillingStatus | null;
    loading: boolean;
    error: string | null;
  }>({ status: null, loading: true, error: null });
  const sequence = useRef(0);

  const loadStatus = useMemoizedFn(async () => {
    const id = ++sequence.current;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const status = await queryBillingStatus();
      if (id !== sequence.current) return;
      setState({
        status,
        loading: false,
        error: status.connected ? null : status.error || null
      });
    } catch (error) {
      if (id !== sequence.current) return;
      setState({
        status: null,
        loading: false,
        error: getErrorMessage(
          error,
          intl.formatMessage({ id: 'billing.status.title.disconnected' })
        )
      });
    }
  });

  useEffect(() => {
    void loadStatus();
    return () => {
      ++sequence.current;
    };
  }, []);

  if (state.loading && !state.status) {
    return (
      <PageBox>
        <Flex
          align="center"
          justify="center"
          style={{ minHeight: 'calc(100vh - 180px)' }}
        >
          <Spin size="large" />
        </Flex>
      </PageBox>
    );
  }

  if (!state.status?.configured || !state.status?.connected) {
    const notConfigured = state.status ? !state.status.configured : false;
    return (
      <PageBox>
        <Flex
          align="center"
          justify="center"
          style={{ minHeight: 'calc(100vh - 180px)' }}
        >
          <Result
            icon={
              <IconFont
                type="icon-billing-outlined"
                style={{
                  fontSize: 64,
                  color: 'var(--ant-color-primary)'
                }}
              />
            }
            title={intl.formatMessage({
              id: notConfigured
                ? 'billing.status.title.notConfigured'
                : 'billing.status.title.disconnected'
            })}
            subTitle={
              state.error ||
              state.status?.error ||
              intl.formatMessage({
                id: notConfigured
                  ? 'billing.status.subtitle.notConfigured'
                  : 'billing.status.subtitle.disconnected'
              })
            }
            extra={
              <Button
                type="primary"
                loading={state.loading}
                onClick={loadStatus}
              >
                {intl.formatMessage({ id: 'common.button.retry' })}
              </Button>
            }
          />
        </Flex>
      </PageBox>
    );
  }

  const quotaPerUnit = state.status.quota_per_unit || DEFAULT_QUOTA_PER_UNIT;

  return (
    <Tabs
      defaultActiveKey="overview"
      tabBarStyle={{ marginTop: -20 }}
      items={[
        {
          key: 'overview',
          label: intl.formatMessage({ id: 'billing.tabs.overview' }),
          children: <OverviewTab status={state.status} />
        },
        {
          key: 'pricing',
          label: intl.formatMessage({ id: 'billing.tabs.pricing' }),
          children: <PricingTab quotaPerUnit={quotaPerUnit} />
        },
        {
          key: 'tokens',
          label: intl.formatMessage({ id: 'billing.tabs.tokens' }),
          children: <TokensTab quotaPerUnit={quotaPerUnit} />
        },
        {
          key: 'channels',
          label: intl.formatMessage({ id: 'billing.tabs.channels' }),
          children: <ChannelsTab quotaPerUnit={quotaPerUnit} />
        }
      ]}
    />
  );
};

export default Billing;
