# RoadHero Rescue - Authentication Module

Production-ready authentication system for RoadHero Rescue mobile app built with React Native, Expo, and Reanimated 3.

## 📁 Project Structure

```
RoadHeroRescue/
├── app/
│   ├── auth/
│   │   ├── _layout.tsx          # Auth stack navigation
│   │   ├── splash.tsx           # Animated splash screen
│   │   ├── login.tsx            # Phone login screen
│   │   ├── otp.tsx              # OTP verification screen
│   │   ├── signup.tsx           # Multi-step signup form
│   │   └── email-login.tsx      # Email/password login
│   ├── (tabs)/
│   ├── _layout.tsx              # Root navigation with auth flow
│   └── +html.tsx
├── lib/
│   ├── api/
│   │   └── client.ts            # Axios client with JWT interceptors
│   ├── context/
│   │   └── AuthContext.tsx      # Global auth state management
│   ├── hooks/
│   │   └── useAuth.ts           # Custom hook for auth context
│   └── utils/
│       └── validation.ts        # Validation & formatting utilities
├── components/
│   └── auth/
│       ├── OTPInput.tsx         # 6-digit OTP input component
│       ├── PhoneInput.tsx       # Phone input with country picker
│       ├── PrimaryButton.tsx    # Multi-variant button component
│       └── ResendTimer.tsx      # Timer with pulse animation
├── constants/
│   └── Theme.ts                 # Design tokens & theme
└── package.json
```

## 🎨 Design System

### Colors
- **Primary Navy**: `#0A2540` - Deep Safety Navy
- **Accent Orange**: `#FF6B00` - Heroic Orange
- **Background**: `#F8F9FB` - Modern Canvas
- **Comprehensive Grays**: 50-900 scale for hierarchy

### Typography
- Clean, system fonts (no custom fonts required)
- Responsive font scales (xs-4xl)
- Proper line heights for accessibility

### Components
- Smooth animations with Reanimated 3
- Proper shadows and elevation for depth
- Accessibility support with labels and hints

## 🔐 Authentication Flow

### 1. Splash Screen (`splash.tsx`)
- Animated logo morph from centered to header position
- 2.5s animation before transitioning
- Smooth opacity fade for tagline and subtext
- Edge-to-edge navy background

**Animations:**
- Logo scales from 1 to 0.6
- Logo translateY from 0 to -40
- Text opacity fade-out
- Shared Element Transition pattern

### 2. Phone Login (`login.tsx`)
- Country code picker (US/CA/MX/GB defaults)
- Auto-formatted US phone input: `(555) 000-0000`
- Social login buttons (Google, Facebook, Email)
- Forgot password collapsible section

**Key Features:**
- Real-time phone validation
- Visual feedback on country selection
- Staggered animations for sections
- Error state management

### 3. OTP Verification (`otp.tsx`)
- 6 individual digit inputs with auto-focus
- Auto-advance to next field on digit entry
- Shake animation for errors
- 60-second resend timer with pulse animation
- SMS User Consent API support (Android)

**Key Features:**
- Automatic OTP completion
- Manual verification button as fallback
- Resend functionality
- Phone number verification display

### 4. Multi-Step Signup (`signup.tsx`)
- **Step 1**: Personal Info
  - First/Last Name with validation
  - Date picker with age verification (18+ required)
  - Gender selector (Segmented Control style)
  - Progress indicator (50% → 100%)

- **Step 2**: Address Information
  - Google Places autocomplete integration (mock ready)
  - Auto-fill for street, city, state, zip
  - State dropdown selector
  - ZIP code format validation

**Key Features:**
- Two-step form with progress indicator
- Address suggestions with morphing animation
- Modal pickers for date and dropdowns
- Real-time validation feedback

### 5. Email/Password Login (`email-login.tsx`)
- Email input with validation
- Password input with show/hide toggle
- Forgot password link
- Error state management

## 🔗 API Integration

### API Client (`lib/api/client.ts`)

**Features:**
- Axios instance with JWT token management
- Secure token storage using `expo-secure-store`
- Automatic token injection in request headers
- Token refresh interceptor with queue management
- 401 response handling with automatic re-authentication

**Methods:**
```typescript
AuthAPI.sendOTP(phoneNumber)              // Send OTP
AuthAPI.verifyOTP(phoneNumber, otp)       // Verify OTP
AuthAPI.signup(userData)                  // Create new account
AuthAPI.googleLogin(idToken)              // Google OAuth
AuthAPI.facebookLogin(accessToken)        // Facebook OAuth
AuthAPI.emailLogin(email, password)       // Email login
AuthAPI.requestPasswordReset(email)       // Password reset
AuthAPI.logout()                          // Logout
```

### Token Management
```typescript
TokenManager.getAccessToken()             // Retrieve access token
TokenManager.setAccessToken(token)        // Store access token
TokenManager.getRefreshToken()            // Retrieve refresh token
TokenManager.setRefreshToken(token)       // Store refresh token
TokenManager.clearTokens()                // Clear both tokens
```

## 🌐 State Management

### AuthContext (`lib/context/AuthContext.tsx`)

**State Structure:**
```typescript
interface AuthState {
  isLoading: boolean              // Loading state during API calls
  isSignout: boolean              // Signout in progress
  userToken: string | null        // JWT token
  user: User | null               // User data
  error: string | null            // Global error message
  otpSent: boolean                // OTP sent status
  otpPhone: string | null         // Phone number for OTP
}
```

**Actions:**
- `RESTORE_TOKEN`: Bootstrap token on app launch
- `SIGN_IN_START/SUCCESS/ERROR`: Login flow
- `SIGN_OUT`: Logout
- `OTP_SENT`: OTP sent successfully
- `OTP_VERIFIED`: OTP verification complete
- `SET_ERROR/CLEAR_ERROR`: Error management

## 🎯 Key Components

### OTPInput
6-digit input with auto-focus and shake animation on error
```typescript
<OTPInput
  value={otp}
  onChangeText={setOtp}
  onComplete={handleComplete}
  error={hasError}
  length={6}
/>
```

### PhoneInput
Country code picker + formatted phone input
```typescript
<PhoneInput
  value={phone}
  onChangeText={setPhone}
  countryCode={code}
  onCountryCodeChange={setCode}
  error={error}
/>
```

### PrimaryButton
Multi-variant button with loading state
```typescript
<PrimaryButton
  title="Submit"
  onPress={handlePress}
  loading={isLoading}
  variant="primary"    // primary | secondary | outline
  size="large"         // small | medium | large
/>
```

### ResendTimer
Countdown timer with pulse animation
```typescript
<ResendTimer
  duration={60}
  onResendPress={handleResend}
  onComplete={handleTimerComplete}
/>
```

## 🛠 Utility Functions

Located in `lib/utils/validation.ts`:

**Formatting:**
- `formatUSPhone(input)` - Format to (555) 000-0000
- `extractPhoneDigits(phone)` - Get digits only
- `formatDateDisplay(date)` - Format for display
- `formatDateAPI(date)` - Format for API (YYYY-MM-DD)

**Validation:**
- `isValidUSPhone(phone)` - Phone validation
- `isValidEmail(email)` - Email validation
- `isValidOTP(otp)` - 6-digit OTP validation
- `isValidPassword(password)` - Password strength
- `isValidName(name)` - Name validation
- `isValidZipCode(zip)` - ZIP code validation

**Utilities:**
- `calculateAge(dateString)` - Age calculation
- `getPasswordStrength(password)` - Password strength indicator
- `US_STATES` - Array of US states
- `GENDER_OPTIONS` - Array of gender options

## 📱 Navigation Setup

### Root Layout (`app/_layout.tsx`)
- Conditional rendering: Auth stack vs App stack
- AuthProvider wrapping entire app
- Token restoration on app launch

### Auth Routes (`app/auth/_layout.tsx`)
- Splash → Login → (OTP OR Signup) → App
- Gesture disabled for OTP and Signup
- Smooth stack navigation

### Route Params
- Splash → Login (automatic)
- Login → OTP (phone stored in context)
- OTP → Signup (on "user_not_found" status)
- Signup → Main App (on successful account creation)

## 🔒 Security Best Practices

1. **Token Storage**: `expo-secure-store` for secure storage
2. **JWT Refresh**: Automatic token refresh with queue management
3. **Error Handling**: Secure error messages (no token leaks)
4. **Request Validation**: Client-side validation before API calls
5. **HTTPS Only**: Production API calls over HTTPS
6. **No Credential Logging**: Sensitive data excluded from logs

## 📦 Dependencies Required

```json
{
  "react-native": "^0.74.0",
  "react": "^18.3.0",
  "expo": "^55.0.0",
  "expo-router": "^3.0.0",
  "react-native-reanimated": "^3.0.0",
  "react-native-gesture-handler": "^2.0.0",
  "axios": "^1.7.0",
  "expo-secure-store": "^14.0.0",
  "expo-font": "^11.0.0",
  "expo-status-bar": "^1.6.0",
  "@react-native-community/datetimepicker": "^8.0.0",
  "@react-navigation/native": "^6.0.0",
  "@expo/vector-icons": "^14.0.0",
  "expo-linear-gradient": "^13.0.0"
}
```

## 🚀 Installation & Setup

### 1. Install Dependencies
```bash
npm install
# or
yarn install
```

### 2. Configure Environment
Create `.env.local`:
```env
EXPO_PUBLIC_API_URL=http://your-api.com/api
```

### 3. Update Django Backend URLs
Backend endpoints expected:
- `POST /auth/send-otp/` - Send OTP to phone
- `POST /auth/verify-otp/` - Verify OTP
- `POST /auth/signup/` - Create new account
- `POST /auth/google/` - Google OAuth callback
- `POST /auth/facebook/` - Facebook OAuth callback
- `POST /auth/email-login/` - Email/password login
- `POST /auth/password-reset/` - Request password reset
- `POST /auth/logout/` - Logout
- `POST /auth/token/refresh/` - Token refresh

### 4. Run the App
```bash
npx expo start
```

## 🔄 Authentication Flow Diagram

```
┌─────────────┐
│   Splash    │ (2.5s animation)
└──────┬──────┘
       ↓
┌─────────────────┐
│ Phone Login     │
├─────────────────┤
│ • Enter phone   │
│ • Select country│
│ • Social login  │
└──────┬──────────┘
       ↓ (sendOTP)
┌──────────────────┐
│ OTP Verification │
├──────────────────┤
│ • 6 digit input  │
│ • Auto-advance   │
│ • Resend timer   │
└────┬────────┬────┘
     │        │
   (verify) (user_not_found)
     │        │
     ↓        ↓
  Main App  Multi-Step Signup
            ├─ Step 1: Personal
            ├─ Step 2: Address
            └─→ Main App
```

## 🎬 Animation Timings

- **Fast**: 200ms (micro-interactions)
- **Normal**: 300ms (standard transitions)
- **Slow**: 500ms (intro animations)

All animations use `useNativeDriver` where possible for 60fps performance.

## 📝 Example Usage

### Using Auth Context
```typescript
import { useAuth } from '@/lib/hooks/useAuth';

export default function MyComponent() {
  const { state, sendOTP, verifyOTP, logout } = useAuth();

  const handleLogin = async () => {
    await sendOTP('5551234567');
  };

  return (
    <View>
      {state.isLoading && <ActivityIndicator />}
      {state.error && <Text>{state.error}</Text>}
      <PrimaryButton
        title="Login"
        onPress={handleLogin}
        loading={state.isLoading}
      />
    </View>
  );
}
```

### Protecting Routes
```typescript
import { useAuth } from '@/lib/hooks/useAuth';
import { useRouter } from 'expo-router';

export default function ProtectedScreen() {
  const { state } = useAuth();
  const router = useRouter();

  if (!state.userToken) {
    router.replace('/auth/login');
    return null;
  }

  return <View>{/* Protected content */}</View>;
}
```

## 🧪 Testing

### Unit Tests
- Validation functions: `isValidPhone()`, `isValidEmail()`, etc.
- Date formatting functions
- Token management

### Integration Tests
- OAuth flows (mock)
- OTP verification
- Multi-step signup

### E2E Tests
- Complete auth flow
- Error handling
- Refresh token flow

## 🐛 Common Issues & Solutions

### Issue: Tokens not persisting
**Solution**: Ensure `expo-secure-store` is properly configured for your platform

### Issue: OTP auto-complete not working
**Solution**: Check SMS User Consent API setup in Google Play Services

### Issue: Navigation loops
**Solution**: Ensure `initialRouteName` is set correctly and token state is managed properly

## 📚 Additional Resources

- [Expo Router Docs](https://expo.github.io/router/introduction)
- [Reanimated 3 Docs](https://docs.swmansion.com/react-native-reanimated/)
- [Axios Interceptors](https://axios-http.com/docs/interceptors)
- [JWT Best Practices](https://tools.ietf.org/html/rfc7519)

## 📄 License

RoadHero Rescue © 2026. All rights reserved.

## 👥 Support

For issues or questions about the authentication module, please contact the development team.

---

**Last Updated**: April 2026  
**Version**: 1.0.0  
**Status**: Production Ready ✅
