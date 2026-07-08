# CTNP - Call The Next Person

Modern MVP for a smart remote queue allocation platform.

Tagline: "Stay at home until it's your turn."

## What is built

- Public queue list and no-login queue joining
- Public queue link at `/q/[queueId]`
- Generated queue number, live position, people ahead, and status dashboard
- Admin login gate at `/admin`
- Queue creation with organization, department, session capacity, opening and closing time, and description
- Public queue link and QR code generation
- Queue open/close controls
- Daily capacity allocation that selects the earliest waiting people
- Notification-ready allocation message
- Call next person, mark served, and skip person workflow
- Office TV display at `/display/[queueId]`
- Queue analytics for total entries, served today, waiting, average wait, and capacity utilization
- Firebase-ready client setup, Firestore rules, indexes, and Cloud Function scaffold

## Tech stack

- Next.js 15
- TypeScript
- Tailwind CSS
- ShadCN-style UI primitives
- Firebase client SDK
- Firebase Cloud Functions scaffold

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

The app runs immediately using local demo storage. Add Firebase values from `.env.example` when connecting a real Firebase project.

## Useful routes

- `/` - public queue entry point
- `/q/home-affairs-civic-services` - public no-login join and waiting dashboard
- `/admin` - admin workspace
- `/display/home-affairs-civic-services` - large screen display mode

## Firebase notes

Firebase configuration lives in `src/lib/firebase.ts`.

Firestore and Functions scaffolding is under `firebase/`:

- `firebase/firestore.rules`
- `firebase/firestore.indexes.json`
- `firebase/functions/src/index.ts`

The local MVP data model is intentionally aligned with the Firestore shape:

- `queues/{queueId}`
- `queues/{queueId}/entries/{entryId}`
