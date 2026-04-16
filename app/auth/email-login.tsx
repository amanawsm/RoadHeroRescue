/**
 * Email & Password Login Screen
 * Alternative authentication method
 */

import { MaterialIcons } from '@expo/vector-icons';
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
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { BounceIn, FadeIn } from 'react-native-reanimated';
import { PrimaryButton } from '../../components/auth/PrimaryButton';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../constants/Theme';
import { useAuth } from '../../lib/hooks/useAuth';
import { isValidEmail } from '../../lib/utils/validation';

export default function EmailLoginScreen() {
  const router = useRouter();
  const { emailLogin, state } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleLogin = async () => {
    const newErrors: Record<string, string> = {};

    if (!isValidEmail(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!password || password.length < 6) {
      newErrors.password = 'Please enter your password';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await emailLogin(email, password);
      router.replace('/(tabs)');
    } catch (error: any) {
      setErrors({
        general: error.response?.data?.message || 'Login failed',
      });
    }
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
              onPress={() => router.back()}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Go back to login"
            >
              <MaterialIcons name="arrow-back" size={24} color={Colors.navy} />
            </TouchableOpacity>

            <Text style={styles.title}>Sign In with Email</Text>
            <Text style={styles.subtitle}>Enter your credentials to continue</Text>
          </Animated.View>

          {/* General Error */}
          {errors.general && (
            <Animated.View style={styles.errorContainer} entering={BounceIn.duration(300)}>
              <MaterialIcons name="error-outline" size={20} color={Colors.error} />
              <Text style={styles.errorText}>{errors.general}</Text>
            </Animated.View>
          )}

          {/* Email Input */}
          <Animated.View style={styles.formGroup} entering={BounceIn.delay(200).duration(600)}>
            <Text style={styles.label}>Email Address</Text>
            <View
              style={[
                styles.inputWrapper,
                errors.email && styles.inputWrapperError,
              ]}
            >
              <MaterialIcons name="mail" size={20} color={Colors.gray[400]} />
              <TextInput
                style={styles.input}
                placeholder="name@example.com"
                placeholderTextColor={Colors.gray[300]}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setErrors({ ...errors, email: '' });
                }}
                editable={!state.isLoading}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            {errors.email && <Text style={styles.errorMsg}>{errors.email}</Text>}
          </Animated.View>

          {/* Password Input */}
          <Animated.View style={styles.formGroup} entering={BounceIn.delay(400).duration(600)}>
            <Text style={styles.label}>Password</Text>
            <View
              style={[
                styles.inputWrapper,
                errors.password && styles.inputWrapperError,
              ]}
            >
              <MaterialIcons name="lock" size={20} color={Colors.gray[400]} />
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor={Colors.gray[300]}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setErrors({ ...errors, password: '' });
                }}
                editable={!state.isLoading}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              >
                <MaterialIcons
                  name={showPassword ? 'visibility' : 'visibility-off'}
                  size={20}
                  color={Colors.gray[400]}
                />
              </TouchableOpacity>
            </View>
            {errors.password && <Text style={styles.errorMsg}>{errors.password}</Text>}
          </Animated.View>

          {/* Forgot Password Link */}
          <Animated.View
            style={styles.forgotContainer}
            entering={BounceIn.delay(600).duration(600)}
          >
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Forgot password"
            >
              <Text style={styles.forgotLink}>Forgot Password?</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Sign In Button */}
          <Animated.View entering={BounceIn.delay(800).duration(600)}>
            <PrimaryButton
              title="Sign In"
              onPress={handleLogin}
              loading={state.isLoading}
              disabled={!email || !password || state.isLoading}
              style={styles.submitButton}
            />
          </Animated.View>

          {/* Footer */}
          <Animated.View style={styles.footer} entering={FadeIn.delay(1000).duration(400)}>
            <Text style={styles.footerText}>
              Don't have an account?{' '}
              <Text style={styles.footerLink}>Sign up with phone</Text>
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
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.gray[600],
    lineHeight: Typography.lineHeight.normal,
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
    marginBottom: Spacing.lg,
  },
  errorText: {
    marginLeft: Spacing.md,
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
    fontWeight: '500',
    flex: 1,
  },
  formGroup: {
    marginBottom: Spacing.xl,
  },
  label: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.navy,
    marginBottom: Spacing.md,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.gray[300],
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.white,
    ...Shadows.sm,
  },
  inputWrapperError: {
    borderColor: Colors.error,
    backgroundColor: Colors.error + '10',
  },
  input: {
    flex: 1,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    fontSize: Typography.fontSize.base,
    color: Colors.navy,
  },
  errorMsg: {
    color: Colors.error,
    fontSize: Typography.fontSize.xs,
    marginTop: Spacing.xs,
    fontWeight: '500',
  },
  forgotContainer: {
    alignItems: 'flex-end',
    marginBottom: Spacing.xl,
  },
  forgotLink: {
    fontSize: Typography.fontSize.sm,
    color: Colors.orange,
    fontWeight: '600',
  },
  submitButton: {
    marginBottom: Spacing.xl,
  },
  footer: {
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  footerText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.gray[600],
  },
  footerLink: {
    color: Colors.orange,
    fontWeight: '700',
  },
});
