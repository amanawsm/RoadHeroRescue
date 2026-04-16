/**
 * OTP Input Component
 * Six individual input boxes with auto-focus and pulse animation
 */

import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    StyleSheet,
    TextInput
} from 'react-native';
import { BorderRadius, Colors, Shadows, Spacing } from '../../constants/Theme';

export interface OTPInputProps {
  value: string;
  onChangeText: (text: string) => void;
  length?: number;
  onComplete?: (otp: string) => void;
  testID?: string;
  autoFocus?: boolean;
  editable?: boolean;
  error?: boolean;
}

export const OTPInput: React.FC<OTPInputProps> = ({
  value,
  onChangeText,
  length = 6,
  onComplete,
  testID,
  autoFocus = true,
  editable = true,
  error = false,
}) => {
  const inputRefs = useRef<TextInput[]>([]);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  // Shake animation for errors
  useEffect(() => {
    if (error) {
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 1,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -1,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 1,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 50,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [error, shakeAnim]);

  const handleChange = (text: string, index: number) => {
    // Allow only digits
    const digit = text.replace(/[^\d]/g, '').slice(-1);

    // Build new OTP string
    const otpArray = value.split('');
    otpArray[index] = digit;
    const newOTP = otpArray.slice(0, length).join('');

    onChangeText(newOTP);

    // Auto-focus to next input if digit entered
    if (digit && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
      setFocusedIndex(index + 1);
    } else if (!digit && index > 0) {
      // Focus to previous on backspace
      inputRefs.current[index - 1]?.focus();
      setFocusedIndex(index - 1);
    }

    // Call onComplete if OTP is full
    if (newOTP.length === length && onComplete) {
      onComplete(newOTP);
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !value[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      setFocusedIndex(index - 1);
    }
  };

  const translateX = shakeAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: [-10, 10],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateX }],
        },
      ]}
      testID={testID}
    >
      {Array.from({ length }).map((_, index) => (
        <TextInput
          key={index}
          ref={(ref) => {
            if (ref) inputRefs.current[index] = ref;
          }}
          style={[
            styles.input,
            focusedIndex === index && styles.inputFocused,
            error && styles.inputError,
            !value[index] && styles.inputEmpty,
          ]}
          keyboardType="number-pad"
          maxLength={1}
          value={value[index] || ''}
          onChangeText={(text) => handleChange(text, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          onFocus={() => setFocusedIndex(index)}
          onBlur={() => setFocusedIndex(-1)}
          autoFocus={autoFocus && index === 0}
          editable={editable}
          contextMenuHidden
          selectTextOnFocus
          placeholder="0"
          placeholderTextColor={Colors.gray[300]}
          accessibilityLabel={`OTP digit ${index + 1}`}
          accessibilityHint={`Enter digit ${index + 1} of ${length}`}
        />
      ))}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: Spacing.xl,
  },
  input: {
    width: 48,
    height: 60,
    borderWidth: 2,
    borderColor: Colors.gray[300],
    borderRadius: BorderRadius.lg,
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
    color: Colors.navy,
    backgroundColor: Colors.white,
    ...Shadows.sm,
  },
  inputFocused: {
    borderColor: Colors.orange,
    backgroundColor: Colors.gray[50],
  },
  inputEmpty: {
    color: Colors.gray[300],
  },
  inputError: {
    borderColor: Colors.error,
    backgroundColor: Colors.error + '10',
  },
});

export default OTPInput;
