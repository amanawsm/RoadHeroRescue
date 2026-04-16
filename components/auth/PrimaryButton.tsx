/**
 * Primary Button Component
 * Used for all primary actions in auth flow
 */

import React from 'react';
import {
    ActivityIndicator,
    Text,
    TextStyle,
    TouchableOpacity,
    ViewStyle
} from 'react-native';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../constants/Theme';

export interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  icon?: React.ReactNode;
  style?: ViewStyle;
  testID?: string;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  size = 'large',
  icon,
  style,
  testID,
}) => {
  const isDisabled = disabled || loading;

  const getButtonStyles = (): ViewStyle => {
    const baseStyles: ViewStyle = {
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: BorderRadius.lg,
      flexDirection: 'row',
      ...Shadows.md,
    };

    const sizeStyles: Record<string, ViewStyle> = {
      small: { paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg },
      medium: { paddingVertical: Spacing.lg, paddingHorizontal: Spacing.xl },
      large: { paddingVertical: Spacing.lg, paddingHorizontal: Spacing.xl, minHeight: 54 },
    };

    return {
      ...baseStyles,
      ...sizeStyles[size],
      opacity: isDisabled ? 0.6 : 1,
    };
  };

  const getTextStyles = (): TextStyle => {
    const textSizes: Record<string, number> = {
      small: Typography.fontSize.sm,
      medium: Typography.fontSize.base,
      large: Typography.fontSize.lg,
    };

    const textColors: Record<string, string> = {
      primary: Colors.white,
      secondary: Colors.navy,
      outline: Colors.navy,
    };

    return {
      fontSize: textSizes[size],
      fontWeight: '600',
      color: textColors[variant],
    };
  };

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        style={[
          getButtonStyles(),
          { backgroundColor: Colors.navy },
          style,
        ]}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityHint={loading ? 'Loading' : undefined}
      >
        <Text style={[getTextStyles(), { marginRight: icon ? Spacing.md : 0 }]}>
          {title}
        </Text>
        {loading ? (
          <ActivityIndicator color={Colors.white} size="small" />
        ) : (
          icon && <>{icon}</>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      style={[
        getButtonStyles(),
        variant === 'secondary' && { backgroundColor: Colors.background },
        variant === 'outline' && {
          backgroundColor: Colors.white,
          borderWidth: 2,
          borderColor: Colors.navy,
        },
        style,
      ]}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={loading ? 'Loading' : undefined}
    >
      <Text
        style={[
          getTextStyles(),
          {
            color: variant === 'secondary' ? Colors.orange : Colors.navy,
          },
          { marginRight: icon ? Spacing.md : 0 },
        ]}
      >
        {title}
      </Text>
      {loading ? (
        <ActivityIndicator color={variant === 'secondary' ? Colors.orange : Colors.navy} size="small" />
      ) : (
        icon && <>{icon}</>
      )}
    </TouchableOpacity>
  );
};

export default PrimaryButton;
