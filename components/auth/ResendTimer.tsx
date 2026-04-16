/**
 * Resend Timer Component
 * Countdown timer with pulse animation when complete
 */

import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, Spacing, Typography } from '../../constants/Theme';

export interface ResendTimerProps {
  duration?: number; // in seconds
  onResendPress: () => void;
  onComplete?: () => void;
}

export const ResendTimer: React.FC<ResendTimerProps> = ({
  duration = 60,
  onResendPress,
  onComplete,
}) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isComplete, setIsComplete] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (timeLeft === 0) {
      setIsComplete(true);
      onComplete?.();

      // Start pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 500,
            useNativeDriver: false,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: false,
          }),
        ])
      ).start();

      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onComplete, pulseAnim]);

  const handleResend = () => {
    setTimeLeft(duration);
    setIsComplete(false);
    pulseAnim.setValue(1);
    onResendPress();
  };

  const formatTime = (seconds: number): string => {
    return String(seconds).padStart(2, '0');
  };

  if (isComplete) {
    return (
      <Animated.View style={[styles.container, { transform: [{ scale: pulseAnim }] }]}>
        <TouchableOpacity
          onPress={handleResend}
          style={styles.resendButton}
          accessibilityRole="button"
          accessibilityLabel="Resend OTP"
        >
          <MaterialIcons name="refresh" size={18} color={Colors.orange} />
          <Text style={styles.resendText}>Resend Code</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.timerText}>Resend in {formatTime(timeLeft)}s</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: Spacing.lg,
  },
  timerText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.gray[600],
    fontWeight: '500',
  },
  resendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  resendText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.orange,
    fontWeight: '600',
    marginLeft: Spacing.xs,
  },
});

export default ResendTimer;
