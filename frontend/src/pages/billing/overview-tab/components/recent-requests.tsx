import { PaginationKey } from '@/config/settings';
import {
  AutoTooltip,
  IconFont,
  NoResult,
  Table as SealTable,
  SectionTitle,
  type TableColumnProps
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Flex } from 'antd';
import { useState } from 'react';
import type { BillingLog } from '../../config/types';
import {
  formatDateTime,
  formatDuration,
  formatInteger,
  formatUsd
} from '../../utils/format';

type RecentRow = BillingLog & { rowKey: string };

export default function RecentRequests({
  logs,
  loading
}: {
  logs: BillingLog[];
  loading: boolean;
}) {
  const intl = useIntl();
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10
  });
  const rows: RecentRow[] = logs.map((item, index) => ({
    ...item,
    rowKey: `${item.id ?? item.created_at}-${index}`
  }));

  const columns: TableColumnProps[] = [
    {
      title: intl.formatMessage({ id: 'billing.table.time' }),
      dataIndex: 'time',
      key: 'time',
      minWidth: 170,
      render: (text: string) => (
        <AutoTooltip ghost>{formatDateTime(text)}</AutoTooltip>
      )
    },
    {
      title: intl.formatMessage({ id: 'billing.table.model' }),
      dataIndex: 'model_name',
      key: 'model_name',
      minWidth: 170,
      render: (text: string) => (
        <AutoTooltip ghost title={text}>
          <span className="text-primary">{text}</span>
        </AutoTooltip>
      )
    },
    {
      title: intl.formatMessage({ id: 'billing.table.token' }),
      dataIndex: 'token_name',
      key: 'token_name',
      minWidth: 160,
      render: (text: string) => <AutoTooltip ghost>{text}</AutoTooltip>
    },
    {
      title: intl.formatMessage({ id: 'billing.table.user' }),
      dataIndex: 'username',
      key: 'username',
      minWidth: 110,
      render: (text: string) => <AutoTooltip ghost>{text || '-'}</AutoTooltip>
    },
    {
      title: intl.formatMessage({ id: 'billing.table.input' }),
      dataIndex: 'prompt_tokens',
      key: 'prompt_tokens',
      minWidth: 110,
      render: (text: number) => formatInteger(text)
    },
    {
      title: intl.formatMessage({ id: 'billing.table.output' }),
      dataIndex: 'completion_tokens',
      key: 'completion_tokens',
      minWidth: 110,
      render: (text: number) => formatInteger(text)
    },
    {
      title: intl.formatMessage({ id: 'billing.table.cost' }),
      dataIndex: 'cost_usd',
      key: 'cost_usd',
      minWidth: 110,
      render: (text: number) => formatUsd(text)
    },
    {
      title: intl.formatMessage({ id: 'billing.table.duration' }),
      dataIndex: 'use_time',
      key: 'use_time',
      minWidth: 100,
      render: (text: number) => formatDuration(text)
    },
    {
      title: intl.formatMessage({ id: 'billing.table.stream' }),
      dataIndex: 'is_stream',
      key: 'is_stream',
      minWidth: 80,
      render: (value: boolean) =>
        value
          ? intl.formatMessage({ id: 'billing.common.yes' })
          : intl.formatMessage({ id: 'billing.common.no' })
    },
    {
      title: intl.formatMessage({ id: 'billing.table.requestId' }),
      dataIndex: 'request_id',
      key: 'request_id',
      minWidth: 180,
      render: (text: string) => <AutoTooltip ghost>{text || '-'}</AutoTooltip>
    }
  ];

  return (
    <Flex vertical gap="middle">
      <SectionTitle role="heading" aria-level={2} style={{ margin: 0 }}>
        {intl.formatMessage({ id: 'billing.overview.recentRequests' })}
      </SectionTitle>
      <SealTable
        tableName={PaginationKey.BillingRecentRequests}
        columns={columns}
        dataSource={rows}
        loading={loading}
        loadend={true}
        rowKey="rowKey"
        scroll={{ x: true }}
        empty={
          <NoResult
            minHeight={200}
            loading={false}
            loadend={true}
            dataSource={[]}
            image={<IconFont type="icon-billing-outlined" />}
            title={intl.formatMessage({ id: 'billing.overview.empty' })}
          />
        }
        pagination={{
          size: 'middle',
          showSizeChanger: true,
          current: pagination.page,
          pageSize: pagination.pageSize,
          total: rows.length,
          hideOnSinglePage: rows.length <= 10,
          onChange: (page, pageSize) => setPagination({ page, pageSize })
        }}
      />
    </Flex>
  );
}
