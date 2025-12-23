import React from 'react';
import type { TextProps } from 'react-native';
import { I18nManager, StyleSheet, Text as NNText } from 'react-native';
import { twMerge } from 'tailwind-merge';

import type { TxKeyPath } from '@/lib/i18n';
import { translate } from '@/lib/i18n';

interface Props extends TextProps {
  className?: string;
  tx?: TxKeyPath;
}

export function Text({ className = '', style, tx, children, ...props }: Props) {
  const textStyle = React.useMemo(
    () => twMerge('font-base_400', className),
    [className],
  );
  const direction: 'rtl' | 'ltr' = I18nManager.isRTL ? 'rtl' : 'ltr';

  const nStyle = React.useMemo(
    () =>
      StyleSheet.flatten([
        {
          writingDirection: direction,
        },
        style,
      ]),
    [style, direction],
  );
  return (
    <NNText className={textStyle} style={nStyle} {...props}>
      {tx ? translate(tx) : children}
    </NNText>
  );
}
