# HemoHelp

HemoHelp is a TanStack Start and React web app for blood donation coordination.

## Local development

```sh
npm --prefix blood-buddy-main ci
npm run dev
```

The app runs locally with `npm run dev`. To create a production build, run
`npm run build`. To run the linter, run `npm run lint`.

## Deploy to Vercel

The repository root is configured as the Vercel project root. Keep the Vercel
Root Directory set to `.` so the root `vercel.json` and `vercel-build` script
are used. The install command uses the app's committed npm lockfile, and the
build command creates and copies the Vercel output bundle.

Connect this repository to the intended Vercel project, then deploy from its
production branch. Local Vercel project metadata is ignored by Git.

## Current data behavior

The screens currently use sample data from `blood-buddy-main/src/lib/mock-data.ts`.
Donor registrations and emergency requests are not connected to a production
database or notification service. Configure those services before relying on
the app for live blood donation coordination.
