/**
 * Auth Navigation Layout
 * Defines the navigation structure for authentication screens
 */

import { Stack } from 'expo-router';
import React from 'react';
import { useAuth } from '../../lib/hooks/useAuth';

export default function AuthLayout() {
  const { state } = useAuth();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
        cardStyle: { backgroundColor: 'white' },
      }}
    >
      {/* Splash Screen */}
      <Stack.Screen
        name="splash"
        options={{
          animationEnabled: false,
        }}
      />

      {/* Login Screen */}
      <Stack.Screen
        name="login"
        options={{
          cardStyle: { backgroundColor: '#F8F9FB' },
        }}
      />

      {/* OTP Verification Screen */}
      <Stack.Screen
        name="otp"
        options={{
          gestureEnabled: false,
        }}
      />

      {/* Signup Screen */}
      <Stack.Screen
        name="signup"
        options={{
          gestureEnabled: false,
        }}
      />

      {/* Email Login Screen (to be implemented) */}
      <Stack.Screen
        name="email-login"
        options={{
          cardStyle: { backgroundColor: '#F8F9FB' },
        }}
      />
    </Stack>
  );
}
