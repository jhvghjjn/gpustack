import { Flex, Typography } from 'antd';
import type { ReactNode } from 'react';
import css from '../styles/billing.module.less';
import BillingCard from './billing-card';

export interface KpiFooterItem {
  label: ReactNode;
  value: ReactNode;
}

const KpiCard: React.FC<{
  label: ReactNode;
  value: ReactNode;
  footer?: KpiFooterItem[];
}> = ({ label, value, footer }) => (
  <BillingCard>
    <Flex vertical style={{ height: '100%' }}>
      <Flex vertical gap={8}>
        <Typography.Text type="secondary">{label}</Typography.Text>
        <strong className={css.value}>{value}</strong>
      </Flex>
      {footer?.length ? (
        <div className={css.kpiFooter}>
          <Flex vertical gap={2}>
            {footer.map((item, index) => (
              <Flex
                key={index}
                justify="space-between"
                gap="small"
                className={css.kpiFooterRow}
              >
                <span className={css.secondary}>{item.label}</span>
                <span className={css.kpiFooterValue}>{item.value}</span>
              </Flex>
            ))}
          </Flex>
        </div>
      ) : null}
    </Flex>
  </BillingCard>
);

export default KpiCard;
