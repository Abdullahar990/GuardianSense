# GuardianSense

A final-year team project: a phone app that detects a possible car accident from motion sensors, and three web portals where an admin, a hospital and a police station follow the incident.

**This is a prototype. It is not connected to any emergency service.**

| Demo (made-up data, resets every 15 minutes) | Login |
|---|---|
| [Hospital portal](https://abdullah-guardiansense-hospital.vercel.app) | `hospital@guardiansense.example` / `guardian-demo` |
| [Police portal](https://abdullah-guardiansense-police.vercel.app) | `police@guardiansense.example` / `guardian-demo` |
| [Admin portal](https://abdullah-guardiansense-admin.vercel.app) | `admin@guardiansense.example` / `guardian-demo` |

![Hospital portal with the incident queue](docs/hospital-portal.png)

The phone app is not part of the online demo. [Case study](https://m-abdullah-ab.vercel.app/projects/guardiansense).

## Parts

| Folder | What | Built with |
|---|---|---|
| `Mobile Application/guardian_sense_1` | Phone app, runs the models on the device | Flutter, ONNX |
| `AI Models` | Training, evaluation and ONNX export | Python, TensorFlow, scikit-learn |
| `Web-App/apps/backend` | API for the portals ([README](Web-App/apps/backend/README.md)) | Express, Supabase Postgres |
| `Web-App/apps/hospital`, `police`, `admin` | Portals | Next.js |

## How well the detection works

An LSTM autoencoder and an Isolation Forest score the motion data. These are the results saved in `AI Models/Evaluation_Results/summary_report.png`:

| Test data | Accuracy | F1 |
|---|---|---|
| Labelled IMU set | 0.998 | 0.992 |
| Controlled test | 0.803 | 0.626 |
| General table, controlled | 0.527 | 0.670 |
| General table, uncontrolled | 0.441 | 0.351 |

Read these with care: the score weights and thresholds were chosen on the same test data, and the normal rows of the labelled set were also used in training. On uncontrolled driving the detection is not good enough for real use.

## Run the web part

Needs Node 26 and a Supabase project.

1. Apply `Web-App/apps/backend/supabase/migrations`, and expose the schema `guardiansense` in the API settings.
2. In `Web-App/apps/backend`: copy `.env.example` to `.env`, fill it in, then `npm ci && npm start`.
3. In each portal: copy `.env.example` to `.env.local`, then `npm ci && npm run dev`. The ports are 3000 (admin), 3001 (hospital) and 3002 (police).

Tests: `npm test` in each folder.

## Security

Each request to the API needs a signed token with a role, and a hospital or station can only reach its own records. The database tables accept only the server's key. An earlier version had open routes and public account creation, so do not deploy the tag `before-autopilot` or anything older.

## Team

From the git history: Muhammad Abdullah (Abdullahar990), Shehryar Ahmed and Mehdi Zain.
