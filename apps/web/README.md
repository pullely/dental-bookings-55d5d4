# apps/web — the site

The dental practice's booking site, on Cloudflare Workers + Static Assets
with its data in Cloudflare D1 (built from Vercel's Next.js + Turso starter,
in [next.js/examples](https://github.com/vercel/next.js/tree/canary/examples),
MIT):

- `/` — the treatments page: every treatment in the `treatments` table, with
  its length in minutes and its price from (`app/page.tsx`)
- `/book/<treatment>` — booking for that treatment, with it shown at the top
  (`app/book/[treatment]/page.tsx`); an unknown treatment is a 404
- `lib/treatments.ts` reads the list; `lib/turso.ts` keeps the libSQL
  client's `execute()` shape over D1
- The tables and their seeded rows are migrations in `packages/db`, applied
  before every deploy by the `db-migrate` component. Changing the treatment
  list or the opening hours is a new migration.

The site's name and the repository it links to are in `lib/site.ts`; the
practice's name, address, time zone and currency are in `lib/practice.ts`
(placeholders until the practice confirms them).

```bash
pnpm run wire:fixture      # wrangler.jsonc from the template, placeholder database ids
pnpm db:migrate:local      # the migrations, applied to wrangler's local D1
pnpm dev                   # next dev on http://localhost:3000, the local D1 through wrangler
pnpm build                 # next build + opennextjs-cloudflare build → .open-next/
pnpm preview               # wrangler dev over the built Worker, the same local D1
```

Until the migrations have run, the page says the table is missing rather
than failing. How it is deployed — the database from
`infra/terraform/cloudflare-d1`, its schema from `infra/db-migrate`, its id
rendered into `wrangler.jsonc` per environment, on merge to `main` — is the
repository's README and `component.yaml` beside this file.
