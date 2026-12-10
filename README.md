# Outside With Shadyn

Source mirror of the live site: https://outside-with-shadyn.higgsfield.app

A small guided-hiking site for Shadyn: a photographic landing page, a trips page where every
departure opens into details, including and not-including lists, a photo slide deck with a
single forward arrow, and a sign-up modal that records name, phone and desired trip.

## Stack

- React 19 with TanStack Start, server rendered
- One Cloudflare Worker, D1 for trip requests and for the editable homepage and trips
- Tailwind v4 for styling
- Times New Roman for headings, Roboto for body and labels

## Where things live

- `app/src/routes/index.tsx` landing page composition
- `app/src/routes/upcoming-trips.tsx` trips page
- `app/src/routes/about.tsx` about page
- `app/src/components/log/` every section: hero, unique destination, with a guide, memories,
  upcoming trips band, trips accordion, photo slide deck, sign-up modal, cancellation modal,
  navigation and footer
- `app/src/routes/admin.tsx` private editor for homepage sections and trips
- `app/src/lib/trips.ts` the starting trip copy, used when D1 is unreachable
- `app/src/lib/content.ts` the starting homepage copy
- `app/src/lib/api/trip-signup.functions.ts` server function that writes a sign-up
- `app/src/lib/api/content.functions.ts` server functions that read and save sections and trips
- `app/migrations/0001_trip_requests.sql` the sign-up table
- `app/migrations/0002_site_content.sql` homepage sections, trips and trip photos, seeded with the current copy

## Admin

Open `/admin`. The password is the `ADMIN_PASSWORD` environment variable, set as a Worker secret
(it is also read from `process.env.ADMIN_PASSWORD` for local vite). Copy `app/.env.example` to
`app/.env` for local sign-in. Do not commit a real password.

Each homepage section has a Shadow control. Drag it, including all the way to None, then save the section. That level is the dark wash on the public page.

Each trip has its own English fields and Arabic fields. Type both. Photos stay on the trip once.
Existing English copy is left as the English version, and Arabic starts empty. A blank Arabic
field keeps the English sentence when a visitor has Arabic selected. Nothing is translated automatically.

Photos are URLs. The site has no upload storage: R2 is off, and the Higgsfield upload packages
are not in this copy. Use a path such as `/assets/gallery/patagonia-1.jpg`, or an https link.

Without a D1 binding, local vite stores edits in `app/.data/local.sqlite`. The live site uses D1.
- `app/src/styles.css` design tokens, type system and small motion primitives
- `app/public/assets/` photography, icon set, favicon set, hero loop
- `app/design-brief.md` the design decisions this build follows

## Deploy

This copy deploys to Vercel from the `app/` directory. The build uses Nitro's Vercel preset.
Set `ADMIN_PASSWORD` in the Vercel project. Sign-ups and admin edits need `TURSO_DATABASE_URL`
and `TURSO_AUTH_TOKEN`. Without those, the public pages still render the copy shipped in the repo,
and admin saves do nothing.

The original live site at https://outside-with-shadyn.higgsfield.app is a separate Higgsfield deploy.
