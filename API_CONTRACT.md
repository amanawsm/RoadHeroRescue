# RoadHero Rescue - Backend API Contract

Django REST Framework API specifications for the RoadHero Rescue authentication module.

## Base URL
```
https://api.roadherorescue.com/api
```

## Authentication

JWT Token-based authentication using Bearer tokens in the `Authorization` header.

```
Authorization: Bearer <access_token>
```

## Response Format

All responses follow this structure:

### Success Response
```json
{
  "status": "success",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "status": "error",
  "message": "Error description",
  "errors": {
    // Field-specific errors (optional)
    "field_name": ["Error message"]
  }
}
```

## Endpoints

### 1. Send OTP
**Endpoint**: `POST /auth/send-otp/`

**Description**: Send OTP to phone number

**Request**:
```json
{
  "phone": "+15551234567"
}
```

**Response**:
```json
{
  "status": "success",
  "data": {
    "phone": "+15551234567",
    "expires_in": 300
  }
}
```

**Status Codes**:
- `200`: OTP sent successfully
- `400`: Invalid phone number
- `429`: Rate limited (too many OTP requests)

---

### 2. Verify OTP
**Endpoint**: `POST /auth/verify-otp/`

**Description**: Verify OTP and authenticate user

**Request**:
```json
{
  "phone": "+15551234567",
  "otp": "123456"
}
```

**Response - User Found**:
```json
{
  "status": "success",
  "data": {
    "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "user": {
      "id": "uuid-string",
      "phone": "+15551234567",
      "first_name": "John",
      "last_name": "Doe",
      "email": "john@example.com"
    }
  }
}
```

**Response - User Not Found**:
```json
{
  "status": "user_not_found",
  "message": "Phone number not registered"
}
```

**Status Codes**:
- `200`: OTP verified, user authenticated
- `400`: Invalid OTP or phone number
- `401`: OTP expired

---

### 3. Signup (Create New User)
**Endpoint**: `POST /auth/signup/`

**Description**: Create new user account with phone and address

**Request**:
```json
{
  "phone": "+15551234567",
  "first_name": "John",
  "last_name": "Doe",
  "date_of_birth": "1990-01-15",
  "gender": "M",
  "street": "123 Main Street",
  "city": "New York",
  "state": "NY",
  "zip_code": "10001"
}
```

**Response**:
```json
{
  "status": "success",
  "data": {
    "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "user": {
      "id": "uuid-string",
      "phone": "+15551234567",
      "first_name": "John",
      "last_name": "Doe",
      "date_of_birth": "1990-01-15",
      "gender": "M",
      "street": "123 Main Street",
      "city": "New York",
      "state": "NY",
      "zip_code": "10001"
    }
  }
}
```

**Validation**:
- Phone must be valid and unique
- First/last names: 2+ characters
- DOB: User must be 18+
- Gender: M, F, or O
- Street/city: 2+ characters
- State: Valid 2-letter state code
- ZIP: Valid format (XXXXX or XXXXX-XXXX)

**Status Codes**:
- `201`: Account created
- `400`: Validation error
- `409`: Phone already exists

---

### 4. Google OAuth Login
**Endpoint**: `POST /auth/google/`

**Description**: Login or create user via Google OAuth

**Request**:
```json
{
  "id_token": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjA4Y2EwZjg4..."
}
```

**Response**:
```json
{
  "status": "success",
  "data": {
    "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "user": {
      "id": "uuid-string",
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Doe"
    }
  }
}
```

**Status Codes**:
- `200`: Authenticated successfully
- `201`: User created and authenticated
- `400`: Invalid token

---

### 5. Facebook OAuth Login
**Endpoint**: `POST /auth/facebook/`

**Description**: Login or create user via Facebook OAuth

**Request**:
```json
{
  "access_token": "EAA..."
}
```

**Response**:
```json
{
  "status": "success",
  "data": {
    "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "user": {
      "id": "uuid-string",
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Doe"
    }
  }
}
```

**Status Codes**:
- `200`: Authenticated successfully
- `201`: User created and authenticated
- `400`: Invalid token

---

### 6. Email & Password Login
**Endpoint**: `POST /auth/email-login/`

**Description**: Login with email and password

**Request**:
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response**:
```json
{
  "status": "success",
  "data": {
    "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "user": {
      "id": "uuid-string",
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Doe"
    }
  }
}
```

**Status Codes**:
- `200`: Authenticated successfully
- `401`: Invalid credentials
- `404`: User not found

---

### 7. Request Password Reset
**Endpoint**: `POST /auth/password-reset/`

**Description**: Request password reset email

**Request**:
```json
{
  "email": "john@example.com"
}
```

**Response**:
```json
{
  "status": "success",
  "message": "Reset email sent to john@example.com"
}
```

**Status Codes**:
- `200`: Reset email sent
- `404`: Email not found

---

### 8. Token Refresh
**Endpoint**: `POST /auth/token/refresh/`

**Description**: Refresh expired access token

**Request**:
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

**Response**:
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

**Status Codes**:
- `200`: Token refreshed
- `401`: Invalid refresh token
- `401`: Refresh token expired

---

### 9. Logout
**Endpoint**: `POST /auth/logout/`

**Description**: Logout and invalidate tokens

**Request**:
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

**Response**:
```json
{
  "status": "success",
  "message": "Logged out successfully"
}
```

**Status Codes**:
- `200`: Logged out
- `400`: Invalid token

---

## User Data Model

```typescript
interface User {
  id: string;                    // UUID
  phone?: string;                // +1 format
  email?: string;
  first_name?: string;
  last_name?: string;
  date_of_birth?: string;        // YYYY-MM-DD
  gender?: string;               // M, F, O
  street?: string;
  city?: string;
  state?: string;                // 2-letter code
  zip_code?: string;
  created_at?: string;           // ISO datetime
  updated_at?: string;           // ISO datetime
}
```

## JWT Token Structure

**Access Token**:
```json
{
  "token_type": "access",
  "exp": 1234567890,
  "iat": 1234567800,
  "jti": "xxxxx",
  "user_id": "uuid-string",
  "phone": "+15551234567",
  "email": "john@example.com"
}
```

**Refresh Token**:
```json
{
  "token_type": "refresh",
  "exp": 2234567890,
  "iat": 1234567800,
  "jti": "xxxxx",
  "user_id": "uuid-string"
}
```

**Token Expiration**:
- Access: 1 hour (3600 seconds)
- Refresh: 7 days (604800 seconds)

---

## Error Codes

| Code | Message | Description |
|------|---------|-------------|
| `INVALID_PHONE` | Invalid phone number format | Phone number doesn't match pattern |
| `INVALID_OTP` | Invalid OTP | OTP doesn't match or is incorrect |
| `OTP_EXPIRED` | OTP has expired | OTP sent too long ago |
| `PHONE_EXISTS` | Phone number already registered | Phone belongs to another user |
| `EMAIL_EXISTS` | Email already registered | Email belongs to another user |
| `INVALID_CREDENTIALS` | Invalid email or password | Login failed |
| `USER_NOT_FOUND` | User not found | Phone not in system (signup flow) |
| `INVALID_TOKEN` | Invalid token | JWT validation failed |
| `TOKEN_EXPIRED` | Token expired | Need to use refresh token |
| `RATE_LIMITED` | Too many requests | Throttled by rate limiter |

---

## Rate Limiting

- **OTP Sending**: 3 requests per hour per phone
- **OTP Verification**: 10 attempts per 15 minutes
- **Login Attempts**: 10 attempts per 15 minutes
- **General API**: 100 requests per minute per user

---

## Security Headers

All responses should include:

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

---

## CORS Configuration

Allow requests from mobile app domains:

```
Access-Control-Allow-Origin: capacitor://localhost, http://localhost:3000
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
```

---

## Implementation Checklist

- [ ] All endpoints return proper status codes
- [ ] Error responses follow standard format
- [ ] Token refresh works correctly
- [ ] Rate limiting implemented
- [ ] HTTPS required for production
- [ ] Security headers set
- [ ] CORS properly configured
- [ ] Input validation for all endpoints
- [ ] Phone number format standardization
- [ ] Age verification (18+) for signup
- [ ] Email verification flow (optional)
- [ ] Password reset flow
- [ ] OAuth token validation
- [ ] Database constraints for unique fields
- [ ] Proper logging without sensitive data

---

## Testing

### Manual Testing with cURL

**Send OTP:**
```bash
curl -X POST http://localhost:8000/api/auth/send-otp/ \
  -H "Content-Type: application/json" \
  -d '{"phone": "+15551234567"}'
```

**Verify OTP:**
```bash
curl -X POST http://localhost:8000/api/auth/verify-otp/ \
  -H "Content-Type: application/json" \
  -d '{"phone": "+15551234567", "otp": "123456"}'
```

**Create Account:**
```bash
curl -X POST http://localhost:8000/api/auth/signup/ \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+15551234567",
    "first_name": "John",
    "last_name": "Doe",
    "date_of_birth": "1990-01-15",
    "gender": "M",
    "street": "123 Main Street",
    "city": "New York",
    "state": "NY",
    "zip_code": "10001"
  }'
```

---

**Last Updated**: April 2026  
**API Version**: 1.0.0
