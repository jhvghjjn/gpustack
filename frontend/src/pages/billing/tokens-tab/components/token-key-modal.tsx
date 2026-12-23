import { Input as CInput, CopyButton, ModalFooter } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Alert, Modal } from 'antd';
import css from '../../styles/billing.module.less';

const TokenKeyModal: React.FC<{
  open: boolean;
  tokenKey: string;
  onClose: () => void;
}> = ({ open, tokenKey, onClose }) => {
  const intl = useIntl();
  return (
    <Modal
      open={open}
      title={intl.formatMessage({ id: 'billing.tokens.keyTitle' })}
      onCancel={onClose}
      width={600}
      footer={
        <ModalFooter
          onOk={onClose}
          okText={intl.formatMessage({ id: 'common.button.done' })}
          showCancelBtn={false}
        />
      }
    >
      <Alert
        type="warning"
        showIcon
        title={intl.formatMessage({ id: 'billing.tokens.keyWarning' })}
        style={{ marginBottom: 16 }}
      />
      <div className={css.keyBox}>
        <CInput.Input
          label={intl.formatMessage({ id: 'billing.tokens.keyLabel' })}
          value={tokenKey}
          addAfter={
            <CopyButton
              text={tokenKey}
              shape="default"
              size="middle"
              type="text"
            />
          }
        />
      </div>
    </Modal>
  );
};

export default TokenKeyModal;
