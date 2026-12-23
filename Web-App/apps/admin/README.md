# GuardianSense Admin Portal

Next.js app (TypeScript) that calls the GuardianSense API. In it you can turn hospital and police station accounts on or off, and view incidents, reports and recent activity.
It is a student project demo. It is not connected to any real emergency service and all data is made up.

## Run

Needs Node 26.

```sh
npm ci
cp .env.example .env.local
npm run dev   # http://localhost:3000
```

`npm run lint`, `npm test` and `npm run build` check the app.

With `NEXT_PUBLIC_DEMO_MODE=true` the app shows a demo banner and a demo login button,
and turns off registration and the profile and password forms.
