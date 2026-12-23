# GuardianSense Police Portal

Next.js app (TypeScript) that calls the GuardianSense API. In it you can view incidents, dispatch to them, update dispatch status and see past cases.
It is a student project demo. It is not connected to any real emergency service and all data is made up.

## Run

Needs Node 26.

```sh
npm ci
cp .env.example .env.local
npm run dev   # http://localhost:3002
```

`npm run lint`, `npm test` and `npm run build` check the app.

With `NEXT_PUBLIC_DEMO_MODE=true` the app shows a demo banner and a demo login button,
and turns off registration and the profile and password forms.
