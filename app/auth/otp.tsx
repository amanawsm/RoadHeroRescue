/**
 * OTP Verification Screen
 * 6-digit OTP input with auto-focus, resend timer, and error handling
 */

import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { BounceIn, FadeIn } from 'react-native-reanimated';
import { OTPInput } from '../../components/auth/OTPInput';
import { PrimaryButton } from '../../components/auth/PrimaryButton';
import { ResendTimer } from '../../components/auth/ResendTimer';
import { BorderRadius, Colors, Spacing, Typography } from '../../constants/Theme';
import { useAuth } from '../../lib/hooks/useAuth';

export default function OTPScreen() {
  const router = useRouter();
  const { state, verifyOTP, sendOTP } = useAuth();

  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [localError, setLocalError] = useState('');
  const [isResending, setIsResending] = useState(false);

  // SMS User Consent API for Android (optional enhancement)
  // To enable: install expo-sms and uncomment the code below
  // This allows auto-reading OTP from incoming SMS messages
  /*
  useEffect(() => {
    const requestSMSPermission = async () => {
      if (Platform.OS === 'android') {
        try {
          const isAvailable = await SMS.isAvailableAsync();
          if (isAvailable) {
            // Implement SMS User Consent API for auto-read OTP
            // This requires Google Play Services setup
            console.log('SMS consent available');
          }
        } catch (error) {
          console.log('SMS consent not available:', error);
        }
      }
    };

    requestSMSPermission();
  }, []);
  */

  const handleOTPChange = (text: string) => {
    setOtp(text);
    setOtpError(false);
    setLocalError('');
  };

  const handleOTPComplete = async (completedOTP: string) => {
    try {
      const result = await verifyOTP(completedOTP);

      if (result === 'user_not_found') {
        // Redirect to signup with phone pre-filled
        router.push({
          pathname: '/auth/signup',
          params: { phone: state.otpPhone },
        });
      } else if (result === 'success') {
        // User logged in successfully
        router.replace('/(tabs)');
      }
    } catch (error: any) {
      setOtpError(true);
      setLocalError(error.response?.data?.message || 'Invalid OTP');
    }
  };

  const handleVerifyManually = async () => {
    if (otp.length !== 6) {
      setOtpError(true);
      setLocalError('Please enter a 6-digit code');
      return;
    }

    await handleOTPComplete(otp);
  };

  const handleResend = async () => {
    setIsResending(true);
    setOtp('');
    setOtpError(false);
    setLocalError('');

    try {
      if (state.otpPhone) {
        await sendOTP(state.otpPhone);
        Alert.alert('Success', 'Verification code sent to your phone');
      }
    } catch (error: any) {
      setLocalError(error.response?.data?.message || 'Failed to resend code');
    } finally {
      setIsResending(false);
    }
  };

  const handleChangePhone = () => {
    router.back();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <Animated.View style={styles.header} entering={FadeIn.duration(400)}>
            <TouchableOpacity
              onPress={handleChangePhone}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Go back to login"
            >
              <MaterialIcons name="arrow-back" size={24} color={Colors.navy} />
            </TouchableOpacity>

            <Text style={styles.title}>Verify Your Phone</Text>
            <Text style={styles.subtitle}>
              We sent a 6-digit code to {state.otpPhone}
            </Text>
          </Animated.View>

          {/* OTP Input */}
          <Animated.View entering={BounceIn.delay(200).duration(600)}>
            <Text style={styles.label}>Verification Code</Text>
            <OTPInput
              value={otp}
              onChangeText={handleOTPChange}
              onComplete={handleOTPComplete}
              error={otpError}
              editable={!state.isLoading}
              autoFocus
            />
          </Animated.View>

          {/* Error Message */}
          {localError && (
            <Animated.View
              style={styles.errorContainer}
              entering={BounceIn.duration(300)}
            >
              <MaterialIcons name="error-outline" size={20} color={Colors.error} />
              <Text style={styles.errorText}>{localError}</Text>
            </Animated.View>
          )}

          {/* Verify Button */}
          <Animated.View entering={BounceIn.delay(400).duration(600)}>
            <PrimaryButton
              title="Verify Code"
              onPress={handleVerifyManually}
              loading={state.isLoading}
              disabled={otp.length < 6 || state.isLoading}
              style={styles.verifyButton}
            />
          </Animated.View>

          {/* Resend Timer */}
          <Animated.View entering={BounceIn.delay(600).duration(600)}>
            <ResendTimer
              duration={60}
              onResendPress={handleResend}
              onComplete={() => {
                // Timer complete - user can now resend
              }}
            />
          </Animated.View>

          {/* Change Phone */}
          <Animated.View style={styles.changePhoneContainer} entering={FadeIn.delay(800)}>
            <Text style={styles.changePhoneText}>Didn't receive the code?</Text>
            <TouchableOpacity
              onPress={handleChangePhone}
              accessibilityRole="button"
              accessibilityLabel="Use different phone number"
            >
              <Text style={styles.changePhoneLink}>Use a different phone number</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Info Box */}
          <Animated.View style={styles.infoBox} entering={FadeIn.delay(1000)}>
            <MaterialIcons name="info" size={20} color={Colors.info} />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Standard SMS rates apply</Text>
              <Text style={styles.infoText}>
                You may receive a text message with a confirmation code
              </Text>
            </View>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  header: {
    marginBottom: Spacing['3xl'],
    position: 'relative',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    backgroundColor: Colors.background,
  },
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: '700',
    color: Colors.navy,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.gray[600],
    textAlign: 'center',
    lineHeight: Typography.lineHeight.normal,
  },
  label: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.navy,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.error + '10',
    borderLeftWidth: 4,
    borderLeftColor: Colors.error,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginVertical: Spacing.lg,
  },
  errorText: {
    marginLeft: Spacing.md,
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
    fontWeight: '500',
    flex: 1,
  },
  verifyButton: {
    marginBottom: Spacing.xl,
  },
  changePhoneContainer: {
    alignItems: 'center',
    marginVertical: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.gray[100],
  },
  changePhoneText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.gray[600],
    marginBottom: Spacing.sm,
  },
  changePhoneLink: {
    fontSize: Typography.fontSize.base,
    color: Colors.orange,
    fontWeight: '600',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: Colors.info + '10',
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    marginTop: Spacing.xl,
  },
  infoContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  infoTitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.info,
    marginBottom: Spacing.xs,
  },
  infoText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.gray[600],
    lineHeight: Typography.lineHeight.normal,
  },
});
