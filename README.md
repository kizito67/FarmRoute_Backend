# FarmRoute Backend

FarmRoute is a backend API for a tomato supply-chain platform. It currently provides a complete authentication module for farmer and trader accounts, using MongoDB for users, Upstash Redis for short-lived OTPs and refresh-token sessions, and Resend or a voice-call provider for OTP delivery.

## Day 4: Auth module built and tested

- Built signup, OTP verification, login, refresh token, logout, logout-all, forgot password, and reset password.
- OTP delivery defaults to email. When a user chooses voice and the call fails (for example, busy or no answer), the service falls back to email.
- Connected Upstash Redis for OTPs and refresh-token sessions, each with an expiry time.
- Added Joi validation to every Auth request so invalid input is rejected before reaching MongoDB.
- Fixed broken imports caused by final folder moves, corrected the controller-to-service calls, and returned the refresh token from login.
- The Postman collection can save access and refresh tokens automatically after verification or login.
- The primary flow has been tested: signup -> verify OTP -> login -> refresh token -> logout -> logout-all.
- Still open: a full forgot-password -> reset-password test and extending the User model as other FarmRoute modules require it.

## Tech stack

- Node.js and Express
- MongoDB and Mongoose
- Upstash Redis via `ioredis`
- JWT for access, refresh, and password-reset tokens
- Joi validation
- Resend for email OTP delivery

## Setup

1. Install dependencies.

   ```bash
   npm install
   ```

2. Create `src/config/.env` from `src/config/.env.example` and provide real values.

   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<user>:<password>@<cluster>/farmroute?retryWrites=true&w=majority
   REDIS_URL=redis://<your-upstash-connection-string>
   JWT_ACCESS_SECRET=<long-random-secret>
   JWT_REFRESH_SECRET=<different-long-random-secret>
   JWT_ACCESS_EXPIRY=15m
   JWT_REFRESH_EXPIRY=7d
   RESEND_API_KEY=re_...
   RESEND_FROM_EMAIL=onboarding@resend.dev
   VOICEPASS_API_KEY=<voice-provider-key>
   ```

   Do not use an extra slash after the database name. Use `/farmroute?`, not `/farmroute/?`.

3. Start the development server.

   ```bash
   npm run dev
   ```

4. Confirm the health check.

   ```http
   GET http://localhost:5000/health
   ```

## Authentication API

Base URL: `http://localhost:5000/api/v1/auth`

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| POST | `/signup` | No | Create an unverified user and send an OTP. |
| POST | `/verify-register-otp` | No | Verify signup OTP and return tokens. |
| POST | `/login` | No | Return access and refresh tokens. |
| POST | `/refresh-token` | No | Rotate a valid refresh token. |
| POST | `/logout` | No | Revoke one refresh token. |
| POST | `/logout-all` | Bearer access token | Revoke every refresh-token session for the signed-in user. |
| GET | `/logout-all` | Bearer access token | Temporary compatibility route for the existing Postman collection. |
| POST | `/forgot-password` | No | Send a password-reset OTP. |
| POST | `/verify-otp` | No | Verify reset OTP and return a password-reset token. |
| POST | `/reset-password` | No | Set a new password using the reset token. |

### Sign up

```http
POST /api/v1/auth/signup
Content-Type: application/json

{
  "email": "farmer@example.com",
  "password": "password123",
  "name": "Amina Musa",
  "phone": "08012345678",
  "role": "farmer",
  "location": { "state": "Kano", "lga": "Kano" },
  "otpChannel": "email"
}
```

Allowed roles are currently `farmer` and `trader`. A user must verify their OTP before logging in.

### Verify register OTP

```http
POST /api/v1/auth/verify-register-otp
Content-Type: application/json

{
  "email": "farmer@example.com",
  "token": "123456"
}
```

The response includes `accessToken`, `refreshToken`, and `user`.

### Login

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "farmer@example.com",
  "password": "password123"
}
```

The response includes both tokens:

```json
{
  "success": true,
  "accessToken": "<jwt>",
  "refreshToken": "<jwt>",
  "user": {
    "id": "<mongo-id>",
    "name": "Amina Musa",
    "email": "farmer@example.com",
    "role": "farmer"
  }
}
```

### Refresh an access token

```http
POST /api/v1/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "<refresh-token-from-login-or-verification>"
}
```

Refresh tokens are stored in Redis. A token that has been logged out, rotated, or expired is rejected.

### Log out everywhere

```http
POST /api/v1/auth/logout-all
Authorization: Bearer <current-access-token>
```

This removes all refresh-token sessions belonging to the current user. It does not invalidate the current access token before its short expiry; that is normal JWT behaviour.

## Postman setup

Create environment variables:

```text
baseUrl = http://localhost:5000/api/v1
accessToken =
refreshToken =
```

In the **Tests** tab of `verify-register-otp`, `login`, and `refresh-token`, save tokens from the top-level response fields:

```javascript
const body = pm.response.json();
if (body.accessToken) pm.environment.set("accessToken", body.accessToken);
if (body.refreshToken) pm.environment.set("refreshToken", body.refreshToken);
```

For `/logout-all`, use **POST** and set Authorization type to **Bearer Token** with `{{accessToken}}`. Run login immediately before this request when testing, so Postman has a current token.

## Troubleshooting

### `401 Invalid or expired token` on `/logout-all`

This happens before the logout-all service runs. It means the bearer access token is missing, expired, malformed, or signed with a different secret.

1. Run login again and confirm the response contains `accessToken`.
2. Ensure the Postman test script saves `body.accessToken`, not `body.data.accessToken`.
3. Check the Authorization tab sends `Bearer {{accessToken}}` with no extra quotes.
4. Use the same running server and JWT secrets that created the token.
5. Use `POST /logout-all`; `GET` is supported only for temporary collection compatibility.

### `Invalid namespace specified: farmroute/.users`

The Mongo URI contains an extra slash after the database name. Correct it to `/farmroute?retryWrites=...`. The database connector also normalises this form defensively.

### OTP email does not arrive

Verify `RESEND_API_KEY` and `RESEND_FROM_EMAIL`. With Resend's test sender (`onboarding@resend.dev`), delivery can be restricted to the account owner's verified email; use a verified sender domain for production recipients.

## Scripts

```bash
npm run dev     # Start with nodemon
npm start       # Start with Node.js
npm run lint    # Run ESLint when configured
```
