import { useIntl } from '@umijs/max';
import { Col, Row } from 'antd';
import KpiCard from '../../components/kpi-card';
import type { BillingOverview } from '../../config/types';
import { formatCompact, formatInteger, formatUsd } from '../../utils/format';

export default function OverviewStats({ data }: { data: BillingOverview }) {
  const intl = useIntl();
  const totals = data.totals;
  const quotaPerUnit = data.quota_per_unit || 0;
  const avgTokensPerRequest = totals.requests
    ? totals.total_tokens / totals.requests
    : 0;
  const avgCostPerRequest = totals.requests
    ? totals.cost_usd / totals.requests
    : 0;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} xl={6}>
        <KpiCard
          label={intl.formatMessage({ id: 'billing.overview.requests' })}
          value={formatInteger(totals.requests)}
          footer={[
            {
              label: intl.formatMessage({
                id: 'billing.overview.avgTokensPerRequest'
              }),
              value: formatCompact(avgTokensPerRequest)
            },
            {
              label: intl.formatMessage({
                id: 'billing.overview.modelsUsed'
              }),
              value: formatInteger(data.by_model.length)
            }
          ]}
        />
      </Col>
      <Col xs={24} sm={12} xl={6}>
        <KpiCard
          label={intl.formatMessage({ id: 'billing.overview.totalTokens' })}
          value={formatCompact(totals.total_tokens)}
          footer={[
            {
              label: intl.formatMessage({
                id: 'billing.overview.inputTokens'
              }),
              value: formatCompact(totals.prompt_tokens)
            },
            {
              label: intl.formatMessage({
                id: 'billing.overview.outputTokens'
              }),
              value: formatCompact(totals.completion_tokens)
            }
          ]}
        />
      </Col>
      <Col xs={24} sm={12} xl={6}>
        <KpiCard
          label={intl.formatMessage({ id: 'billing.overview.cost' })}
          value={formatUsd(totals.cost_usd)}
          footer={[
            {
              label: intl.formatMessage({
                id: 'billing.overview.quotaUsed'
              }),
              value: formatInteger(totals.quota)
            },
            {
              label: intl.formatMessage({
                id: 'billing.overview.quotaRate'
              }),
              value: intl.formatMessage(
                { id: 'billing.overview.quotaRateValue' },
                {
                  quota: formatInteger(quotaPerUnit),
                  currency: data.currency || 'USD'
                }
              )
            }
          ]}
        />
      </Col>
      <Col xs={24} sm={12} xl={6}>
        <KpiCard
          label={intl.formatMessage({ id: 'billing.overview.avgCost' })}
          value={formatUsd(avgCostPerRequest)}
          footer={[
            {
              label: intl.formatMessage({
                id: 'billing.overview.avgTokensPerRequest'
              }),
              value: formatCompact(avgTokensPerRequest)
            },
            {
              label: intl.formatMessage({
                id: 'billing.overview.tokensUsed'
              }),
              value: formatInteger(data.by_token.length)
            }
          ]}
        />
      </Col>
    </Row>
  );
}
