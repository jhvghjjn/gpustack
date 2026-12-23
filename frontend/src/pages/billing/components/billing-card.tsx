import { CardWrapper } from '@gpustack/core-ui';
import type { CSSProperties, ReactNode } from 'react';

export default function BillingCard({
  children,
  style
}: {
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <CardWrapper
      style={{
        height: '100%',
        minWidth: 0,
        paddingBlock: 'var(--ant-padding)',
        paddingInline: 'var(--ant-padding-lg)',
        ...style
      }}
    >
      {children}
    </CardWrapper>
  );
}
