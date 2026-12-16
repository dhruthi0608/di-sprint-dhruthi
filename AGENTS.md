<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- All dairy data is read and written through `useDairy()` in `src/lib/dairy/store.tsx` (one shared React Query cache); every database call lives in `src/lib/dairy/api.ts` and maps rows to the shapes in `types.ts`. No sample or hardcoded data. Why: all portals stay in sync and table/column names are in one file.
- Household ids are strings in the UI and numbers only inside `api.ts`. Why: selects and URL state need strings; the database uses bigint.
- A day's status comes from its `deliveries` row; days with no row and no pause are not shown or billed. A bill covers the whole month (future rows show as upcoming and are not charged). Pause phase is derived from dates, and `cancelled` pauses are ignored. Why: stored pause status goes stale as days pass.
- Billing and day-status rules live as pure functions in `src/lib/dairy/billing.ts` (tested in `src/test/billing.test.ts`); the UI never recomputes amounts. Why: one source of truth for what is charged.
- "Today" comes from `todayInIndia()` and dates are `YYYY-MM-DD` strings formatted by `src/lib/dairy/dates.ts`, never `toLocale*`. Why: server and browser must render identical text.
- Owner pages are `src/routes/owner.*.tsx` under the sidebar layout `owner.tsx`; customer and delivery staff are standalone routes with `PortalHeader`. Why: each role keeps its own layout.
- Status words and their colours come only from `StatusPill` (`src/components/dairy/status-pill.tsx`). Why: one status looks the same everywhere.
