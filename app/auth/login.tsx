/**
 * Login Screen
 * Phone entry with country code picker, social options, and forgot password
 */

import { FontAwesome, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { BounceIn, FadeIn } from 'react-native-reanimated';
import { PhoneInput } from '../../components/auth/PhoneInput';
import { PrimaryButton } from '../../components/auth/PrimaryButton';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../constants/Theme';
import { useAuth } from '../../lib/hooks/useAuth';
import { isValidUSPhone } from '../../lib/utils/validation';

export default function LoginScreen() {
  const router = useRouter();
  const { state, sendOTP, clearError } = useAuth();

  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('US');
  const [showForgotOptions, setShowForgotOptions] = useState(false);
  const [localError, setLocalError] = useState('');

  const handlePhoneChange = (text: string) => {
    setPhone(text);
    setLocalError('');
    clearError();
  };

  const handlePhoneSubmit = async () => {
    if (!isValidUSPhone(phone)) {
      setLocalError('Please enter a valid phone number');
      return;
    }

    try {
      await sendOTP(phone);
      router.push('/auth/otp');
    } catch (error: any) {
      setLocalError(error.response?.data?.message || 'Failed to send OTP');
    }
  };

  const handleGoogleLogin = async () => {
    // Implement Google login with expo-auth-session
    // This is a placeholder
    console.log('Google login not implemented yet');
  };

  const handleFacebookLogin = async () => {
    // Implement Facebook login with expo-auth-session
    // This is a placeholder
    console.log('Facebook login not implemented yet');
  };

  const handleEmailLogin = () => {
    router.push('/auth/email-login');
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
            <View style={styles.logoSmall}>
              <Text style={styles.logoText}>🛣️</Text>
            </View>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Enter your phone to get started</Text>
          </Animated.View>

          {/* Phone Input Section */}
          <Animated.View
            style={styles.formSection}
            entering={BounceIn.delay(200).duration(600)}
          >
            <Text style={styles.label}>Phone Number</Text>
            <PhoneInput
              value={phone}
              onChangeText={handlePhoneChange}
              countryCode={countryCode}
              onCountryCodeChange={setCountryCode}
              error={localError || state.error}
              editable={!state.isLoading}
              autoFocus
            />
          </Animated.View>

          {/* Continue Button */}
          <Animated.View entering={BounceIn.delay(400).duration(600)}>
            <PrimaryButton
              title="Send Verification Code"
              onPress={handlePhoneSubmit}
              loading={state.isLoading}
              disabled={!phone || !!localError}
              style={styles.submitButton}
            />
          </Animated.View>

          {/* Divider */}
          <Animated.View style={styles.dividerContainer} entering={BounceIn.delay(600)}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </Animated.View>

          {/* Social Login Options */}
          <Animated.View style={styles.socialSection} entering={BounceIn.delay(800)}>
            <Text style={styles.socialLabel}>Continue with</Text>

            {/* Google Button */}
            <TouchableOpacity
              style={styles.socialButton}
              onPress={handleGoogleLogin}
              disabled={state.isLoading}
              accessibilityRole="button"
              accessibilityLabel="Continue with Google"
            >
              <FontAwesome name="google" size={20} color={Colors.navy} />
              <Text style={styles.socialButtonText}>Google</Text>
            </TouchableOpacity>

            {/* Facebook Button */}
            <TouchableOpacity
              style={styles.socialButton}
              onPress={handleFacebookLogin}
              disabled={state.isLoading}
              accessibilityRole="button"
              accessibilityLabel="Continue with Facebook"
            >
              <FontAwesome name="facebook" size={20} color={Colors.navy} />
              <Text style={styles.socialButtonText}>Facebook</Text>
            </TouchableOpacity>

            {/* Email/Password Button */}
            <TouchableOpacity
              style={styles.socialButton}
              onPress={handleEmailLogin}
              disabled={state.isLoading}
              accessibilityRole="button"
              accessibilityLabel="Login with email and password"
            >
              <MaterialIcons name="mail" size={20} color={Colors.navy} />
              <Text style={styles.socialButtonText}>Email & Password</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Forgot Password Link */}
          <Animated.View style={styles.forgotSection} entering={BounceIn.delay(1000)}>
            <TouchableOpacity
              onPress={() => setShowForgotOptions(!showForgotOptions)}
              accessibilityRole="button"
              accessibilityLabel="Forgot password options"
            >
              <Text style={styles.forgotLink}>Forgot Password?</Text>
            </TouchableOpacity>

            {showForgotOptions && (
              <View style={styles.forgotOptions}>
                <TouchableOpacity style={styles.forgotOption}>
                  <Text style={styles.forgotOptionText}>Reset via Email</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.forgotOption}>
                  <Text style={styles.forgotOptionText}>Reset via Phone</Text>
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>

          {/* Footer */}
          <Animated.View style={styles.footer} entering={FadeIn.delay(1200).duration(400)}>
            <Text style={styles.footerText}>
              Don't have an account?{' '}
              <Text style={styles.footerLink}>Sign up</Text>
            </Text>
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
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
  },
  logoSmall: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  logoText: {
    fontSize: 28,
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
  formSection: {
    marginBottom: Spacing['2xl'],
  },
  label: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.navy,
    marginBottom: Spacing.md,
  },
  submitButton: {
    marginBottom: Spacing.xl,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing['2xl'],
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.gray[200],
  },
  dividerText: {
    marginHorizontal: Spacing.md,
    fontSize: Typography.fontSize.sm,
    color: Colors.gray[500],
    fontWeight: '500',
  },
  socialSection: {
    marginBottom: Spacing['2xl'],
  },
  socialLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.gray[600],
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.gray[200],
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    backgroundColor: Colors.white,
    ...Shadows.sm,
  },
  socialButtonText: {
    marginLeft: Spacing.md,
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.navy,
  },
  forgotSection: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  forgotLink: {
    fontSize: Typography.fontSize.base,
    color: Colors.orange,
    fontWeight: '600',
  },
  forgotOptions: {
    marginTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.gray[200],
    paddingTop: Spacing.md,
    width: '100%',
  },
  forgotOption: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray[100],
  },
  forgotOptionText: {
    fontSize: Typography.fontSize.base,
    color: Colors.navy,
    fontWeight: '500',
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  footerText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.gray[600],
    textAlign: 'center',
  },
  footerLink: {
    color: Colors.orange,
    fontWeight: '700',
  },
});
