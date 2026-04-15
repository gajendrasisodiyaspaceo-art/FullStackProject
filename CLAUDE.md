# B2C E-Commerce Platform

Full-stack B2C e-commerce platform with admin dashboard, backend API, and mobile app.

## Project Structure

```
FullStackProject/
├── b2c_admin_dashboard/   # Next.js 16 admin panel (React 19, TypeScript)
├── b2c_backend_api/       # Express 5 REST API (Node.js, JavaScript ES Modules)
├── b2c_mobile_app/        # Flutter mobile app (Dart)
└── ngrok.yml              # Dev tunneling config
```

## Tech Stack

| Component | Stack |
|-----------|-------|
| Admin Dashboard | Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, React Query, Zod |
| Backend API | Express 5, MongoDB (Mongoose 9), JWT auth, Zod validation, Winston logging |
| Mobile App | Flutter 3.10+, Dart, Provider state management, Dio HTTP, Firebase |
| Database | MongoDB (local: `mongodb://localhost:27017/b2c_dev`) |
| External Services | Firebase, Cloudinary, Gmail SMTP, ngrok |

## Getting Started

### Backend API (`b2c_backend_api/`)
```bash
cd b2c_backend_api
npm install
cp .env.example .env       # Configure environment variables
npm run dev                 # Starts on port 5000
```
- Entry point: `src/server.js`
- API docs: `http://localhost:5000/api-docs` (Swagger)
- Seed admin: `npm run seed`
- Seed product images: `npm run seed:images`

### Admin Dashboard (`b2c_admin_dashboard/`)
```bash
cd b2c_admin_dashboard
npm install
cp .env.example .env.local  # Set NEXT_PUBLIC_API_URL
npm run dev                  # Starts on port 3001
```
- Entry point: `src/app/layout.tsx` (App Router)

### Mobile App (`b2c_mobile_app/`)
```bash
cd b2c_mobile_app
flutter pub get
flutter run
```
- Entry point: `lib/main.dart`

## Backend Architecture

```
b2c_backend_api/src/
├── server.js          # Server entry point
├── app.js             # Express app setup & middleware
├── config/            # Database config
├── controllers/       # Request handlers (17 controllers)
├── models/            # Mongoose schemas (13 models)
├── routes/            # API route definitions (12 route files)
├── services/          # Business logic layer
├── middleware/        # Auth, error handling, rate limiting
├── validators/        # Zod validation schemas
├── utils/             # Logger, helpers
├── jobs/              # Background jobs
└── seeds/             # Database seeders
```

### Database Models
User, Product, ProductVariant, Category, Cart, Order, Payment, Review, Wishlist, Return, Coupon, AuditLog, Notification

## Admin Dashboard Architecture

```
b2c_admin_dashboard/src/
├── app/               # Next.js App Router pages
│   ├── (auth)/        # Auth pages (login)
│   └── (dashboard)/   # Dashboard pages (protected)
├── components/        # React components (by feature + ui/)
├── services/          # API service clients (Axios)
├── hooks/             # Custom React hooks
├── providers/         # React context providers
├── lib/               # Utilities
└── types/             # TypeScript type definitions
```

## Mobile App Architecture

```
b2c_mobile_app/lib/
├── main.dart          # Entry (Firebase init)
├── app.dart           # App widget, routing, dark theme (#1A1A1A + gold #C5A355)
├── config/            # App configuration
├── models/            # Data models (12 models)
├── providers/         # Provider state management (11 providers)
├── screens/           # UI screens (19 screens)
├── services/          # API & business services
└── widgets/           # Reusable widgets
```

## Commands

### Backend
| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with nodemon |
| `npm start` | Start production server |
| `npm run seed` | Seed admin user |
| `npm run seed:images` | Seed product images |
| `npm test` | Run all tests (Jest) |
| `npm run test:unit` | Run unit tests |
| `npm run test:integration` | Run integration tests |
| `npm run lint` | Run ESLint |

### Admin Dashboard
| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (port 3001) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

### Mobile App
| Command | Description |
|---------|-------------|
| `flutter pub get` | Install dependencies |
| `flutter run` | Run on connected device |
| `flutter build apk` | Build Android APK |
| `flutter build ios` | Build iOS |
| `flutter test` | Run tests |

## Environment Variables

### Backend (`b2c_backend_api/.env`)
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` - JWT signing keys
- `JWT_ACCESS_EXPIRES_IN` / `JWT_REFRESH_EXPIRES_IN` - Token expiry
- `FIREBASE_*` - Firebase Admin SDK credentials
- `CLOUDINARY_*` - Cloudinary image storage credentials
- `SMTP_*` - Email service (Gmail SMTP)
- `CLIENT_URL` / `ADMIN_URL` - Frontend URLs for CORS

### Admin Dashboard (`b2c_admin_dashboard/.env.local`)
- `NEXT_PUBLIC_API_URL` - Backend API base URL

## Conventions

- Backend uses ES Modules (`"type": "module"` in package.json) — use `import/export`, not `require`
- Backend follows MVC pattern: routes -> controllers -> services -> models
- Admin dashboard uses Next.js App Router with route groups `(auth)` and `(dashboard)`
- Admin UI components are in `components/ui/` (shadcn/ui) — domain components are in feature folders
- Mobile app uses Provider pattern for state management
- Validation uses Zod in both backend and admin dashboard
- API routes are prefixed with `/api/v1`
