# AssetFlow

**Know what IT equipment you own, who has it, and when it comes back.**

[![CI](https://github.com/Ganath-Avinash/AssetFlow/actions/workflows/ci.yml/badge.svg)](https://github.com/Ganath-Avinash/AssetFlow/actions/workflows/ci.yml)

[**Open the live demo**](https://assetflow-ganath.vercel.app) · no account needed

![Dashboard with asset counts, recent assignments and an activity feed](docs/dashboard.png)

## About this project

AssetFlow is the base of an asset management system that a team of interns built at the Airports Authority of India (AAI) in 2026. I was a full-stack developer on that team.

This is the public edition. It has no AAI data, no AAI branding and no link to any AAI system, and it is not an official AAI product. Every person, device, serial number and address in it is made up.

## What it does

- **Assets:** laptops, printers, routers and more, each with its own specifications, warranty and history
- **People:** who holds what now, and what they held before
- **Assign and return:** each handover is recorded with a date and a remark
- **Leavers:** marking someone inactive returns everything they hold
- **Custom asset types:** add a type with its own fields, no code change needed
- **Reports:** counts by type, status and location, plus withdrawal records
- **Two roles:** administrators can make changes, regular users can only look

## How it works

```mermaid
flowchart LR
    UI[React app] --> R{VITE_API_URL set?}
    R -- yes --> API[Express API<br/>login and role checks] --> DB[(MySQL)]
    R -- no --> Demo[Demo API<br/>made-up data in memory]
```

The screens are the same either way. The live demo has no server: [`src/lib/demo-api.ts`](src/lib/demo-api.ts) answers the same requests inside the browser and forgets everything on reload.

| Part | Built with |
| --- | --- |
| Web app | React 19, TypeScript, TanStack Router and Query, Tailwind CSS 4, shadcn/ui, Vite |
| Server | Node.js, Express, JWT sign-in, bcrypt password hashes |
| Database | MySQL 8, normalised tables, transactions for every handover |

## Run it

**Demo only** (Node.js 22):

```bash
npm install
npm run dev
```

**With the real server and database:**

```bash
cd server
npm install
cp .env.example .env     # fill in the database, JWT_SECRET and the two account passwords
npm run setup            # creates the tables and the sign-in accounts
npm run sample-data      # optional: a few made-up people and devices
npm start                # http://localhost:5000
```

Then, in the main folder, copy `.env.example` to `.env`, set `VITE_API_URL=http://localhost:5000/api` and run `npm run dev`. Sign in as `admin` or `regular` with the passwords you chose.

## Tests

```bash
npm run typecheck && npm test    # demo rules
cd server && npm test            # sign-in and role checks, no database needed
```

Both run on every push.

## Known limits

- The sign-in token is kept in browser storage and lasts 24 hours.
- The server allows requests from any website. Restrict CORS before putting it online.
- Asset history shows "Admin" rather than the name of the administrator.

## Team

As listed on the credits page of the original app: Agneay B Nair, Chetan Kumar G, Ganath Avinash G R, Yamuna S, C S Deeraj, Raaghav Vel P, Yogeshwari S, Viveka S, Divya Shree R, Yamuna K, Cynthia M and M. A. Kaushik.

No licence has been granted for reuse, because this was a team project.
