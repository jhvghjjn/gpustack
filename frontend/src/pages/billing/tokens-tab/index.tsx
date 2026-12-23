import { StatusMaps } from '@/config';
import { PaginationKey } from '@/config/settings';
import {
  DeleteOutlined,
  PlusOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import {
  AutoTooltip,
  DeleteModal,
  IconFont,
  NoResult,
  Table as SealTable,
  StatusTag,
  type TableColumnProps
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { useMemoizedFn } from 'ahooks';
import { Alert, Button, Flex, Space, Typography, message } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { TOKEN_STATUS } from '../config';
import type { BillingToken, TokenFormData } from '../config/types';
import {
  createBillingToken,
  deleteBillingToken,
  queryBillingModels,
  queryBillingTokens
} from '../services/billing';
import { formatInteger, formatUsd, getErrorMessage } from '../utils/format';
import AddTokenModal from './components/add-token-modal';
import TokenKeyModal from './components/token-key-modal';

export default function TokensTab({ quotaPerUnit }: { quotaPerUnit: number }) {
  const intl = useIntl();
  const [state, setState] = useState<{
    tokens: BillingToken[];
    models: { label: string; value: string }[];
    loading: boolean;
    loadend: boolean;
    error: string | null;
  }>({
    tokens: [],
    models: [],
    loading: true,
    loadend: false,
    error: null
  });
  const [createOpen, setCreateOpen] = useState(false);
  const [tokenKey, setTokenKey] = useState('');
  const modalRef = useRef<any>(null);
  const sequence = useRef(0);

  const loadTokens = useMemoizedFn(async () => {
    const id = ++sequence.current;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const [tokensRes, modelsRes] = await Promise.all([
        queryBillingTokens(),
        queryBillingModels().catch(() => ({ models: [] }))
      ]);
      if (id !== sequence.current) return;
      setState({
        tokens: tokensRes.tokens || [],
        models: (modelsRes.models || []).map((model) => ({
          label: model.name,
          value: model.name
        })),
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
          intl.formatMessage({ id: 'billing.tokens.loadError' })
        )
      }));
    }
  });

  useEffect(() => {
    void loadTokens();
    return () => {
      ++sequence.current;
    };
  }, []);

  const handleCreate = async (values: TokenFormData) => {
    const res = await createBillingToken({
      name: values.name.trim(),
      remain_quota: values.remain_quota,
      unlimited_quota: false,
      model_limits: values.model_limits || [],
      group: 'default'
    });
    setCreateOpen(false);
    setTokenKey(res.key || '');
    message.success(intl.formatMessage({ id: 'billing.tokens.createSuccess' }));
    await loadTokens();
  };

  const handleDelete = (record: BillingToken) => {
    modalRef.current?.show({
      content: 'billing.tokens.title',
      operation: 'common.delete.single.confirm',
      name: record.name,
      async onOk() {
        await deleteBillingToken(record.id);
        message.success(
          intl.formatMessage({ id: 'billing.tokens.deleteSuccess' })
        );
        await loadTokens();
      }
    });
  };

  const columns: TableColumnProps[] = [
    {
      title: intl.formatMessage({ id: 'billing.table.name' }),
      dataIndex: 'name',
      key: 'name',
      hideable: false,
      minWidth: 170,
      span: 2,
      render: (text: string) => (
        <AutoTooltip ghost title={text}>
          <span className="text-primary">{text}</span>
        </AutoTooltip>
      )
    },
    {
      title: intl.formatMessage({ id: 'billing.table.group' }),
      dataIndex: 'group',
      key: 'group',
      minWidth: 100,
      render: (text: string) => (
        <AutoTooltip ghost>{text || 'default'}</AutoTooltip>
      )
    },
    {
      title: intl.formatMessage({ id: 'billing.table.modelLimits' }),
      dataIndex: 'model_limits',
      key: 'model_limits',
      minWidth: 190,
      render: (text: string, record: BillingToken) => (
        <AutoTooltip ghost>
          {record.model_limits_enabled && text
            ? text.split(',').join(', ')
            : intl.formatMessage({ id: 'billing.tokens.allModels' })}
        </AutoTooltip>
      )
    },
    {
      title: intl.formatMessage({ id: 'billing.table.remainQuota' }),
      dataIndex: 'remain_quota',
      key: 'remain_quota',
      minWidth: 130,
      render: (text: number, record: BillingToken) => (
        <Flex vertical gap={0}>
          <span className="text-primary">
            {record.unlimited_quota
              ? intl.formatMessage({ id: 'billing.tokens.unlimited' })
              : formatInteger(text)}
          </span>
          {!record.unlimited_quota ? (
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {formatUsd(record.remain_cost_usd)}
            </Typography.Text>
          ) : null}
        </Flex>
      )
    },
    {
      title: intl.formatMessage({ id: 'billing.table.usedQuota' }),
      dataIndex: 'used_quota',
      key: 'used_quota',
      minWidth: 120,
      render: (text: number) => formatInteger(text)
    },
    {
      title: intl.formatMessage({ id: 'billing.table.usedCost' }),
      dataIndex: 'used_cost_usd',
      key: 'used_cost_usd',
      minWidth: 120,
      render: (text: number) => formatUsd(text)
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
      title: intl.formatMessage({ id: 'common.table.operation' }),
      dataIndex: 'operation',
      key: 'operation',
      hideable: false,
      resizable: false,
      width: 110,
      render: (_text: unknown, record: BillingToken) => (
        <Button
          type="text"
          danger
          size="small"
          icon={<DeleteOutlined />}
          onClick={() => handleDelete(record)}
        >
          {intl.formatMessage({ id: 'common.button.delete' })}
        </Button>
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
          {intl.formatMessage({ id: 'billing.tokens.description' })}
        </Typography.Text>
        <Space>
          <Button
            aria-label={intl.formatMessage({ id: 'common.button.refresh' })}
            title={intl.formatMessage({ id: 'common.button.refresh' })}
            icon={<ReloadOutlined />}
            loading={state.loading}
            onClick={() => void loadTokens()}
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateOpen(true)}
          >
            {intl.formatMessage({ id: 'billing.tokens.create' })}
          </Button>
        </Space>
      </Flex>
      {state.error ? (
        <Alert
          type="error"
          showIcon
          title={state.error}
          style={{ marginBottom: 12 }}
          action={
            <Button size="small" onClick={() => void loadTokens()}>
              {intl.formatMessage({ id: 'common.button.retry' })}
            </Button>
          }
        />
      ) : null}
      <SealTable
        tableName={PaginationKey.BillingTokens}
        columns={columns}
        dataSource={state.tokens}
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
            image={<IconFont type="icon-key" />}
            title={intl.formatMessage({ id: 'billing.tokens.empty' })}
          />
        }
      />
      <AddTokenModal
        open={createOpen}
        modelOptions={state.models}
        quotaPerUnit={quotaPerUnit}
        onCancel={() => setCreateOpen(false)}
        onOk={handleCreate}
      />
      <TokenKeyModal
        open={!!tokenKey}
        tokenKey={tokenKey}
        onClose={() => setTokenKey('')}
      />
      <DeleteModal ref={modalRef} />
    </>
  );
}
