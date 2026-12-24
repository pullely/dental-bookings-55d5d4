// Shown in place of a page's content when the database has not had its
// migrations applied (locally, before `pnpm db:migrate:local`): a notice, not
// a 500. A deploy applies them before the site goes live.
export function MigrationsNotice({ table }: { table: string }) {
  return (
    <p role="alert" className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
      The database has no <code>{table}</code> table yet. Apply the migrations — locally,{" "}
      <code>pnpm --filter @app/web db:migrate:local</code>; a deploy applies them before the site goes live.
    </p>
  );
}
