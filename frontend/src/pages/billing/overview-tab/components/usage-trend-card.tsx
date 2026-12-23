import BarChart from '@/pages/_components/bar-chart';
import { SectionTitle } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Flex, Segmented, Typography } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import BillingCard from '../../components/billing-card';
import { BILLING_METRICS, BILLING_METRIC_IDS } from '../../config';
import type { BillingMetric, BillingOverview } from '../../config/types';
import { formatCompact, formatInteger, formatUsd } from '../../utils/format';

export default function UsageTrendCard({
  data,
  loading
}: {
  data: BillingOverview | null;
  loading: boolean;
}) {
  const intl = useIntl();
  const [metric, setMetric] = useState<BillingMetric>('cost');
  const days = data?.by_day || [];
  const xAxisData = days.map((item) => item.date);
  const metricLabel = intl.formatMessage({ id: BILLING_METRIC_IDS[metric] });

  const values = days.map((item) => {
    if (metric === 'tokens') return Number(item.total_tokens) || 0;
    if (metric === 'requests') return Number(item.requests) || 0;
    return Number(item.cost_usd) || 0;
  });

  const formatTooltip = (value: number | string) => {
    if (metric === 'cost') return formatUsd(Number(value));
    if (metric === 'tokens') return formatInteger(Number(value));
    return formatInteger(Number(value));
  };

  return (
    <BillingCard>
      <Flex vertical style={{ height: '100%' }}>
        <Flex
          justify="space-between"
          align="center"
          gap="small"
          wrap
          style={{ marginBottom: 16 }}
        >
          <SectionTitle role="heading" aria-level={2} style={{ margin: 0 }}>
            {intl.formatMessage({ id: 'billing.overview.usageTrend' })}
          </SectionTitle>
          <Flex align="center" gap={12} wrap>
            {data?.truncated ? (
              <Typography.Text type="warning">
                {intl.formatMessage(
                  { id: 'billing.overview.truncatedHint' },
                  {
                    loaded: formatInteger(data.loaded_logs),
                    total: formatInteger(data.total_logs)
                  }
                )}
              </Typography.Text>
            ) : null}
            <Segmented
              size="small"
              value={metric}
              onChange={(value) => setMetric(value as BillingMetric)}
              options={BILLING_METRICS.map((item) => ({
                label: intl.formatMessage({ id: BILLING_METRIC_IDS[item] }),
                value: item
              }))}
            />
          </Flex>
        </Flex>
        <div
          role="img"
          aria-label={metricLabel}
          style={{ flex: 1, minHeight: 280 }}
        >
          <BarChart
            loading={loading}
            seriesData={
              values.length
                ? [
                    {
                      name: metricLabel,
                      data: values
                    }
                  ]
                : []
            }
            xAxisData={xAxisData}
            height={280}
            labelFormatter={(value: string) => dayjs(value).format('MM-DD')}
            tooltipValueFormatter={formatTooltip}
            grid={{ bottom: 0 }}
          />
        </div>
        <Typography.Text
          type="secondary"
          style={{ fontSize: 'var(--ant-font-size-sm)' }}
        >
          {intl.formatMessage(
            { id: 'billing.overview.loadedHint' },
            {
              loaded: formatInteger(data?.loaded_logs),
              total: formatInteger(data?.total_logs),
              tokens: formatCompact(data?.totals.total_tokens)
            }
          )}
        </Typography.Text>
      </Flex>
    </BillingCard>
  );
}
