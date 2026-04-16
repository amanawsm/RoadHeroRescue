/**
 * Splash Screen
 * Animated splash with logo morph transition to login
 */

import { useFocusEffect } from '@react-navigation/native';
import React from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import Animated, {
    Extrapolate,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography } from '../../constants/Theme';

export interface SplashScreenProps {
  onAnimationComplete?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onAnimationComplete }) => {
  const progress = useSharedValue(0);

  useFocusEffect(
    React.useCallback(() => {
      // Start animation when screen is focused
      progress.value = withTiming(1, { duration: 2500 }, () => {
        onAnimationComplete?.();
      });
    }, [progress, onAnimationComplete])
  );

  // Logo animation (scale and position)
  const logoAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(progress.value, [0, 0.6, 1], [1, 1, 0.6], Extrapolate.CLAMP);
    const translateY = interpolate(
      progress.value,
      [0, 0.6, 1],
      [0, 0, -40],
      Extrapolate.CLAMP
    );

    return {
      transform: [{ scale }, { translateY }],
    };
  });

  // Text opacity animation
  const textAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(progress.value, [0.4, 0.8, 1], [1, 0.5, 0], Extrapolate.CLAMP);

    return {
      opacity,
    };
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.navy} />

      <View style={styles.content}>
        {/* Animated Logo */}
        <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
          <View style={styles.logo}>
            {/* Replace with your actual logo - using a placeholder */}
            <Text style={styles.logoEmoji}>🛣️</Text>
          </View>
        </Animated.View>

        {/* Animated Tagline */}
        <Animated.Text style={[styles.tagline, textAnimatedStyle]}>
          Help is on the way
        </Animated.Text>

        {/* Animated Subtext */}
        <Animated.View style={[styles.subContainer, textAnimatedStyle]}>
          <Text style={styles.subtext}>Fast. Reliable. Always Here.</Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  logoContainer: {
    marginBottom: Spacing.xl,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.orange,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  logoEmoji: {
    fontSize: 60,
  },
  tagline: {
    fontSize: Typography.fontSize['3xl'],
    fontWeight: '700',
    color: Colors.white,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  subContainer: {
    paddingHorizontal: Spacing.xl,
  },
  subtext: {
    fontSize: Typography.fontSize.lg,
    color: Colors.gray[100],
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed,
  },
});

export default SplashScreen;
