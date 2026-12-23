import {
  Input as CInput,
  FormDrawer,
  ModalFooter,
  Select as SealSelect,
  useSubmitLock
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Form, InputNumber } from 'antd';
import { useEffect } from 'react';
import type { TokenFormData } from '../../config/types';
import { formatInteger } from '../../utils/format';

const DEFAULT_QUOTA = 5_000_000;

const AddTokenModal: React.FC<{
  open: boolean;
  modelOptions: { label: string; value: string }[];
  quotaPerUnit: number;
  onCancel: () => void;
  onOk: (values: TokenFormData) => Promise<void>;
}> = ({ open, modelOptions, quotaPerUnit, onCancel, onOk }) => {
  const intl = useIntl();
  const [form] = Form.useForm<TokenFormData>();
  const { loading, guard, run, release } = useSubmitLock();

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        name: '',
        remain_quota: DEFAULT_QUOTA,
        model_limits: []
      });
    }
  }, [open]);

  const handleSubmit = () => guard(() => form.submit());

  const handleFinish = async (values: TokenFormData) => {
    try {
      await run(() => onOk(values));
    } catch (error) {
      release();
    }
  };

  const quotaExample = quotaPerUnit
    ? intl.formatMessage(
        { id: 'billing.tokens.quotaExample' },
        {
          quota: formatInteger(quotaPerUnit),
          amount: (DEFAULT_QUOTA / quotaPerUnit).toFixed(2)
        }
      )
    : intl.formatMessage({ id: 'billing.tokens.quotaExtra' });

  return (
    <FormDrawer
      title={intl.formatMessage({ id: 'billing.tokens.createTitle' })}
      open={open}
      onCancel={onCancel}
      onSubmit={handleSubmit}
      width={520}
      footer={
        <div style={{ paddingInline: 24, paddingBottom: 8 }}>
          <ModalFooter
            onOk={handleSubmit}
            onCancel={onCancel}
            loading={loading}
            styles={{ wrapper: { paddingTop: 16 } }}
          />
        </div>
      }
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        onFinishFailed={release}
        preserve={false}
      >
        <Form.Item
          name="name"
          rules={[
            {
              required: true,
              message: intl.formatMessage(
                { id: 'common.form.rule.input' },
                { name: intl.formatMessage({ id: 'billing.tokens.name' }) }
              )
            }
          ]}
        >
          <CInput.Input
            label={intl.formatMessage({ id: 'billing.tokens.name' })}
            placeholder={intl.formatMessage({
              id: 'billing.tokens.namePlaceholder'
            })}
            maxLength={50}
            trim
            required
          />
        </Form.Item>
        <Form.Item
          name="remain_quota"
          label={intl.formatMessage({ id: 'billing.tokens.quota' })}
          extra={quotaExample}
          rules={[
            {
              required: true,
              message: intl.formatMessage(
                { id: 'common.form.rule.input' },
                { name: intl.formatMessage({ id: 'billing.tokens.quota' }) }
              )
            }
          ]}
        >
          <InputNumber min={0} step={500000} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="model_limits"
          label={intl.formatMessage({ id: 'billing.tokens.modelLimits' })}
          extra={intl.formatMessage({
            id: 'billing.tokens.modelLimitsHelp'
          })}
        >
          <SealSelect
            mode="multiple"
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder={intl.formatMessage({
              id: 'billing.tokens.modelLimitsPlaceholder'
            })}
            options={modelOptions}
          />
        </Form.Item>
      </Form>
    </FormDrawer>
  );
};

export default AddTokenModal;
