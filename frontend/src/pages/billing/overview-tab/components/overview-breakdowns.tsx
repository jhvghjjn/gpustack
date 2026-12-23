import useCoolColors from '@/hooks/use-cool-colors';
import { SectionTitle } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Col, Empty, Flex, Row } from 'antd';
import BillingCard from '../../components/billing-card';
import DistributionList, {
  type DistributionRow
} from '../../components/distribution-list';
import type { BillingOverview } from '../../config/types';
import { formatCompact, formatUsd } from '../../utils/format';

const shareOf = (value: number, total: number): string =>
  total > 0 ? `${((value / total) * 100).toFixed(1)}%` : '0.0%';

export default function OverviewBreakdowns({
  data
}: {
  data: BillingOverview | null;
}) {
  const intl = useIntl();
  const generateCoolColors = useCoolColors();
  const totalCost = data?.totals.cost_usd || 0;
  const modelRows = data?.by_model || [];
  const tokenRows = data?.by_token || [];
  const modelColors = generateCoolColors(modelRows.length);
  const tokenColors = generateCoolColors(tokenRows.length);

  const meta = (requests: number, tokens: number) =>
    intl.formatMessage(
      { id: 'billing.overview.breakdownMeta' },
      {
        requests: requests.toLocaleString('en-US'),
        tokens: formatCompact(tokens)
      }
    );

  const toRows = <
    T extends { requests: number; total_tokens: number; cost_usd: number }
  >(
    rows: T[],
    getName: (row: T) => string,
    colors: string[]
  ): DistributionRow[] =>
    rows.map((row, index) => ({
      key: getName(row),
      name: getName(row),
      value: formatUsd(row.cost_usd),
      share: shareOf(row.cost_usd, totalCost),
      meta: meta(row.requests, row.total_tokens),
      color:
        colors[index % Math.max(colors.length, 1)] || 'var(--ant-color-primary)'
    }));

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} xl={12}>
        <BillingCard>
          <Flex vertical gap="middle">
            <SectionTitle role="heading" aria-level={2} style={{ margin: 0 }}>
              {intl.formatMessage({ id: 'billing.overview.byModel' })}
            </SectionTitle>
            {data ? (
              <DistributionList
                rows={toRows(modelRows, (row) => row.model_name, modelColors)}
                emptyText={intl.formatMessage({
                  id: 'billing.overview.empty'
                })}
              />
            ) : (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Flex>
        </BillingCard>
      </Col>
      <Col xs={24} xl={12}>
        <BillingCard>
          <Flex vertical gap="middle">
            <SectionTitle role="heading" aria-level={2} style={{ margin: 0 }}>
              {intl.formatMessage({ id: 'billing.overview.byToken' })}
            </SectionTitle>
            {data ? (
              <DistributionList
                rows={toRows(tokenRows, (row) => row.token_name, tokenColors)}
                emptyText={intl.formatMessage({
                  id: 'billing.overview.empty'
                })}
              />
            ) : (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Flex>
        </BillingCard>
      </Col>
    </Row>
  );
}
