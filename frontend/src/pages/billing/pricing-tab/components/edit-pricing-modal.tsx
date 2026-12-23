import { FormDrawer, ModalFooter, useSubmitLock } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Alert, Form, InputNumber, Typography } from 'antd';
import { useEffect } from 'react';
import type { BillingModel, PricingFormData } from '../../config/types';
import css from '../../styles/billing.module.less';
import { formatPricePerMillion, usdPerMillionTokens } from '../../utils/format';

const EditPricingModal: React.FC<{
  open: boolean;
  model: BillingModel | null;
  quotaPerUnit: number;
  onCancel: () => void;
  onOk: (values: PricingFormData) => Promise<void>;
}> = ({ open, model, quotaPerUnit, onCancel, onOk }) => {
  const intl = useIntl();
  const [form] = Form.useForm<PricingFormData>();
  const { loading, guard, run, release } = useSubmitLock();
  const modelRatio = Number(Form.useWatch('model_ratio', form) ?? 0);
  const completionRatio = Number(Form.useWatch('completion_ratio', form) ?? 1);
  const configured = model?.pricing?.configured || {};
  const effective = model?.pricing?.effective || {};
  const tiered =
    configured['billing_setting.billing_mode'] === 'tiered_expr' ||
    effective['billing_setting.billing_mode'] === 'tiered_expr';

  useEffect(() => {
    if (!open || !model) return;
    form.setFieldsValue({
      model_ratio: Number(configured.ModelRatio ?? effective.ModelRatio ?? 0.5),
      completion_ratio: Number(
        configured.CompletionRatio ?? effective.CompletionRatio ?? 2
      ),
      cache_ratio: Number(configured.CacheRatio ?? effective.CacheRatio ?? 1)
    });
  }, [open, model]);

  const handleSubmit = () => guard(() => form.submit());

  const handleFinish = async (values: PricingFormData) => {
    try {
      await run(() => onOk(values));
    } catch (error) {
      release();
    }
  };

  const inputPrice = usdPerMillionTokens(modelRatio, quotaPerUnit);
  const outputPrice = usdPerMillionTokens(
    modelRatio,
    quotaPerUnit,
    completionRatio
  );

  return (
    <FormDrawer
      title={intl.formatMessage(
        { id: 'billing.pricing.editTitle' },
        { name: model?.name || '' }
      )}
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
        {tiered ? (
          <Form.Item>
            <Alert
              type="warning"
              showIcon
              title={intl.formatMessage({
                id: 'billing.pricing.tieredSwitchHint'
              })}
            />
          </Form.Item>
        ) : null}
        <Form.Item
          name="model_ratio"
          label={intl.formatMessage({ id: 'billing.pricing.modelRatio' })}
          extra={intl.formatMessage({ id: 'billing.pricing.modelRatioHelp' })}
          rules={[
            {
              required: true,
              message: intl.formatMessage(
                { id: 'common.form.rule.input' },
                {
                  name: intl.formatMessage({
                    id: 'billing.pricing.modelRatio'
                  })
                }
              )
            }
          ]}
        >
          <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="completion_ratio"
          label={intl.formatMessage({
            id: 'billing.pricing.completionRatio'
          })}
          extra={intl.formatMessage({
            id: 'billing.pricing.completionRatioHelp'
          })}
          rules={[
            {
              required: true,
              message: intl.formatMessage(
                { id: 'common.form.rule.input' },
                {
                  name: intl.formatMessage({
                    id: 'billing.pricing.completionRatio'
                  })
                }
              )
            }
          ]}
        >
          <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="cache_ratio"
          label={intl.formatMessage({ id: 'billing.pricing.cacheRatio' })}
          extra={intl.formatMessage({ id: 'billing.pricing.cacheRatioHelp' })}
          rules={[
            {
              required: true,
              message: intl.formatMessage(
                { id: 'common.form.rule.input' },
                {
                  name: intl.formatMessage({
                    id: 'billing.pricing.cacheRatio'
                  })
                }
              )
            }
          ]}
        >
          <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
        </Form.Item>
        <div className={css.previewBox}>
          <Typography.Text type="secondary">
            {intl.formatMessage({ id: 'billing.pricing.previewTitle' })}
          </Typography.Text>
          <div style={{ marginTop: 6 }}>
            <Typography.Text>
              {intl.formatMessage(
                { id: 'billing.pricing.previewInput' },
                {
                  price: formatPricePerMillion(modelRatio, quotaPerUnit)
                }
              )}
            </Typography.Text>
            <br />
            <Typography.Text>
              {intl.formatMessage(
                { id: 'billing.pricing.previewOutput' },
                {
                  price: formatPricePerMillion(
                    modelRatio,
                    quotaPerUnit,
                    completionRatio
                  )
                }
              )}
            </Typography.Text>
          </div>
          <Typography.Text
            type="secondary"
            style={{ fontSize: 'var(--ant-font-size-sm)' }}
          >
            {intl.formatMessage(
              { id: 'billing.pricing.previewFormula' },
              {
                input: inputPrice.toFixed(4),
                output: outputPrice.toFixed(4)
              }
            )}
          </Typography.Text>
        </div>
      </Form>
    </FormDrawer>
  );
};

export default EditPricingModal;
