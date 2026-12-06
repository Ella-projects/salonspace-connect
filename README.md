# Beauty Connect

Salon chairs to rent by the day. Salon owners list their space, hairdressers book and pay online.

Deployed: https://prisma-innovation.com

## Run it locally

```sh
npm ci
npm run dev
```

The app runs at http://localhost:8080.

## Built with

- Vite, React, TypeScript, Tailwind CSS and shadcn/ui
- Supabase for the database, sign-in and server functions (`supabase/`)
- Stripe Connect for payments
- Resend for email

## Deploying

The website builds with `npm run build` into `dist/`. Database changes and functions are
deployed with the Supabase CLI:

```sh
npx supabase db push --remote=<project-ref>
npx supabase functions deploy <function-name> --project-ref <project-ref>
```
