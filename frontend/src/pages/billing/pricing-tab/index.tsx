import { PaginationKey } from '@/config/settings';
import { ReloadOutlined } from '@ant-design/icons';
import {
  AutoTooltip,
  IconFont,
  NoResult,
  Table as SealTable,
  StatusTag,
  ThemeTag,
  type TableColumnProps
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { useMemoizedFn } from 'ahooks';
import { Alert, Button, Flex, Space, Typography, message } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { MODEL_STATE_LABEL_IDS, MODEL_STATE_STATUS } from '../config';
import type { BillingModel, PricingFormData } from '../config/types';
import {
  queryBillingModels,
  updateBillingModelPricing
} from '../services/billing';
import { formatPricePerMillion, getErrorMessage } from '../utils/format';
import EditPricingModal from './components/edit-pricing-modal';

const ratioText = (value: unknown): string => {
  const number = Number(value);
  return Number.isFinite(number)
    ? number.toLocaleString('en-US', { maximumFractionDigits: 4 })
    : '-';
};

export default function PricingTab({ quotaPerUnit }: { quotaPerUnit: number }) {
  const intl = useIntl();
  const [state, setState] = useState<{
    models: BillingModel[];
    loading: boolean;
    loadend: boolean;
    error: string | null;
  }>({
    models: [],
    loading: true,
    loadend: false,
    error: null
  });
  const [editModel, setEditModel] = useState<BillingModel | null>(null);
  const sequence = useRef(0);

  const loadModels = useMemoizedFn(async () => {
    const id = ++sequence.current;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const res = await queryBillingModels();
      if (id !== sequence.current) return;
      setState({
        models: res.models || [],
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
          intl.formatMessage({ id: 'billing.pricing.loadError' })
        )
      }));
    }
  });

  useEffect(() => {
    void loadModels();
    return () => {
      ++sequence.current;
    };
  }, []);

  const handleSave = async (values: PricingFormData) => {
    if (!editModel) return;
    await updateBillingModelPricing(editModel.name, {
      ...values,
      expected_version: editModel.pricing?.version || undefined
    });
    message.success(
      intl.formatMessage(
        { id: 'billing.pricing.editSuccess' },
        { name: editModel.name }
      )
    );
    setEditModel(null);
    await loadModels();
  };

  const stateText = (state?: string | null) => {
    const value = (state || '').toLowerCase();
    const labelId = MODEL_STATE_LABEL_IDS[value];
    return labelId ? intl.formatMessage({ id: labelId }) : state || '-';
  };

  const columns: TableColumnProps[] = [
    {
      title: intl.formatMessage({ id: 'billing.table.model' }),
      dataIndex: 'name',
      key: 'name',
      hideable: false,
      minWidth: 220,
      span: 2,
      render: (text: string, record: BillingModel) => {
        const configured = record.pricing?.configured || {};
        const effective = record.pricing?.effective || {};
        const tiered =
          configured['billing_setting.billing_mode'] === 'tiered_expr' ||
          effective['billing_setting.billing_mode'] === 'tiered_expr';
        return (
          <Flex align="center" gap={8} style={{ minWidth: 0 }}>
            <AutoTooltip ghost title={text}>
              <span className="text-primary">{text}</span>
            </AutoTooltip>
            {tiered ? (
              <ThemeTag>
                {intl.formatMessage({ id: 'billing.pricing.tiered' })}
              </ThemeTag>
            ) : null}
            {record.backend ? (
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                {record.backend}
              </Typography.Text>
            ) : null}
          </Flex>
        );
      }
    },
    {
      title: intl.formatMessage({ id: 'common.table.status' }),
      dataIndex: 'state',
      key: 'state',
      minWidth: 110,
      render: (text: string | null) => (
        <StatusTag
          statusValue={{
            status:
              MODEL_STATE_STATUS[(text || '').toLowerCase()] ||
              MODEL_STATE_STATUS.unknown,
            text: text ? stateText(text) : '-'
          }}
        />
      )
    },
    {
      title: intl.formatMessage({ id: 'billing.pricing.modelRatio' }),
      dataIndex: 'model_ratio',
      key: 'model_ratio',
      minWidth: 100,
      render: (_text: unknown, record: BillingModel) =>
        ratioText(
          record.pricing?.configured?.ModelRatio ??
            record.pricing?.effective?.ModelRatio
        )
    },
    {
      title: intl.formatMessage({ id: 'billing.pricing.completionRatio' }),
      dataIndex: 'completion_ratio',
      key: 'completion_ratio',
      minWidth: 110,
      render: (_text: unknown, record: BillingModel) =>
        ratioText(
          record.pricing?.configured?.CompletionRatio ??
            record.pricing?.effective?.CompletionRatio
        )
    },
    {
      title: intl.formatMessage({ id: 'billing.pricing.cacheRatio' }),
      dataIndex: 'cache_ratio',
      key: 'cache_ratio',
      minWidth: 100,
      render: (_text: unknown, record: BillingModel) =>
        ratioText(
          record.pricing?.configured?.CacheRatio ??
            record.pricing?.effective?.CacheRatio
        )
    },
    {
      title: intl.formatMessage({ id: 'billing.pricing.approxPrice' }),
      dataIndex: 'price',
      key: 'price',
      minWidth: 210,
      render: (_text: unknown, record: BillingModel) => {
        const configured = record.pricing?.configured || {};
        const effective = record.pricing?.effective || {};
        const tiered =
          configured['billing_setting.billing_mode'] === 'tiered_expr' ||
          effective['billing_setting.billing_mode'] === 'tiered_expr';
        if (tiered) {
          return (
            <Typography.Text type="secondary">
              {intl.formatMessage({ id: 'billing.pricing.tiered' })}
            </Typography.Text>
          );
        }
        const ratio = Number(
          configured.ModelRatio ?? effective.ModelRatio ?? 0
        );
        const completion = Number(
          configured.CompletionRatio ?? effective.CompletionRatio ?? 1
        );
        return (
          <Typography.Text>
            {formatPricePerMillion(ratio, quotaPerUnit)} /{' '}
            {formatPricePerMillion(ratio, quotaPerUnit, completion)}
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {' '}
              {intl.formatMessage({ id: 'billing.pricing.perMillion' })}
            </Typography.Text>
          </Typography.Text>
        );
      }
    },
    {
      title: intl.formatMessage({ id: 'common.table.operation' }),
      dataIndex: 'operation',
      key: 'operation',
      hideable: false,
      resizable: false,
      width: 110,
      render: (_text: unknown, record: BillingModel) => (
        <Button type="link" size="small" onClick={() => setEditModel(record)}>
          {intl.formatMessage({ id: 'common.button.edit' })}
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
          {intl.formatMessage({ id: 'billing.pricing.description' })}
        </Typography.Text>
        <Space>
          <Button
            aria-label={intl.formatMessage({ id: 'common.button.refresh' })}
            title={intl.formatMessage({ id: 'common.button.refresh' })}
            icon={<ReloadOutlined />}
            loading={state.loading}
            onClick={() => void loadModels()}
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
            <Button size="small" onClick={() => void loadModels()}>
              {intl.formatMessage({ id: 'common.button.retry' })}
            </Button>
          }
        />
      ) : null}
      <SealTable
        tableName={PaginationKey.BillingModels}
        columns={columns}
        dataSource={state.models}
        loading={state.loading}
        loadend={state.loadend}
        rowKey="name"
        scroll={{ x: true }}
        empty={
          <NoResult
            minHeight={280}
            loading={false}
            loadend={true}
            dataSource={[]}
            image={<IconFont type="icon-billing-outlined" />}
            title={intl.formatMessage({ id: 'billing.pricing.empty' })}
          />
        }
      />
      <EditPricingModal
        open={!!editModel}
        model={editModel}
        quotaPerUnit={quotaPerUnit}
        onCancel={() => setEditModel(null)}
        onOk={handleSave}
      />
    </>
  );
}
