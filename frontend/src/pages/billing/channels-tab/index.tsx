import { StatusMaps } from '@/config';
import { PaginationKey } from '@/config/settings';
import { ReloadOutlined } from '@ant-design/icons';
import {
  AutoTooltip,
  IconFont,
  NoResult,
  Table as SealTable,
  StatusTag,
  type TableColumnProps
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { useMemoizedFn } from 'ahooks';
import { Alert, Button, Flex, Space, Typography } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { TOKEN_STATUS } from '../config';
import type { BillingChannel } from '../config/types';
import { queryBillingChannels } from '../services/billing';
import { formatInteger, formatUsd, getErrorMessage } from '../utils/format';

export default function ChannelsTab({
  quotaPerUnit
}: {
  quotaPerUnit: number;
}) {
  const intl = useIntl();
  const [state, setState] = useState<{
    channels: BillingChannel[];
    loading: boolean;
    loadend: boolean;
    error: string | null;
  }>({
    channels: [],
    loading: true,
    loadend: false,
    error: null
  });
  const sequence = useRef(0);

  const loadChannels = useMemoizedFn(async () => {
    const id = ++sequence.current;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const res = await queryBillingChannels();
      if (id !== sequence.current) return;
      setState({
        channels: res.channels || [],
        loading: false,
        loadend: true,
        error: null
      });
    } catch (error) {
      if (id !== sequence.current) return;
      setState((prev) => ({
        ...prev,
        loading: false,
        loadend: true,
        error: getErrorMessage(
          error,
          intl.formatMessage({ id: 'billing.channels.loadError' })
        )
      }));
    }
  });

  useEffect(() => {
    void loadChannels();
    return () => {
      ++sequence.current;
    };
  }, []);

  const columns: TableColumnProps[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      minWidth: 70
    },
    {
      title: intl.formatMessage({ id: 'common.table.name' }),
      dataIndex: 'name',
      key: 'name',
      hideable: false,
      minWidth: 200,
      span: 2,
      render: (text: string) => (
        <AutoTooltip ghost title={text}>
          <span className="text-primary">{text}</span>
        </AutoTooltip>
      )
    },
    {
      title: intl.formatMessage({ id: 'billing.table.baseUrl' }),
      dataIndex: 'base_url',
      key: 'base_url',
      minWidth: 200,
      render: (text: string) => <AutoTooltip ghost>{text || '-'}</AutoTooltip>
    },
    {
      title: intl.formatMessage({ id: 'billing.table.models' }),
      dataIndex: 'models',
      key: 'models',
      minWidth: 220,
      render: (text: string) => (
        <AutoTooltip ghost>
          {text ? text.split(',').join(', ') : '-'}
        </AutoTooltip>
      )
    },
    {
      title: intl.formatMessage({ id: 'billing.table.group' }),
      dataIndex: 'group',
      key: 'group',
      minWidth: 100,
      render: (text: string) => <AutoTooltip ghost>{text || '-'}</AutoTooltip>
    },
    {
      title: intl.formatMessage({ id: 'common.table.status' }),
      dataIndex: 'status',
      key: 'status',
      minWidth: 100,
      render: (text: number) => (
        <StatusTag
          statusValue={{
            status:
              Number(text) === TOKEN_STATUS.enabled
                ? StatusMaps.success
                : StatusMaps.inactive,
            text:
              Number(text) === TOKEN_STATUS.enabled
                ? intl.formatMessage({ id: 'billing.tokens.enabled' })
                : intl.formatMessage({ id: 'billing.tokens.disabled' })
          }}
        />
      )
    },
    {
      title: intl.formatMessage({ id: 'billing.table.usedQuota' }),
      dataIndex: 'used_quota',
      key: 'used_quota',
      minWidth: 150,
      render: (text: number) => (
        <Flex vertical gap={0}>
          <span>{formatInteger(text)}</span>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {formatUsd(quotaPerUnit ? text / quotaPerUnit : 0)}
          </Typography.Text>
        </Flex>
      )
    }
  ];

  return (
    <>
      <Flex
        justify="space-between"
        align="center"
        gap="middle"
        wrap
        style={{ marginBottom: 12 }}
      >
        <Typography.Text type="secondary">
          {intl.formatMessage({ id: 'billing.channels.description' })}
        </Typography.Text>
        <Space>
          <Button
            aria-label={intl.formatMessage({ id: 'common.button.refresh' })}
            title={intl.formatMessage({ id: 'common.button.refresh' })}
            icon={<ReloadOutlined />}
            loading={state.loading}
            onClick={() => void loadChannels()}
          />
        </Space>
      </Flex>
      {state.error ? (
        <Alert
          type="error"
          showIcon
          title={state.error}
          style={{ marginBottom: 12 }}
          action={
            <Button size="small" onClick={() => void loadChannels()}>
              {intl.formatMessage({ id: 'common.button.retry' })}
            </Button>
          }
        />
      ) : null}
      <SealTable
        tableName={PaginationKey.BillingChannels}
        columns={columns}
        dataSource={state.channels}
        loading={state.loading}
        loadend={state.loadend}
        rowKey="id"
        scroll={{ x: true }}
        empty={
          <NoResult
            minHeight={280}
            loading={false}
            loadend={true}
            dataSource={[]}
            image={<IconFont type="icon-billing-outlined" />}
            title={intl.formatMessage({ id: 'billing.channels.empty' })}
          />
        }
      />
    </>
  );
}
