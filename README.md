# GuardianSense — Complete Project Documentation

> **GuardianSense** is an AI-powered emergency dispatch and accident detection system. It combines a Flutter mobile app, a Node.js/Express backend API, three separate Next.js web portals (Hospital, Police, Admin), and a Python AI pipeline that trains and exports accident-detection models. The system detects vehicle accidents using on-device AI, dispatches emergency services, and gives hospitals and police stations a real-time web portal to manage incidents.

---

## Table of Contents

1. [System Architecture Overview](#1-system-architecture-overview)
2. [Repository Structure](#2-repository-structure)
3. [Tech Stack](#3-tech-stack)
4. [Prerequisites](#4-prerequisites)
5. [Environment Setup](#5-environment-setup)
6. [Running the Project](#6-running-the-project)
   - [AI Models (Python)](#ai-models-python)
   - [Backend API (Node.js)](#backend-api-nodejs)
   - [Hospital Portal (Next.js)](#hospital-portal-nextjs)
   - [Police Portal (Next.js)](#police-portal-nextjs)
   - [Admin Portal (Next.js)](#admin-portal-nextjs)
   - [Mobile App (Flutter)](#mobile-app-flutter)
7. [Backend API Reference](#7-backend-api-reference)
   - [Auth Routes](#auth-routes)
   - [Hospital Routes](#hospital-routes)
   - [Police Routes](#police-routes)
   - [Admin Routes](#admin-routes)
8. [File-by-File Code Guide](#8-file-by-file-code-guide)
   - [Root / Workspace](#root--workspace)
   - [AI Models](#ai-models)
   - [Backend](#backend)
   - [Hospital Portal](#hospital-portal)
   - [Police Portal](#police-portal)
   - [Admin Portal](#admin-portal)
   - [Mobile App](#mobile-app)
9. [Database Schema Overview](#9-database-schema-overview)
10. [AI Model Architecture](#10-ai-model-architecture)
11. [Common Issues & Troubleshooting](#11-common-issues--troubleshooting)

---

## 1. System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        GUARDIANSENSE SYSTEM                     │
│                                                                  │
│  ┌──────────────┐      ┌────────────────────────────────────┐   │
│  │ Flutter App  │──────│       Supabase (Database)          │   │
│  │  (Android/   │      │  - hospitals table                  │   │
│  │    iOS)      │      │  - police_stations table            │   │
│  │              │      │  - incidents table                  │   │
│  │ On-device AI │      │  - dispatches table                 │   │
│  │ (ONNX models)│      │  - users table (Supabase Auth)      │   │
│  └──────────────┘      └─────────────────┬──────────────────┘   │
│         │                                │                       │
│         │              ┌─────────────────▼──────────────────┐   │
│         └─────────────▶│   Node.js / Express Backend API     │   │
│                         │   (Port 5001)                       │   │
│                         │   /api/auth                         │   │
│                         │   /api/hospitals                    │   │
│                         │   /api/police                       │   │
│                         │   /api/admin                        │   │
│                         └────┬───────────┬────────────────────┘  │
│                              │           │                        │
│  ┌───────────────┐  ┌────────▼────┐  ┌──▼────────────┐          │
│  │ Admin Portal  │  │  Hospital   │  │ Police Portal │          │
│  │ (Next.js)     │  │  Portal     │  │ (Next.js)     │          │
│  │ Port 3000     │  │  (Next.js)  │  │ Port 3002     │          │
│  └───────────────┘  │  Port 3001  │  └───────────────┘          │
│                      └────────────┘                              │
└─────────────────────────────────────────────────────────────────┘
```

**Flow summary:**
1. The mobile app monitors the phone's accelerometer, gyroscope, and GPS continuously.
2. On-device ONNX models (Isolation Forest + LSTM Autoencoder) analyse sensor data every second.
3. If an accident is detected, an incident record is written to Supabase and an alert is shown to the user.
4. The backend API serves the hospital and police web portals, letting staff log in, view active incidents, and update dispatch statuses.
5. The admin portal gives system administrators control over hospital/police registration, user management, and analytics.

---

## 2. Repository Structure

```
GuardianSense/
│
├── AI Models/                          # Python AI training pipeline
│   ├── main.py                         # Main training script (LSTM + Isolation Forest)
│   ├── analyze_data.py                 # Dataset exploration utilities
│   ├── check_data.py                   # Data validation script
│   ├── requirements.txt                # Python dependencies
│   ├── gps_dataset/                    # Training & test CSV datasets
│   │   ├── dataset_training/
│   │   ├── dataset_controlled_test/
│   │   ├── dataset_uncontrolled_test/
│   │   └── road_accident_imu_dataset_8000.csv
│   └── Evaluation_Results/             # Generated charts + exported ONNX models
│       ├── lstm_autoencoder.onnx        # LSTM model for mobile
│       ├── isolation_forest.onnx        # Isolation Forest model for mobile
│       ├── scaler.onnx                  # Feature scaler for mobile
│       └── mobile_config.json           # Model config for Flutter app
│
├── Mobile Application/
│   └── guardian_sense_1/               # Flutter project
│       ├── pubspec.yaml                # Flutter dependencies
│       ├── lib/
│       │   ├── main.dart               # App entry point
│       │   ├── constants/
│       │   │   └── app_constants.dart  # API keys, Supabase URL
│       │   ├── screens/
│       │   │   ├── login_screen.dart
│       │   │   ├── signup_screen.dart
│       │   │   ├── home_screen.dart    # Main monitoring screen
│       │   │   ├── chatbot_screen.dart # Gemini AI first-aid chatbot
│       │   │   ├── profile_screen.dart
│       │   │   └── main_wrapper.dart   # Bottom-nav shell
│       │   ├── services/
│       │   │   ├── sensor_service.dart # Core accident detection engine
│       │   │   ├── auth_service.dart   # Supabase auth
│       │   │   ├── emergency_service.dart  # Dialer / SOS calls
│       │   │   └── gemini_service.dart # Gemini 2.5 Flash chatbot
│       │   ├── widgets/
│       │   │   ├── emergency_alert_overlay.dart
│       │   │   ├── quick_assistance_button.dart
│       │   │   └── custom_text_field.dart
│       │   └── assets/
│       │       ├── models/             # ONNX files bundled with app
│       │       └── audio/alarm.wav
│       └── android/ & ios/             # Platform-specific configs
│
├── Web-App/
│   └── apps/
│       ├── backend/                    # Node.js Express API
│       │   ├── server.js               # Express app entry point
│       │   ├── .env.example            # Template for environment variables
│       │   ├── package.json
│       │   └── src/
│       │       ├── config/
│       │       │   ├── db.js           # Supabase client
│       │       │   └── env.js          # Env validation
│       │       ├── middleware/
│       │       │   └── adminAuth.js    # JWT middleware for admin routes
│       │       └── modules/
│       │           ├── auth/
│       │           │   └── auth.routes.js      # Login, register, change-password
│       │           ├── hospital/
│       │           │   ├── hospital.routes.js
│       │           │   ├── hospital.controller.js
│       │           │   ├── hospital.service.js
│       │           │   ├── hospital.repository.js
│       │           │   ├── hospital.validator.js
│       │           │   └── hospital.test.js
│       │           ├── police/
│       │           │   ├── police.routes.js
│       │           │   ├── police.controller.js
│       │           │   ├── police.service.js
│       │           │   ├── police.repository.js
│       │           │   ├── police.validator.js
│       │           │   └── police.test.js
│       │           └── admin/
│       │               ├── admin.routes.js
│       │               ├── admin.controller.js
│       │               ├── admin.service.js
│       │               ├── admin.repository.js
│       │               ├── admin.validator.js
│       │               └── admin.test.js
│       │
│       ├── hospital/                   # Hospital Next.js portal
│       │   ├── next.config.ts
│       │   ├── src/app/
│       │   │   ├── page.tsx            # Redirect to dashboard
│       │   │   ├── login/page.tsx
│       │   │   ├── register/page.tsx
│       │   │   ├── dashboard/page.tsx
│       │   │   ├── active-incidents/page.tsx
│       │   │   ├── incident-history/page.tsx
│       │   │   ├── ambulance-fleet/page.tsx
│       │   │   ├── profile/page.tsx
│       │   │   └── settings/page.tsx
│       │   └── components/
│       │       ├── auth/auth-provider.tsx
│       │       ├── dashboard/ (header, sidebar, stat-card, etc.)
│       │       └── login/ (form, feature items)
│       │
│       ├── police/                     # Police Next.js portal
│       │   ├── next.config.ts
│       │   └── src/app/
│       │       ├── login/page.tsx
│       │       ├── register/page.tsx
│       │       └── dashboard/
│       │           ├── page.tsx
│       │           ├── incidents/page.tsx
│       │           ├── cases/page.tsx
│       │           ├── profile/page.tsx
│       │           └── settings/page.tsx
│       │
│       └── admin/                      # Admin Next.js portal
│           ├── next.config.ts
│           ├── src/
│           │   ├── app/
│           │   │   ├── login/page.tsx
│           │   │   └── dashboard/
│           │   │       ├── page.tsx        (main dashboard)
│           │   │       ├── hospital/page.tsx
│           │   │       ├── police/page.tsx
│           │   │       ├── analytics/page.tsx
│           │   │       ├── reports/page.tsx
│           │   │       ├── activity/page.tsx
│           │   │       ├── access/page.tsx
│           │   │       ├── personnel/page.tsx
│           │   │       └── settings/page.tsx
│           │   └── lib/
│           │       ├── api.ts           # Typed API calls to backend
│           │       └── utils.ts
│           └── components/
│               ├── dashboard/ (facility-card, header, sidebar)
│               └── login/
│
├── package.json                        # Root workspace config (pnpm)
├── pnpm-workspace.yaml
└── .gitignore
```

---

## 3. Tech Stack

| Layer | Technology |
|---|---|
| Mobile App | Flutter 3 (Dart), ONNX Runtime, Supabase Flutter SDK, Google Generative AI |
| AI Models | Python 3.10+, TensorFlow/Keras, scikit-learn, tf2onnx, skl2onnx |
| Backend API | Node.js, Express.js, Supabase JS Client, JWT, express-validator |
| Web Portals | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Database | Supabase (PostgreSQL + Auth) |
| Package Manager | pnpm (workspaces for web) |

---

## 4. Prerequisites

Make sure the following are installed before you start:

- **Node.js** v18 or later — https://nodejs.org
- **pnpm** v8 or later — `npm install -g pnpm`
- **Python** 3.10 or later — https://python.org
- **Flutter SDK** 3.8 or later — https://flutter.dev/docs/get-started/install
- **Android Studio** or **Xcode** (for mobile emulator/device)
- A **Supabase** account and project — https://supabase.com (free tier works)

---

## 5. Environment Setup

### 5.1 Supabase Database

Log in to your Supabase project and create the following tables (or import them from a migration):

```sql
-- Hospitals table
CREATE TABLE hospitals (
  hospital_id   SERIAL PRIMARY KEY,
  hospital_name TEXT NOT NULL,
  address       TEXT,
  city          TEXT,
  phone         TEXT,
  email         TEXT UNIQUE,
  is_active     BOOLEAN DEFAULT false,
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- Police stations table
CREATE TABLE police_stations (
  station_id    SERIAL PRIMARY KEY,
  station_name  TEXT NOT NULL,
  address       TEXT,
  city          TEXT,
  phone         TEXT,
  email         TEXT UNIQUE,
  is_active     BOOLEAN DEFAULT false,
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- Incidents table
CREATE TABLE incidents (
  incident_id   SERIAL PRIMARY KEY,
  latitude      FLOAT,
  longitude     FLOAT,
  severity      TEXT,
  is_active     BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- Dispatches table
CREATE TABLE dispatches (
  dispatch_id   SERIAL PRIMARY KEY,
  incident_id   INT REFERENCES incidents(incident_id),
  hospital_id   INT REFERENCES hospitals(hospital_id),
  status        TEXT DEFAULT 'pending',
  created_at    TIMESTAMPTZ DEFAULT now()
);
```

Go to **Authentication > Users** in Supabase and create an admin user manually, or use the `register_user.js` helper script in the backend.

### 5.2 Backend Environment Variables

Navigate to `Web-App/apps/backend/` and create a `.env` file by copying `.env.example`:

```bash
cp .env.example .env
```

Then fill in your values:

```env
# Server
PORT=5001
NODE_ENV=development

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-service-role-key       # Use service role key for admin operations

# JWT (Admin portal authentication)
JWT_SECRET=your-very-strong-secret-key
JWT_EXPIRES_IN=7d

# CORS — tell the backend which frontend origins are allowed
FRONTEND_URL=http://localhost:3001        # Hospital portal
ADMIN_FRONTEND_URL=http://localhost:3000  # Admin portal
POLICE_FRONTEND_URL=http://localhost:3002 # Police portal
```

> **Important:** Use the **service role key** (not the anon key) for the backend because it needs admin-level Supabase Auth operations (creating users, etc.).

### 5.3 Mobile App Constants

Open `Mobile Application/guardian_sense_1/lib/constants/app_constants.dart` and set:

```dart
class AppConstants {
  static const String supabaseUrl = 'https://your-project.supabase.co';
  static const String supabaseAnonKey = 'your-anon-key';   // Public anon key for mobile
  static const String geminiApiKey = 'your-gemini-api-key'; // From Google AI Studio
}
```

You can get a free Gemini API key at https://aistudio.google.com.

---

## 6. Running the Project

### AI Models (Python)

The AI pipeline trains two models and exports them as ONNX files for the mobile app. You only need to run this if you want to retrain the models — the pre-trained ONNX files are already in `Evaluation_Results/` and the Flutter assets folder.

```bash
cd "AI Models"

# Create and activate virtual environment (recommended)
python -m venv venv
source venv/bin/activate        # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run training pipeline
python main.py
```

Training output is saved to `AI Models/Evaluation_Results/`. After training, copy the three ONNX files to the Flutter assets folder:

```bash
cp Evaluation_Results/scaler.onnx              "../Mobile Application/guardian_sense_1/lib/assets/models/"
cp Evaluation_Results/isolation_forest.onnx    "../Mobile Application/guardian_sense_1/lib/assets/models/"
cp Evaluation_Results/lstm_autoencoder.onnx    "../Mobile Application/guardian_sense_1/lib/assets/models/"
```

### Backend API (Node.js)

```bash
cd Web-App/apps/backend

# Install dependencies
npm install

# Development mode (auto-restart on file changes)
npm run dev

# Or production mode
npm start
```

The API starts at `http://localhost:5001`. Test it is running:

```bash
curl http://localhost:5001/api/health
# Should return: {"success":true,"message":"GuardianSense Hospital API is running"}
```

To run the test suite:

```bash
npm test
```

### Hospital Portal (Next.js)

```bash
cd Web-App/apps/hospital

# Install dependencies (or use pnpm from the root)
npm install

# Start development server
npm run dev
```

Opens at `http://localhost:3001`.

### Police Portal (Next.js)

```bash
cd Web-App/apps/police
npm install
npm run dev
```

Opens at `http://localhost:3002`.

### Admin Portal (Next.js)

```bash
cd Web-App/apps/admin
npm install
npm run dev
```

Opens at `http://localhost:3000`.

**Alternatively**, if you're running all three portals at once, you can use pnpm workspaces from the root:

```bash
cd Web-App
pnpm install
pnpm --filter hospital dev &
pnpm --filter police dev &
pnpm --filter admin dev
```

### Mobile App (Flutter)

```bash
cd "Mobile Application/guardian_sense_1"

# Install Flutter dependencies
flutter pub get

# Make sure a device or emulator is connected
flutter devices

# Run the app
flutter run
```

To build a release APK for Android:

```bash
flutter build apk --release
```

---

## 7. Backend API Reference

All responses follow a consistent envelope format:

```json
{
  "success": true | false,
  "message": "Human-readable message",
  "data": { ... }   // Present on success
}
```

Base URL: `http://localhost:5001`

---

### Auth Routes

**Base path:** `/api/auth`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Login as a hospital or police station user |
| POST | `/api/auth/register` | Register a new user in Supabase Auth |
| POST | `/api/auth/change-password` | Change password after verifying current password |

**POST /api/auth/login** — Request body:
```json
{
  "email": "hospital@example.com",
  "password": "password123"
}
```

On success, returns the access token, user ID, and either a `hospital` or `station` object depending on which account type logged in. If the account is inactive (pending admin approval), the API returns `403` with a message explaining the situation.

---

### Hospital Routes

**Base path:** `/api/hospitals`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/hospitals` | Get all hospitals |
| POST | `/api/hospitals` | Create a new hospital |
| GET | `/api/hospitals/:id` | Get a single hospital by ID |
| PUT | `/api/hospitals/:id` | Update hospital details |
| DELETE | `/api/hospitals/:id` | Soft-delete (deactivate) a hospital |
| PATCH | `/api/hospitals/:id/status` | Toggle hospital active/inactive status |
| GET | `/api/hospitals/incidents/active` | Get all active (unresolved) incidents |
| POST | `/api/hospitals/dispatch` | Create a dispatch record for an incident |
| GET | `/api/hospitals/dispatch/:incident_id` | Get the dispatch for a specific incident |
| PATCH | `/api/hospitals/dispatch/:dispatch_id/status` | Update dispatch status (e.g. en-route → arrived) |
| GET | `/api/hospitals/:hospital_id/dispatches` | Get all dispatches belonging to a hospital |

**Why this module exists:** Hospitals need to see incoming accident alerts in real time, claim them by creating a dispatch, and update the status as their ambulance responds. This module handles the full lifecycle of that workflow.

---

### Police Routes

**Base path:** `/api/police`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/police` | Get all police stations |
| POST | `/api/police` | Create a new police station |
| GET | `/api/police/:id` | Get a single station by ID |
| PUT | `/api/police/:id` | Update station details |
| DELETE | `/api/police/:id` | Soft-delete a station |
| PATCH | `/api/police/:id/status` | Toggle active/inactive status |
| GET | `/api/police/incidents/active` | Get all active incidents (police view) |
| POST | `/api/police/dispatch` | Create a police dispatch for an incident |
| GET | `/api/police/dispatch/:incident_id` | Get the dispatch record for an incident |
| PATCH | `/api/police/dispatch/:dispatch_id/status` | Update dispatch status |
| GET | `/api/police/:station_id/dispatches` | Get all dispatches for a station |

**Why this module exists:** Police stations need the same dispatch workflow as hospitals — they respond to accidents too. This mirrors the hospital module for the police domain.

---

### Admin Routes

**Base path:** `/api/admin`

All routes except `POST /api/admin/login` require a valid admin JWT token in the `Authorization: Bearer <token>` header.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/admin/login` | Admin login (returns JWT) |
| GET | `/api/admin/dashboard/stats` | Summary counts for dashboard widgets |
| GET | `/api/admin/hospitals` | List all hospitals |
| GET | `/api/admin/hospitals/:id` | Get hospital details |
| PATCH | `/api/admin/hospitals/:id/status` | Activate or deactivate a hospital |
| GET | `/api/admin/police-stations` | List all police stations |
| GET | `/api/admin/police-stations/:id` | Get station details |
| PATCH | `/api/admin/police-stations/:id/status` | Activate or deactivate a station |
| GET | `/api/admin/incidents` | List all incidents (with optional filters) |
| GET | `/api/admin/incidents/:id` | Get incident details |
| GET | `/api/admin/users` | List all registered users |
| GET | `/api/admin/reports` | Reporting data (with date filters) |
| GET | `/api/admin/activity-log` | System activity log |

**Why this module exists:** The admin is the gatekeeper. When a hospital or police station registers via the portal, they start as inactive. The admin reviews and approves them by toggling their status. The admin also has a full analytics view across the entire system.

---

## 8. File-by-File Code Guide

### Root / Workspace

| File | Purpose |
|---|---|
| `package.json` | Root workspace configuration — declares `supabase` as a dev dependency and enables the pnpm workspace. |
| `pnpm-workspace.yaml` | Tells pnpm to treat sub-directories as workspace packages. |
| `.gitignore` | Root gitignore rules. |

---

### AI Models

| File | What's in it |
|---|---|
| `main.py` | The complete ML training pipeline. Loads 4 CSV datasets, preprocesses sensor data (Butterworth low-pass filter, gravity removal, feature engineering), trains an Isolation Forest for anomaly detection and a Bidirectional LSTM Autoencoder for reconstruction-error-based detection, evaluates on test sets, and exports all three models (scaler + IF + LSTM) as ONNX files ready for the mobile app. Also exports `mobile_config.json` with hyperparameters. |
| `analyze_data.py` | Utility script for exploring and visualising the raw dataset distributions before training. |
| `check_data.py` | Data validation script — checks for missing columns, NaN values, and class imbalance in the CSV files. |
| `requirements.txt` | Python package list: numpy, pandas, tensorflow, scikit-learn, scipy, onnx, onnxruntime, skl2onnx, tf2onnx. |
| `gps_dataset/` | Contains 4 CSV datasets: training data (normal driving), controlled test (staged crashes), uncontrolled test (real-world), and an 8000-row labelled IMU dataset. The `label` column (0=normal, 1=crash) is used for evaluation. |
| `Evaluation_Results/` | Auto-generated output folder. Contains ROC curves, confusion matrices, precision-recall plots, feature importance charts, and the three exported ONNX model files. |

---

### Backend

| File | What's in it |
|---|---|
| `server.js` | Express app setup. Registers CORS (allowing requests from all three frontend origins), mounts the four route modules, adds a `/api/health` endpoint, and defines a global error handler. |
| `src/config/db.js` | Creates and exports the Supabase JS client using `SUPABASE_URL` and `SUPABASE_KEY` from the environment. |
| `src/config/env.js` | Validates that all required environment variables are present on startup and exports them as a typed config object. The server will refuse to start if `SUPABASE_URL` or `SUPABASE_KEY` are missing. |
| `src/middleware/adminAuth.js` | JWT middleware that protects admin routes. Verifies the Bearer token, checks that the decoded payload has `role: "admin"`, and attaches the admin identity to `req.admin`. |
| `src/modules/auth/auth.routes.js` | Three routes for authentication: `login` (checks if email belongs to an active hospital or police station, auto-creates the Supabase auth user if it doesn't exist, returns tokens), `register` (creates a new auth user), and `change-password` (verifies current password then updates via Supabase admin API). |
| `src/modules/hospital/hospital.routes.js` | Defines all hospital URL patterns and maps each to a validator + controller function. Route ordering is important — `/incidents/active` and `/dispatch` must come before `/:id` to avoid being matched as IDs. |
| `src/modules/hospital/hospital.controller.js` | Thin HTTP layer. Each function reads from `req.params`/`req.body`, calls a service function, and sends the JSON response. Handles HTTP status codes. |
| `src/modules/hospital/hospital.service.js` | Business logic. Validates that status transitions follow the allowed sequence (e.g. you can only move to `arrived` after `en-route`). Calls the repository. |
| `src/modules/hospital/hospital.repository.js` | All Supabase queries for the hospital module. Uses the Supabase JS client with nested selects to join dispatch data with incident data. Excludes `password_hash` from hospital records via `SAFE_HOSPITAL_COLUMNS`. |
| `src/modules/hospital/hospital.validator.js` | express-validator middleware chains. Validates UUIDs, required fields, and allowed status values before the request reaches the controller. |
| `src/modules/hospital/hospital.test.js` | Jest test suite covering CRUD operations and dispatch lifecycle. |
| `src/modules/police/police.*.js` | Mirrors the hospital module exactly — same four-layer architecture (routes → controller → service → repository) but for the `police_stations` and police dispatch tables. |
| `src/modules/admin/admin.routes.js` | Admin routes split into public (login) and protected (everything else, behind `adminAuth` middleware). Covers dashboard stats, hospital management, police management, incidents, users, reports, and activity log. |
| `src/modules/admin/admin.*.js` | Same four-layer structure as hospital. The service layer generates JWT tokens on login and aggregates stats for the dashboard. |
| `debug_admin.js` | Standalone debug script to test admin login from the command line without running the full server. |
| `register_user.js` | Helper script to register a user in Supabase Auth directly from the terminal — useful for seeding the admin account. |
| `test_db.js` | Quick connectivity test to confirm the Supabase connection works with the current `.env` credentials. |

---

### Hospital Portal

| File | What's in it |
|---|---|
| `src/app/layout.tsx` | Root layout — wraps the app in the auth provider and sets global fonts. |
| `src/app/page.tsx` | Root redirect — sends logged-in users to `/dashboard`, others to `/login`. |
| `src/app/login/page.tsx` | Login page — renders the `HospitalLoginForm` component. |
| `src/app/register/page.tsx` | Registration page for new hospitals — submits to `POST /api/hospitals`. |
| `src/app/dashboard/page.tsx` | Main dashboard — shows active incident count, total dispatches, and recent activity. |
| `src/app/active-incidents/page.tsx` | Lists all currently active incidents with options to accept (create dispatch) and update status. |
| `src/app/incident-history/page.tsx` | Paginated list of resolved incidents. |
| `src/app/ambulance-fleet/page.tsx` | Fleet management view showing ambulance statuses. |
| `src/app/profile/page.tsx` | Hospital profile editor. |
| `src/app/settings/page.tsx` | Settings including password change (calls `POST /api/auth/change-password`). |
| `components/auth/auth-provider.tsx` | React context that stores the JWT token and hospital identity. Protects all dashboard routes. |
| `components/dashboard/` | Reusable dashboard UI components: `header.tsx` (top nav), `sidebar.tsx` (navigation links), `stat-card.tsx` (KPI tile), `incident-card.tsx` (incident summary card), `critical-alert.tsx` (banner for high-severity incidents). |
| `components/active-incidents/active-incident-card.tsx` | Card component for displaying a single active incident with status action buttons. |
| `components/login/hospital-login-form.tsx` | Login form with email/password fields and form validation. |

---

### Police Portal

Mirrors the hospital portal structure. Key differences:

| File | What's in it |
|---|---|
| `src/app/dashboard/page.tsx` | Main overview with patrol statistics and recent incidents. |
| `src/app/dashboard/incidents/page.tsx` | Active incidents view — police officers see and claim incidents. |
| `src/app/dashboard/cases/page.tsx` | Case management for tracking ongoing police responses. |
| `src/app/dashboard/profile/page.tsx` | Officer/station profile. |
| `src/app/login/page.tsx` | Police login form — same backend `/api/auth/login` endpoint. |
| `src/app/register/page.tsx` | Station registration — submits to `POST /api/police`. |
| `components/dashboard/patrol-card.tsx` | Displays patrol unit status and location. |
| `components/dashboard/officer-card.tsx` | Displays individual officer information. |
| `components/dashboard/analytics-card.tsx` | Compact analytics tile for the police dashboard. |

---

### Admin Portal

| File | What's in it |
|---|---|
| `src/app/login/page.tsx` | Admin login — calls `POST /api/admin/login` and stores the JWT. |
| `src/app/dashboard/page.tsx` | Central dashboard — total incidents, active hospitals, active stations, unresolved alerts. Powered by `GET /api/admin/dashboard/stats`. |
| `src/app/dashboard/hospital/page.tsx` | Hospital management — list all registered hospitals, toggle their active status (approve registrations), view details. |
| `src/app/dashboard/police/page.tsx` | Police station management — same as hospital management but for stations. |
| `src/app/dashboard/analytics/page.tsx` | Charts and graphs on system-wide metrics (incident trends, response times). |
| `src/app/dashboard/reports/page.tsx` | Downloadable reports filtered by date range. Calls `GET /api/admin/reports`. |
| `src/app/dashboard/activity/page.tsx` | Audit log of all system events. |
| `src/app/dashboard/access/page.tsx` | Access control settings. |
| `src/app/dashboard/personnel/page.tsx` | All registered users in the system. |
| `src/app/dashboard/settings/page.tsx` | Admin portal configuration. |
| `src/lib/api.ts` | Typed wrapper around `fetch` — prefixes all calls with the backend base URL and attaches the Authorization header automatically. |
| `components/shared/auth-context.tsx` | React context providing the admin JWT and logout function to all dashboard pages. |
| `components/dashboard/facility-card.tsx` | Card component used on both hospital and police pages to show facility name, status, and toggle button. |

---

### Mobile App

| File | What's in it |
|---|---|
| `lib/main.dart` | Entry point. Initialises Supabase, checks for an existing session, and routes to either `MainWrapper` (logged in) or `LoginScreen` (not logged in). |
| `lib/constants/app_constants.dart` | Central place for all API keys and configuration. **You must fill this in before running.** |
| `lib/screens/login_screen.dart` | Login UI with email/password form. Uses `AuthService` to sign in via Supabase. |
| `lib/screens/signup_screen.dart` | Registration UI for new mobile app users. |
| `lib/screens/home_screen.dart` | The main monitoring screen. Shows live sensor readings (accelerometer, gyroscope, GPS speed), the on/off toggle for monitoring, and triggers the emergency alert overlay when an accident is detected. |
| `lib/screens/chatbot_screen.dart` | A chat interface powered by Gemini 2.5 Flash. Restricted to first-aid and medical topics only. Includes the system prompt that defines the AI assistant's behaviour. |
| `lib/screens/profile_screen.dart` | User profile with account settings. |
| `lib/screens/main_wrapper.dart` | Bottom navigation bar shell with four tabs: Home, Chatbot, Profile, Settings. |
| `lib/services/sensor_service.dart` | **The core of the system.** A singleton service that: subscribes to the device accelerometer, gyroscope, and GPS streams; computes 28 orientation-invariant features (jerk magnitude, gyro magnitude, speed-weighted jerk, rotational energy, etc.); runs those features through the ONNX scaler → Isolation Forest → LSTM Autoencoder pipeline; and fires an `accidentStream` event when both models agree an accident has occurred. The speed gate (5 km/h minimum) prevents false positives when stationary. A cooldown prevents repeated alerts for the same event. |
| `lib/services/auth_service.dart` | Thin wrapper around `supabase.auth` for login, signup, logout, and session retrieval. |
| `lib/services/emergency_service.dart` | Utility that calls `url_launcher` to open the phone dialer with a pre-filled emergency number. Used by the SOS button and the accident alert overlay. |
| `lib/services/gemini_service.dart` | Wraps the `google_generative_ai` package. Creates a persistent `ChatSession` with a system prompt that constrains responses to medical/first-aid topics. |
| `lib/widgets/emergency_alert_overlay.dart` | Full-screen overlay that appears on accident detection. Shows location info, a dismiss button, and direct-call buttons for emergency services. |
| `lib/widgets/quick_assistance_button.dart` | Persistent floating button on the home screen for manual SOS triggering. |
| `lib/widgets/custom_text_field.dart` | Reusable styled text input used across login and profile forms. |
| `lib/assets/models/` | The three ONNX model files that are bundled with the app at build time. |
| `lib/assets/audio/alarm.wav` | Alarm sound that plays when an accident is detected. |

---

## 9. Database Schema Overview

GuardianSense uses Supabase (PostgreSQL) with the following key tables:

**`hospitals`** — One row per registered hospital. The `is_active` flag is `false` until an admin approves the registration. `email` must be unique and is used for login.

**`police_stations`** — Same structure as hospitals but for police stations.

**`incidents`** — Created by the mobile app when an accident is detected. `is_active = true` means the incident is unresolved. Resolving an incident sets `is_active = false` (there is no `resolved_at` timestamp column — status is tracked solely via `is_active`).

**`dispatches`** — Links an incident to a hospital or police station. Tracks the response `status` through the lifecycle: `pending → en-route → arrived → resolved`. The `VALID_TRANSITIONS` map in the service layer enforces this sequence and prevents illegal jumps.

**Supabase Auth** — User accounts (email + password) are managed by Supabase's built-in Auth service. The backend uses the service role key to create auth users server-side so that hospital/police staff don't need to go through a separate email verification flow.

---

## 10. AI Model Architecture

The accident detection system uses a **hybrid two-model ensemble** that runs entirely on-device:

### Feature Engineering (28 features)

All features are **orientation-invariant** — they work regardless of how the phone is positioned in the car:

- **Magnitude features**: acceleration magnitude, gyroscope magnitude, jerk magnitude
- **Speed features**: speed, speed change rate, deceleration
- **Rolling window features**: max and std across 3, 7, and 10 sample windows
- **Crash-signature features**: impact intensity, gyro-acc product, speed-weighted jerk, rotational energy, braking intensity, cumulative jerk

### Isolation Forest

An unsupervised anomaly detection ensemble (300 trees). Trained exclusively on normal driving data. Assigns an anomaly score to each timestep — high scores indicate unusual sensor patterns. Exported as `isolation_forest.onnx`.

### LSTM Autoencoder

A sequence-to-sequence model trained to reconstruct normal driving windows (sequence length = 15 samples). During inference, it reconstructs a window of sensor data. Normal windows are reconstructed accurately (low MSE). Crash windows produce high reconstruction error because the model has never seen them during training. The threshold is calibrated at the 99.5th percentile of training reconstruction errors. Architecture: Encoder (64 → 32 LSTM) → Attention → Bottleneck (16) → Decoder (32 → 64 LSTM) → TimeDistributed Dense. Exported as `lstm_autoencoder.onnx`.

### Hybrid Scoring

Both models produce normalised scores (0–1). These are blended with weights found by grid search on the test sets. The combined score is passed through a median filter (window = 3) to eliminate isolated single-sample false positives. If the smoothed score exceeds the threshold, an accident is flagged.

### Speed Gate

When the vehicle speed is below 5 km/h, inference is skipped entirely. This prevents stationary sensor noise (putting the phone down, opening a door) from triggering false alerts.

---

## 11. Common Issues & Troubleshooting

**Backend fails to start with "Missing required environment variables"**
Make sure your `.env` file exists in `Web-App/apps/backend/` and contains both `SUPABASE_URL` and `SUPABASE_KEY`. The server will exit immediately if either is missing.

**`POST /api/auth/login` returns 403 "pending admin approval"**
The hospital or police station account exists in the `hospitals` / `police_stations` table but `is_active` is `false`. Log into the admin portal and activate the account under Hospital or Police management.

**Flutter build fails with "asset not found" for ONNX files**
The ONNX model files must exist at `lib/assets/models/scaler.onnx`, `isolation_forest.onnx`, and `lstm_autoencoder.onnx`. Copy them from `AI Models/Evaluation_Results/` as described in the setup section, then run `flutter pub get` again.

**Gemini chatbot returns an error**
Check that `AppConstants.geminiApiKey` is set to a valid key from Google AI Studio (https://aistudio.google.com). The free tier supports this use case.

**CORS errors from the web portals**
Verify that `FRONTEND_URL`, `ADMIN_FRONTEND_URL`, and `POLICE_FRONTEND_URL` in the backend `.env` match the exact origins where your Next.js apps are running (including port numbers).

**Python training fails with protobuf errors**
Install the pinned version: `pip install "protobuf>=3.20.3,<5.0.0"`. The `requirements.txt` includes this constraint.

**`supabase.auth.admin.createUser` returns "not allowed"**
You are using the **anon key** instead of the **service role key** in the backend. The service role key is required for admin Auth operations. Find it in your Supabase project under Settings → API.
