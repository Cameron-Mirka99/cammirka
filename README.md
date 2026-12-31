# Cammirka

Cameron Mirka's wildlife photography site. Next.js frontend + AWS Amplify
Gen 2 backend (Cognito + API Gateway + Lambda + DynamoDB + S3/CloudFront) in
one repo.

This frontend is a from-scratch rebuild (previously a CRA + MUI app) — same
backend, same capabilities, new UI. The backend under `amplify/` was not
changed as part of that rebuild.

## Setup

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

Fill in `.env.local` with the backend config values. These are public
config (already shipped to every browser), not secrets:

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_PHOTO_API_URL` | `custom.photoApi.url` |
| `NEXT_PUBLIC_COGNITO_USER_POOL_ID` | `auth.user_pool_id` |
| `NEXT_PUBLIC_COGNITO_CLIENT_ID` | `auth.user_pool_client_id` |
| `NEXT_PUBLIC_COGNITO_IDENTITY_POOL_ID` | `auth.identity_pool_id` |
| `NEXT_PUBLIC_AWS_REGION` | `auth.aws_region` |
| `NEXT_PUBLIC_CLOUDFRONT_DOMAIN` | `custom.cloudfront.domain` |

all from a generated `src/amplify_outputs.json` — produced by running a
backend sandbox or deploy (see `NEXT_STEPS.md` section 9), or copied from
whichever environment's config you're pointing the frontend at.

Open [http://localhost:3000](http://localhost:3000). The app talks directly
to the real, already-deployed AWS backend — there is no local/mock backend.
Admin actions (delete folder/photo, remove user, etc.) are real and
irreversible against that backend, so test them against a disposable
folder/photo first.

## Scripts

- `npm run dev` — local dev server (Turbopack)
- `npm run build` / `npm run start` — production build/serve
- `npm run lint` — ESLint
- `npm run test` — Vitest (once), `npm run test:watch` for watch mode
- `npx tsc --noEmit` — type-check

## Seasonal backdrop

Scrolling carries the backdrop from dawn towards night. Only the Archive gets
all the way there; other pages stop in the afternoon.

The woodland backdrop follows the visitor's calendar (Northern hemisphere,
whole months): snow in winter, a few maple seeds in spring, fireflies on summer
evenings, falling leaves in autumn. To preview another season, add
`?season=spring`, `summer`, `autumn` or `winter` to the page address and load
the page. Under `npm run dev`, a "Season" button at the bottom right also steps
through them without reloading; the live site does not have it.

## Trips

Each trip has its own page at `/trips/<address>`: a hero image, an introduction
(plain text or HTML; scripts are left out) and the same photo grid as the
Archive, filled column by column in the order the photos were taken. Add trips in
Admin → Trips, then give the trip's photos its tag when uploading them to the
public gallery. Only public photos appear, up to 500 per trip. A new trip tag
is hidden from the home page; an existing tag keeps its setting. In the trip
form you can pick the hero image and click the part of it the banner should keep
in view.

`/trips`, linked in the header once a trip has started, shows every trip as a tree trunk: one ring per
year from 2024, widening with that year's trip photos, and one knot per trip at
its month. A trip appears once its first day arrives. The tree grows from its
center the first time it is seen in a visit, and a clicked knot opens into the
trip's hero image. On screens wide enough to show the side trees, the right-hand
tree first crosses to the middle and becomes the trunk, and its spot stays empty
while you are on the page. All of these are skipped for visitors who ask for reduced motion.
The zoom needs a browser with view transitions; others just change page. Trips need the `/trips`
backend route, so they work only after the backend is deployed.

## Structure

```
amplify/            Backend: Cognito, API Gateway, Lambda functions, infra (CDK)
src/
  app/
    (public)/       Home, Archive, About, trip pages — no auth
    (auth)/login/   Custom sign-in/sign-up/confirm + invite redemption
    (private)/      Account, My Photos — behind RequireAuth
    (admin)/admin/  Admin console, split by section — behind RequireAdmin
  lib/
    api/            Typed client functions for every backend route
    query/          TanStack Query hooks (data + mutations, optimistic updates)
    auth/           Cognito auth context, route guards, invite-code flow
  components/       Shared UI (gallery grid, photo viewer, tag input)
```

## Known intentional differences from the pre-rebuild frontend

- No Amplify `<Authenticator>` widget — fully custom auth forms.
- No nanogallery2/jQuery, and the old app's dead `pages/home/*` /
  `pages/about/*Section.tsx` component trees were not ported (confirmed
  unused before removal).
## Backend fixes (this round)

A batch of backend issues found while building this frontend were fixed
directly in `amplify/`:

- `deleteFolder` now cascades: cleans up `FolderUsersTable`,
  `BannedFolderUsersTable`, the folder's `InvitesTable` row, and every
  photo's tag rows, instead of leaving them orphaned.
- Real server-side thumbnail resizing via `jimp` (pure JS, no native
  binary) in `uploadImageFunction` (was a no-op stub before — all
  downscaling happened client-side only). Also captures real photo
  width/height at upload time.
- A "Backfill photo dimensions" action in Admin → Maintenance for photos
  uploaded before the above existed. Processes a small batch per request
  (API Gateway has a hard 29s timeout) and the UI loops calls until done —
  safe to stop and resume, since already-measured photos are skipped.
- Invites can be rotated (`InvitePanel` → "Rotate") — generates a new code
  and immediately invalidates the old one, instead of one code living
  forever.
- `listFolders` now paginates properly instead of silently truncating past
  one DynamoDB Scan page.
- The admin-group check is exact group membership now, not a substring
  match on the raw claims string (a group literally named e.g.
  `"not-admin"` would previously have passed).
- CORS is scoped to an explicit `ALLOWED_ORIGINS` allowlist (see
  `amplify/backend.ts`) instead of `*`. **Add the deployed frontend's real
  origin to that list before deploying** — it currently only allows
  `localhost:3000`/`:3001` for local dev.
- `/photo-tags` accepts a batch body (`{ updates: [...] }`) alongside the
  original single-photo shape, so the admin photo library's batch tag tray
  does one request instead of N, and a partial failure now rolls back the
  whole batch in the UI (previously documented here as a known gap — fixed).
- `/public-photos` and `/photos` accept `sort: "newest"` to return the most
  recently added photos instead of the default shuffled sample — used by
  Archive's "Newest" strip.

**Maintenance status**: Admin → Maintenance checks on load which jobs have
work waiting (`GET /maintenance-status`, read-only), and the admin nav shows
how many. Needs a backend deploy before it reports anything.

**Tag management**: Admin → Tags creates, renames, merges and deletes tags
through `/tag-catalog` (`action: create | rename | delete`). Large renames are
split across several requests; repeating an interrupted one finishes it.

**Featured-photo convention**: tag a handful of best shots `"featured"` in
the admin photo library, then toggle that tag's visibility off in
Admin → Tags so it doesn't *also* show up as a subject tile. The home
page picks one at random from that set on each load.

## Known follow-up needed before deploying this branch

- `amplify.yml`'s frontend build phase (`npm run build`, publishing a
  `build/` directory) still assumes the old CRA output. Next.js's build
  output and Amplify Hosting's SSR deployment artifacts work differently —
  this needs to be updated and verified against an actual Amplify Hosting
  build before this branch is deployed. Not changed here since it couldn't
  be verified without a real deploy.
- `ALLOWED_ORIGINS` in `amplify/backend.ts` needs the production frontend
  origin added once it's deployed (see above).
- All backend changes above were written against the handler code but
  **not yet deployed/verified against a sandbox** (`npx ampx sandbox`) —
  do that before trusting them against production data.
