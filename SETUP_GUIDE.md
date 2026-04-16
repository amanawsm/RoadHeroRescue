# RoadHero Rescue - Auth Module Setup Guide

Complete setup instructions for integrating the production-ready authentication module.

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- Expo CLI
- iOS Simulator or Android Emulator
- Django backend API running (see API_CONTRACT.md)

## 🚀 Quick Start

### Step 1: Install Dependencies

```bash
cd RoadHeroRescue
npm install

# Install additional auth-related packages
npm install expo-secure-store @react-native-community/datetimepicker expo-linear-gradient expo-sms
```

**Full dependency list** (update your `package.json`):

```json
{
  "dependencies": {
    "react": "18.3.1",
    "react-native": "0.74.3",
    "expo": "~55.0.0",
    "expo-router": "~3.5.15",
    "expo-font": "~12.0.9",
    "expo-splash-screen": "~0.27.5",
    "expo-status-bar": "~1.12.1",
    "expo-linear-gradient": "~13.0.2",
    "expo-secure-store": "~14.0.1",
    "expo-auth-session": "~5.1.1",
    "expo-sms": "~12.3.1",
    "react-native-reanimated": "~3.8.1",
    "react-native-gesture-handler": "~2.14.2",
    "@react-navigation/native": "^6.1.17",
    "@react-navigation/bottom-tabs": "^6.1.1",
    "@react-native-community/datetimepicker": "~8.1.0",
    "@expo/vector-icons": "^14.0.2",
    "axios": "^1.7.0",
    "react-query": "^3.39.3"
  },
  "devDependencies": {
    "@types/react": "~18.2.45",
    "@types/react-native": "~0.73.0",
    "typescript": "~5.3.3"
  }
}
```

### Step 2: Environment Configuration

Create `.env.local` in the project root:

```env
# API Configuration
EXPO_PUBLIC_API_URL=http://your-api-domain.com/api
EXPO_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
EXPO_PUBLIC_FACEBOOK_APP_ID=your-facebook-app-id

# Optional: Feature Flags
EXPO_PUBLIC_ENABLE_SMS_CONSENT=true
EXPO_PUBLIC_DEBUG_MODE=false
```

### Step 3: Update app.json Configuration

Add these to your `app.json` for better integration:

```json
{
  "expo": {
    "plugins": [
      "expo-router",
      [
        "expo-font",
        {
          "fonts": ["./assets/fonts/SpaceMono-Regular.ttf"]
        }
      ],
      [
        "expo-linear-gradient"
      ],
      [
        "expo-sms"
      ]
    ],
    "scheme": "roadhero",
    "deepLinking": {
      "enabled": true,
      "prefixes": ["roadhero://"]
    },
    "android": {
      "package": "com.roadhero.rescue",
      "googleServicesFile": "./google-services.json"
    },
    "ios": {
      "bundleIdentifier": "com.roadhero.rescue",
      "googleServicesFile": "./GoogleService-Info.plist"
    }
  }
}
```

### Step 4: Verify File Structure

Ensure all files are created in the correct locations:

```
✅ app/
   ├── auth/
   │   ├── _layout.tsx
   │   ├── splash.tsx
   │   ├── login.tsx
   │   ├── otp.tsx
   │   ├── signup.tsx
   │   └── email-login.tsx
   └── _layout.tsx (updated)

✅ lib/
   ├── api/
   │   └── client.ts
   ├── context/
   │   └── AuthContext.tsx
   ├── hooks/
   │   └── useAuth.ts
   └── utils/
       └── validation.ts

✅ components/
   └── auth/
       ├── OTPInput.tsx
       ├── PhoneInput.tsx
       ├── PrimaryButton.tsx
       └── ResendTimer.tsx

✅ constants/
   └── Theme.ts

✅ Documentation files:
   ├── AUTHENTICATION_README.md
   ├── API_CONTRACT.md
   └── SETUP_GUIDE.md
```

### Step 5: Update TypeScript Configuration

Ensure `tsconfig.json` includes proper path aliases:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

## 🔐 OAuth Configuration

### Google OAuth Setup

1. **Create OAuth credentials** on Google Cloud Console
2. **Configure OAuth consent screen** (External)
3. **Create OAuth 2.0 credentials** for Android/iOS
4. **Add to Expo Auth Session**:

```typescript
// In AuthContext or dedicated OAuth service
import * as Google from 'expo-auth-session/providers/google';

const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
  clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
});

const handleGoogleLogin = async () => {
  const result = await promptAsync();
  if (result?.type === 'success') {
    const { id_token } = result.params;
    await googleLogin(id_token);
  }
};
```

### Facebook OAuth Setup

1. **Create Facebook App** on developers.facebook.com
2. **Configure Facebook Login** for Native
3. **Add package name/bundle ID**
4. **Implement with Expo Auth Session**:

```typescript
import * as Facebook from 'expo-auth-session/providers/facebook';

const [request, response, promptAsync] = Facebook.useAuthRequest({
  clientId: process.env.EXPO_PUBLIC_FACEBOOK_APP_ID,
});

const handleFacebookLogin = async () => {
  const result = await promptAsync();
  if (result?.type === 'success') {
    const { access_token } = result.params;
    await facebookLogin(access_token);
  }
};
```

## 🔄 Navigation Testing

### Test the Auth Flow

```typescript
// From any screen, test navigation:
import { useRouter } from 'expo-router';
import { useAuth } from '@/lib/hooks/useAuth';

export default function TestScreen() {
  const router = useRouter();
  const { state } = useAuth();

  return (
    <View>
      <Text>Token: {state.userToken ? 'Exists' : 'None'}</Text>
      <Button
        title="Go to Splash"
        onPress={() => router.push('/auth/splash')}
      />
    </View>
  );
}
```

## 🧪 Testing Checklist

### Manual Testing

- [ ] Splash screen animation plays (2.5s)
- [ ] Phone input accepts and formats numbers
- [ ] Country code picker works
- [ ] OTP sends and displays timer
- [ ] Individual OTP inputs auto-advance
- [ ] 6-digit completion triggers verification
- [ ] Resend button appears after timer ends
- [ ] Signup form validates all fields
- [ ] Date picker limits to 18+ age
- [ ] Address suggestions appear (mock)
- [ ] State dropdown works
- [ ] Error messages display properly
- [ ] Loading states prevent double-submit
- [ ] Navigation flow is smooth

### Authentication Testing

```bash
# Start the app
npx expo start

# Test these flows:
1. Phone login → OTP → Success
2. Phone login → OTP → User Not Found → Signup
3. Sign up → All fields → Account created
4. Token persistence → Close app → Still logged in
5. Token expiration → Refresh token flow
```

### API Integration Testing

```typescript
// Test API endpoints manually
import { AuthAPI } from '@/lib/api/client';

// Send OTP
const result = await AuthAPI.sendOTP('+15551234567');
console.log('OTP sent:', result);

// Verify OTP
const verified = await AuthAPI.verifyOTP('+15551234567', '123456');
console.log('Verification result:', verified);

// Signup
const signup = await AuthAPI.signup({
  phone: '+15551234567',
  first_name: 'John',
  last_name: 'Doe',
  date_of_birth: '1990-01-15',
  gender: 'M',
  street: '123 Main Street',
  city: 'New York',
  state: 'NY',
  zip_code: '10001',
});
console.log('Signup result:', signup);
```

## 🐛 Debugging

### Enable Debug Logging

Add to `AuthContext.tsx`:

```typescript
// In the interceptor
if (process.env.EXPO_PUBLIC_DEBUG_MODE) {
  console.log('[AUTH]', action.type, action.payload);
}
```

### Check Token Storage

```typescript
import { TokenManager } from '@/lib/api/client';

// In a test component
const checkTokens = async () => {
  const access = await TokenManager.getAccessToken();
  const refresh = await TokenManager.getRefreshToken();
  console.log('Access token:', access?.substring(0, 20) + '...');
  console.log('Refresh token:', refresh?.substring(0, 20) + '...');
};
```

### Network Requests

```typescript
// Enable Axios logging
import apiClient from '@/lib/api/client';

if (process.env.EXPO_PUBLIC_DEBUG_MODE) {
  apiClient.interceptors.request.use(config => {
    console.log('📤 Request:', config.method?.toUpperCase(), config.url);
    return config;
  });

  apiClient.interceptors.response.use(
    response => {
      console.log('✅ Response:', response.status, response.config.url);
      return response;
    },
    error => {
      console.error('❌ Error:', error.response?.status, error.config.url);
      return Promise.reject(error);
    }
  );
}
```

## 🚨 Common Issues & Fixes

### Issue: "Cannot find module '@/lib/context/AuthContext'"
**Fix**: Verify path aliases in `tsconfig.json` and file structure

### Issue: "OTP input not receiving focus"
**Fix**: Ensure `autoFocus={true}` on first OTPInput

### Issue: "Tokens not persisting after app restart"
**Fix**: 
1. Verify `expo-secure-store` is installed
2. Check `TokenManager.getAccessToken()` in bootstrap effect
3. Ensure `useEffect` runs on app mount

### Issue: "Navigation loops between auth and app"
**Fix**:
1. Check `initialRouteName` in root layout
2. Verify token state is properly managed
3. Ensure `RootLayoutNav` reads correct auth state

### Issue: "Password reset flow incomplete"
**Fix**: Implement deep linking handler in app:

```typescript
useEffect(() => {
  const subscription = Linking.addEventListener('url', ({ url }) => {
    // Handle reset link like: roadhero://auth/reset-password?token=xxx
    const route = url.replace(/.*?:\/\//g, '');
    const routeName = route.split('/')[0];
    const params = new URLSearchParams(route.split('?')[1]);

    if (routeName === 'reset-password') {
      router.push({
        pathname: '/auth/reset-password',
        params: { token: params.get('token') },
      });
    }
  });

  return () => subscription.remove();
}, []);
```

## 📱 Platform-Specific Notes

### iOS

- Ensure `Info.plist` includes proper privacy descriptions
- SMS User Consent API not available on iOS
- OAuth redirect URI must match bundle ID

### Android

- Add SMS permission to `AndroidManifest.xml`
- Configure Google Play Services for SMS Consent API
- Ensure package name matches OAuth configuration

## 📦 Optional Integrations

### Integrate Google Places for Address Autocomplete

```bash
npm install react-native-google-places-web-based
```

Update address component:

```typescript
import GooglePlacesInput from 'react-native-google-places-web-based';

<GooglePlacesInput
  apiKey={process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY}
  onPlaceSelected={(place) => {
    // Auto-populate address fields
    const { formatted_address, address_components } = place;
  }}
/>
```

### Add Firebase for Analytics

```bash
npm install @react-native-firebase/app @react-native-firebase/analytics
```

Track auth events:

```typescript
import analytics from '@react-native-firebase/analytics';

const handlePhoneSubmit = async () => {
  try {
    await sendOTP(phone);
    await analytics().logEvent('otp_sent', {
      phone_country: countryCode,
    });
  } catch (error) {
    await analytics().logEvent('otp_failed', {
      error: error.message,
    });
  }
};
```

## 🔄 Deployment Checklist

### Before Production

- [ ] All environment variables configured
- [ ] API endpoints verified
- [ ] HTTPS enforced
- [ ] OAuth credentials created for production
- [ ] Error logging implemented
- [ ] Rate limiting tested
- [ ] Token refresh tested
- [ ] Offline fallback implemented
- [ ] Security review completed
- [ ] Performance profiling done
- [ ] Accessibility audit passed
- [ ] Beta testing completed

### Environment-Specific Configs

```env
# Development
EXPO_PUBLIC_API_URL=http://localhost:8000/api
EXPO_PUBLIC_DEBUG_MODE=true

# Staging
EXPO_PUBLIC_API_URL=https://staging-api.roadherorescue.com/api
EXPO_PUBLIC_DEBUG_MODE=false

# Production
EXPO_PUBLIC_API_URL=https://api.roadherorescue.com/api
EXPO_PUBLIC_DEBUG_MODE=false
```

## 📞 Support & Troubleshooting

For issues:
1. Check the comprehensive README in `AUTHENTICATION_README.md`
2. Review API contract in `API_CONTRACT.md`
3. Check React Native docs
4. Check Expo docs
5. Contact the development team

## 📚 Additional Resources

- [Expo Documentation](https://docs.expo.dev/)
- [Reanimated Documentation](https://docs.swmansion.com/react-native-reanimated/)
- [React Navigation](https://reactnavigation.org/)
- [Axios Documentation](https://axios-http.com/)
- [JWT.io](https://jwt.io/)

---

**Setup Complete!** ✅

Your RoadHero Rescue authentication module is ready for development and deployment.

Run `npx expo start` to launch the app.

---

**Last Updated**: April 2026  
**Setup Version**: 1.0.0
