import React from 'react';
import { PressableProps, View } from 'react-native';
import { ActivityIndicator, Pressable } from 'react-native';
import { Text } from './Text';
import type { VariantProps } from 'tailwind-variants';
import { tv } from 'tailwind-variants';

const button = tv({
  slots: {
    container: 'my-2 flex flex-row items-center justify-center rounded-md px-4',
    label: 'font-inter text-base font-semibold',
    indicator: 'h-6 text-white',
    icon: 'mx-[8px]',
  },

  variants: {
    variant: {
      default: {
        container: 'bg-primary-500',
        label: 'text-white dark:text-black',
        indicator: 'text-white dark:text-black',
      },
      secondary: {
        container: 'bg-white shadow-xs',
        label: 'text-primary-600',
        indicator: 'text-white',
      },
      outline: {
        container: 'border border-white',
        label: 'text-white',
        indicator: 'text-black dark:text-neutral-100',
      },
      destructive: {
        container: 'bg-red-600',
        label: 'text-white',
        indicator: 'text-white',
      },
      ghost: {
        container: 'bg-transparent',
        label: 'text-textColors-primary',
        indicator: 'text-textColors-primary',
      },
      link: {
        container: 'bg-transparent',
        label: 'text-black',
        indicator: 'text-black',
      },
    },
    size: {
      default: {
        container: 'h-10 px-4',
        label: 'text-base',
      },
      lg: {
        container: 'h-12 px-8',
        label: 'text-xl',
      },
      sm: {
        container: 'h-8 px-3',
        label: 'text-sm',
        indicator: 'h-2',
      },
      icon: { container: 'size-9' },
      contentOnly: {
        container: 'w-auto self-center p-0 m-0',
        label: 'text-base',
      },
    },
    disabled: {
      true: {
        container: 'bg-grey-100',
        label: 'text-grey-500',
        indicator: 'text-grey-400',
      },
    },
    fullWidth: {
      true: {
        container: '',
      },
      false: {
        container: 'self-center',
      },
    },
  },
  defaultVariants: {
    variant: 'default',
    disabled: false,
    fullWidth: true,
    size: 'default',
  },
});

type ButtonVariants = VariantProps<typeof button>;
interface Props extends ButtonVariants, Omit<PressableProps, 'disabled'> {
  label?: string;
  loading?: boolean;
  className?: string;
  textClassName?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<View, Props>(
  (
    {
      label: text,
      loading = false,
      variant = 'default',
      disabled = false,
      size = 'default',
      className = '',
      testID,
      textClassName = 'font-base_500',
      leftIcon,
      rightIcon,
      ...props
    },
    ref,
  ) => {
    const styles = React.useMemo(
      () => button({ variant, disabled, size }),
      [variant, disabled, size],
    );

    return (
      <Pressable
        disabled={disabled || loading}
        className={styles.container({ className })}
        {...props}
        ref={ref}
        testID={testID}>
        {props.children ? (
          props.children
        ) : (
          <>
            {loading ? (
              <ActivityIndicator
                size="small"
                className={styles.indicator()}
                testID={testID ? `${testID}-activity-indicator` : undefined}
              />
            ) : (
              <>
                {leftIcon && <View className={styles.icon()}>{leftIcon}</View>}

                <Text
                  testID={testID ? `${testID}-label` : undefined}
                  className={styles.label({ className: textClassName })}>
                  {text}
                </Text>
                {rightIcon && (
                  <View className={styles.icon()}>{rightIcon}</View>
                )}
              </>
            )}
          </>
        )}
      </Pressable>
    );
  },
);

Button.displayName = 'Button Component';
