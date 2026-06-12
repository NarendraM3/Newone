# Nut Delight Ecommerce App

## Environment Variables

Create `.env` in the repository root:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_DAYS=30
CORS_ORIGIN=http://localhost:5173
SMS_API_URL=
SMS_API_KEY=
SMS_SENDER_ID=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

When `NODE_ENV !== production`, OTP is returned in the Send OTP response for development testing. In production, configure `SMS_API_URL`, `SMS_API_KEY`, and `SMS_SENDER_ID` to send SMS through Twilio, MSG91, Fast2SMS, or a compatible provider endpoint.

## Database

PostgreSQL initialization is handled by `backend/src/config/initDb.js`.

Prisma schema: `backend/prisma/schema.prisma`

Migration file: `backend/prisma/migrations/20260611150000_auth_profile_persistence/migration.sql`

Run:

```bash
node backend/src/config/initDb.js
```

## API Documentation

Auth:

- `POST /api/auth/send-otp` `{ phone }`
- `POST /api/auth/verify-otp` `{ phone, otp }`
- `POST /api/auth/register` `{ name, email, phone, password }`
- `POST /api/auth/login` `{ email | phone | credential, password }`
- `POST /api/auth/refresh` `{ refreshToken }`
- `POST /api/auth/logout` authenticated, `{ refreshToken }`
- `GET /api/profile` authenticated
- `PUT /api/profile` authenticated, supports `name`, `email`, `phone`, `avatar`, `currentPassword`, `newPassword`

Addresses:

- `GET /api/addresses`
- `POST /api/addresses`
- `PUT /api/addresses/:id`
- `DELETE /api/addresses/:id`
- `PUT /api/addresses/:id/default`

Cart:

- `GET /api/cart`
- `POST /api/cart/add`
- `POST /api/cart/merge`
- `PUT /api/cart/:itemId`
- `DELETE /api/cart/:itemId`
- `DELETE /api/cart`

Orders:

- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/:id`
- `POST /api/orders/verify-payment`
- `GET /api/orders/all` admin
- `PUT /api/orders/:id/status` admin

## Completed Features

- OTP send, verify, resend, 5-minute expiry, request throttling, and attempt limit.
- Duplicate email/mobile prevention.
- Registration blocked unless mobile OTP is verified.
- bcrypt password hashing and JWT access token plus refresh token support.
- Login with email/password and mobile/password.
- Authenticated profile with edit name, email, password, mobile via OTP, and profile image.
- User-linked address CRUD and default address persistence.
- User-linked cart persistence with quantity replacement semantics.
- Order creation, order items, payment status, order status, and order history.
- Dashboard/profile menu links for profile, addresses, orders, cart, wishlist, and logout.
- Security headers, route protection, rate limiting, validation, parameterized SQL, and basic XSS input sanitization.

## Testing Report

Verified on June 11, 2026 against local API `http://localhost:5000/api` and configured PostgreSQL:

- Registration blocked before OTP: PASS
- Send OTP with dev OTP response: PASS
- Invalid OTP rejected: PASS
- OTP expiry rejected after DB expiry: PASS
- Verify OTP: PASS
- Register and auto-login: PASS
- Duplicate mobile prevention: PASS
- Email login: PASS
- Mobile login: PASS
- Profile load/edit: PASS
- Address add/list/default: PASS
- Cart add/load/quantity persistence: PASS
- Order create/history: PASS
- Refresh token: PASS
- Logout: PASS
- Backend syntax check: PASS
- Database init/migration: PASS
- Frontend production build: PASS

Remaining issue:

- Vite reports a large bundle warning for `assets/index-*.js`; this is not a runtime failure.
