import { Empty, Flex, Tooltip, Typography } from 'antd';
import css from '../styles/billing.module.less';

export interface DistributionRow {
  key: string;
  name: string;
  value?: string;
  share?: string;
  meta?: string;
  color: string;
}

const DistributionList: React.FC<{
  rows: DistributionRow[];
  emptyText: string;
}> = ({ rows, emptyText }) => {
  if (!rows.length) {
    return (
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyText} />
    );
  }
  return (
    <Flex vertical gap={4} className={css.distributionList}>
      {rows.map((row) => (
        <Flex
          key={row.key}
          align="center"
          justify="space-between"
          gap="middle"
          className={css.distributionRow}
        >
          <Flex align="center" gap="small" className={css.distributionNameWrap}>
            <span
              className={css.marker}
              style={{ background: row.color }}
              aria-hidden
            />
            <Flex vertical className={css.distributionNameWrap}>
              <Tooltip title={row.name}>
                <Typography.Text className={css.distributionName}>
                  {row.name}
                </Typography.Text>
              </Tooltip>
              {row.meta ? (
                <Tooltip title={row.meta}>
                  <span className={css.distributionMeta}>{row.meta}</span>
                </Tooltip>
              ) : null}
            </Flex>
          </Flex>
          <Flex
            align="baseline"
            gap="small"
            className={css.distributionNumbers}
          >
            {row.value ? (
              <span className={css.distributionCount}>{row.value}</span>
            ) : null}
            {row.share ? (
              <span className={css.distributionShare}>{row.share}</span>
            ) : null}
          </Flex>
        </Flex>
      ))}
    </Flex>
  );
};

export default DistributionList;
